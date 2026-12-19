import 'server-only';

import { randomUUID } from 'node:crypto';
import { subscribe } from 'node:diagnostics_channel';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-proto';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';

const METHODS = new Set([
  'GET',
  'HEAD',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
  'CONNECT',
  'TRACE',
]);

interface HttpEvent {
  request: IncomingMessage;
  response: ServerResponse;
}

export interface MonitoringConfig {
  environment: 'production' | 'staging';
  endpoint: string;
  headers: Record<string, string>;
}

let registered = false;

function normalizeMetricsEndpoint(rawEndpoint: string): URL | null {
  const trimmed = rawEndpoint.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  const candidate = trimmed.endsWith('/v1/metrics') ? trimmed : `${trimmed}/v1/metrics`;
  return URL.parse(candidate);
}

function statusClass(code: number): string {
  if (code >= 200 && code < 300) return '2xx';
  if (code >= 300 && code < 400) return '3xx';
  if (code >= 400 && code < 500) return '4xx';
  if (code >= 500 && code < 600) return '5xx';
  return 'other';
}

export function readMonitoringConfig(
  env: Record<string, string | undefined> = process.env,
): MonitoringConfig | null {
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

  if (endpoint.origin === 'http://kiroku-otel:4318' && !token) {
    return { environment, endpoint: endpoint.href, headers: {} };
  }

  if (endpoint.protocol !== 'https:' || !token || !/^[A-Za-z0-9._~+/-]{32,256}$/.test(token)) {
    return null;
  }

  return { environment, endpoint: endpoint.href, headers: { Authorization: `Bearer ${token}` } };
}

export function registerMonitoring(): void {
  if (registered) return;
  const config = readMonitoringConfig();
  if (!config) {
    console.warn(
      '[observability] Metrics disabled because the collector configuration is invalid.',
    );
    return;
  }

  const startedAt = Date.now();
  const provider = new MeterProvider({
    resource: resourceFromAttributes({
      'service.namespace': 'kiroku',
      'kiroku.project': 'canal-digital-ventas',
      'service.name': 'canal-digital-ventas-web',
      'service.instance.id': randomUUID(),
      'deployment.environment.name': config.environment,
    }),
    readers: [
      new PeriodicExportingMetricReader({
        exporter: new OTLPMetricExporter({ url: config.endpoint, headers: config.headers }),
        exportIntervalMillis: 15_000,
        exportTimeoutMillis: 5_000,
      }),
    ],
  });

  const meter = provider.getMeter('canal-digital-ventas-web');
  const memory = meter.createObservableGauge('process.memory.usage', { unit: 'By' });
  memory.addCallback((result): void => result.observe(process.memoryUsage.rss()));

  const uptime = meter.createObservableGauge('canal_process_uptime_seconds', { unit: 's' });
  uptime.addCallback((result): void => result.observe((Date.now() - startedAt) / 1_000));

  const cpu = meter.createObservableCounter('process.cpu.time', { unit: 's' });
  cpu.addCallback((result): void => {
    const { user, system } = process.cpuUsage();
    result.observe(user / 1_000_000, { 'cpu.mode': 'user' });
    result.observe(system / 1_000_000, { 'cpu.mode': 'system' });
  });

  const duration = meter.createHistogram('http.server.request.duration', {
    unit: 's',
    advice: {
      explicitBucketBoundaries: [
        0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5, 7.5, 10,
      ],
    },
  });
  const requestStarts = new WeakMap<IncomingMessage, number>();

  subscribe('http.server.request.start', (message: unknown): void => {
    const { request } = message as HttpEvent;
    requestStarts.set(request, performance.now());
  });
  subscribe('http.server.response.finish', (message: unknown): void => {
    const { request, response } = message as HttpEvent;
    const start = requestStarts.get(request);
    if (start === undefined) return;
    requestStarts.delete(request);

    const method = request.method ?? '_OTHER';
    duration.record((performance.now() - start) / 1_000, {
      'http.request.method': METHODS.has(method) ? method : '_OTHER',
      'http.response.status_code': response.statusCode,
      status_class: statusClass(response.statusCode),
    });
  });

  registered = true;
  console.info(
    `[observability] OTLP metrics enabled: endpoint=${config.endpoint} env=${config.environment} auth_header=${config.headers.Authorization ? 'set' : 'none'}`,
  );
}
