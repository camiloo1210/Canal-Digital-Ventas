import { randomUUID } from 'node:crypto';
import { basename } from 'node:path';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';

export interface WorkerObservabilityConfig {
  environment: 'production' | 'staging';
  endpoint: string;
  headers: Record<string, string>;
  workerName: string;
}

export interface WorkerObservabilityHandle {
  shutdown(): Promise<void>;
}

const NOOP_HANDLE: WorkerObservabilityHandle = {
  shutdown: async (): Promise<void> => {},
};

const WORKER_SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;

function normalizeMetricsEndpoint(rawEndpoint: string): URL | null {
  const trimmed = rawEndpoint.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  const candidate = trimmed.endsWith('/v1/metrics') ? trimmed : `${trimmed}/v1/metrics`;
  return URL.parse(candidate);
}

function inferWorkerName(env: Record<string, string | undefined>): string {
  const configured = env.WORKER_NAME?.trim().toLowerCase();
  if (configured && WORKER_SLUG.test(configured)) return configured;
  const script = basename(process.argv[1] ?? 'worker', '.ts').toLowerCase();
  return WORKER_SLUG.test(script) ? script : 'worker';
}

export function resolveWorkerObservabilityConfig(
  env: Record<string, string | undefined>,
): WorkerObservabilityConfig | null {
  if (env.OBSERVABILITY_ENABLED !== 'true') return null;

  const environment = env.OBSERVABILITY_ENVIRONMENT;
  const rawEndpoint =
    env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ?? env.OTEL_EXPORTER_OTLP_ENDPOINT ?? '';
  const endpoint = normalizeMetricsEndpoint(rawEndpoint);
  const token = env.OTLP_INGEST_TOKEN;

  if (
    (environment !== 'production' && environment !== 'staging') ||
    !endpoint ||
    endpoint.pathname !== '/v1/metrics' ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash
  ) {
    return null;
  }

  const workerName = inferWorkerName(env);
  if (endpoint.origin === 'http://kiroku-otel:4318' && !token) {
    return { environment, endpoint: endpoint.href, headers: {}, workerName };
  }

  if (endpoint.protocol !== 'https:' || !token || !/^[A-Za-z0-9._~+/-]{32,256}$/.test(token)) {
    return null;
  }

  return {
    environment,
    endpoint: endpoint.href,
    headers: { Authorization: `Bearer ${token}` },
    workerName,
  };
}

export function startWorkerObservability(
  env: Record<string, string | undefined>,
  isReady: () => boolean,
): WorkerObservabilityHandle {
  if (env.OBSERVABILITY_ENABLED !== 'true') return NOOP_HANDLE;

  const config = resolveWorkerObservabilityConfig(env);
  if (!config) {
    console.warn(
      '[observability] Worker metrics disabled because the collector configuration is invalid.',
    );
    return NOOP_HANDLE;
  }

  const startedAt = Date.now();
  const workerAttrs = { worker: config.workerName };
  const provider = new MeterProvider({
    resource: resourceFromAttributes({
      'service.namespace': 'kiroku',
      'kiroku.project': 'canal-digital-ventas',
      'service.name': 'canal-digital-ventas-worker',
      'service.instance.id': `${config.workerName}-${randomUUID()}`,
      'deployment.environment.name': config.environment,
    }),
    readers: [
      new PeriodicExportingMetricReader({
        exporter: new OTLPMetricExporter({ url: config.endpoint, headers: config.headers }),
        exportIntervalMillis: 30_000,
        exportTimeoutMillis: 5_000,
      }),
    ],
  });

  const meter = provider.getMeter('canal-digital-ventas-worker');
  const memory = meter.createObservableGauge('process.memory.usage', { unit: 'By' });
  memory.addCallback((result): void => result.observe(process.memoryUsage.rss(), workerAttrs));

  const cpu = meter.createObservableCounter('process.cpu.time', { unit: 's' });
  cpu.addCallback((result): void => {
    const { user, system } = process.cpuUsage();
    result.observe(user / 1_000_000, { ...workerAttrs, 'cpu.mode': 'user' });
    result.observe(system / 1_000_000, { ...workerAttrs, 'cpu.mode': 'system' });
  });

  const uptime = meter.createObservableGauge('canal_worker_uptime_seconds', { unit: 's' });
  uptime.addCallback((result): void =>
    result.observe((Date.now() - startedAt) / 1_000, workerAttrs),
  );

  const readyGauge = meter.createObservableGauge('canal_worker_ready');
  readyGauge.addCallback((result): void => result.observe(isReady() ? 1 : 0, workerAttrs));

  const heartbeat = meter.createObservableGauge('canal_worker_heartbeat_timestamp_seconds');
  heartbeat.addCallback((result): void => result.observe(Date.now() / 1_000, workerAttrs));

  console.info(
    `[observability] Worker OTLP enabled: worker=${config.workerName} endpoint=${config.endpoint} env=${config.environment} auth_header=${config.headers.Authorization ? 'set' : 'none'}`,
  );

  return {
    shutdown: async (): Promise<void> => {
      await provider.shutdown().catch((): void => {});
    },
  };
}
