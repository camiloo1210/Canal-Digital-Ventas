import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { resolveWorkerObservabilityConfig, startWorkerObservability } from '@/worker/observability';

const VALID_TOKEN = 'a'.repeat(40);

describe('worker OTLP observability', (): void => {
  it('stays disabled unless OBSERVABILITY_ENABLED=true', (): void => {
    expect(
      resolveWorkerObservabilityConfig({
        OBSERVABILITY_ENABLED: 'false',
        OBSERVABILITY_ENVIRONMENT: 'production',
        OTEL_EXPORTER_OTLP_ENDPOINT: 'https://otel.example.com',
        OTLP_INGEST_TOKEN: VALID_TOKEN,
      }),
    ).toBeNull();
  });

  it('normalizes base OTLP endpoint to /v1/metrics and sets bearer header', (): void => {
    const config = resolveWorkerObservabilityConfig({
      OBSERVABILITY_ENABLED: 'true',
      OBSERVABILITY_ENVIRONMENT: 'production',
      OTEL_EXPORTER_OTLP_ENDPOINT: 'https://otel.example.com/',
      OTLP_INGEST_TOKEN: VALID_TOKEN,
      WORKER_NAME: 'kivi-sync',
    });
    expect(config).toEqual({
      environment: 'production',
      endpoint: 'https://otel.example.com/v1/metrics',
      headers: { Authorization: `Bearer ${VALID_TOKEN}` },
      workerName: 'kivi-sync',
    });
  });

  it('rejects non-HTTPS external endpoints and short tokens', (): void => {
    expect(
      resolveWorkerObservabilityConfig({
        OBSERVABILITY_ENABLED: 'true',
        OBSERVABILITY_ENVIRONMENT: 'production',
        OTEL_EXPORTER_OTLP_ENDPOINT: 'http://otel.example.com',
        OTLP_INGEST_TOKEN: VALID_TOKEN,
      }),
    ).toBeNull();
    expect(
      resolveWorkerObservabilityConfig({
        OBSERVABILITY_ENABLED: 'true',
        OBSERVABILITY_ENVIRONMENT: 'production',
        OTEL_EXPORTER_OTLP_ENDPOINT: 'https://otel.example.com',
        OTLP_INGEST_TOKEN: 'short',
      }),
    ).toBeNull();
  });

  it('returns a safe noop handle when disabled', async (): Promise<void> => {
    const handle = startWorkerObservability(
      { OBSERVABILITY_ENABLED: 'false' },
      (): boolean => true,
    );
    await expect(handle.shutdown()).resolves.toBeUndefined();
  });

  it('keeps Canal Grafana dashboards and alerts in sync with generator', async (): Promise<void> => {
    const mod = await import(
      pathToFileURL(resolve('observability/grafana/generate_dashboards.mjs')).href
    );
    const dashboards = mod.renderDashboards();
    for (const [name, expected] of Object.entries(dashboards)) {
      const actual = readFileSync(resolve(mod.DASHBOARDS_DIR, name), 'utf8');
      const parsed = JSON.parse(actual);
      expect(parsed).toEqual(JSON.parse(expected));
      expect(parsed.__inputs[0].name).toBe('DS_PROMETHEUS');
    }

    const expectedAlerts = mod.renderAlerts();
    const actualAlerts = readFileSync(mod.ALERTS_FILE, 'utf8');
    const doc = JSON.parse(actualAlerts);
    expect(doc).toEqual(JSON.parse(expectedAlerts));
    const rules = doc.groups.flatMap((g: { rules: unknown[] }) => g.rules);
    expect(rules.length).toBe(6);
    for (const rule of rules) {
      expect(rule.uid.length).toBeLessThanOrEqual(40);
      expect(rule.isPaused).toBe(true);
      expect(rule.labels.channel).toBe('email');
      expect(rule.labels.kiroku_project).toBe('canal-digital-ventas');
      expect(rule.data[0].datasourceUid).toBe('kiroku-prometheus');
    }
  });
});
