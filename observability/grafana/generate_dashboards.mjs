// Generates Canal Digital Ventas Grafana dashboards (folder "Canal Digital Ventas")
// and Octopus Grafana Unified Alerting JSON (datasourceUid: kiroku-prometheus).
// Run: node observability/grafana/generate_dashboards.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const DASHBOARDS_DIR = resolve(HERE, 'dashboards');
export const ALERTS_FILE = resolve(HERE, 'alerts', 'canal-otlp-alerts.json');

const DS_IMPORT = { type: 'prometheus', uid: '${DS_PROMETHEUS}' };
const OCTOPUS_PROMETHEUS_UID = 'kiroku-prometheus';
const PROJECT = 'kiroku_project="canal-digital-ventas"';
const ENV_SEL = 'deployment_environment_name=~"$environment"';
const WEB_SEL = `${PROJECT},${ENV_SEL},service_name="canal-digital-ventas-web"`;
const WORKER_SEL = `${PROJECT},${ENV_SEL},service_name="canal-digital-ventas-worker",worker=~"$worker"`;
const WORKER_ALL_SEL = `${PROJECT},${ENV_SEL},service_name="canal-digital-ventas-worker"`;
const HTTP = 'http_server_request_duration_seconds';
const API_SLO = 0.995;

function queryVar(name, label, query) {
  return {
    name,
    label,
    type: 'query',
    datasource: DS_IMPORT,
    query: { query, refId: `${name}-var` },
    definition: query,
    refresh: 2,
    includeAll: true,
    allValue: '.*',
    multi: true,
    sort: 1,
    current: { selected: true, text: ['All'], value: ['$__all'] },
    hide: 0,
    regex: '',
    options: [],
  };
}

class Board {
  constructor(uid, title, description, tags) {
    this.uid = uid;
    this.title = title;
    this.description = description;
    this.tags = tags;
    this.panels = [];
    this.vars = [];
    this.id = 0;
    this.x = 0;
    this.y = 0;
    this.rowH = 0;
  }

  place(w, h) {
    if (this.x + w > 24) {
      this.x = 0;
      this.y += this.rowH;
      this.rowH = 0;
    }
    const pos = { x: this.x, y: this.y, w, h };
    this.x += w;
    this.rowH = Math.max(this.rowH, h);
    return pos;
  }

  row(title) {
    if (this.x > 0) {
      this.x = 0;
      this.y += this.rowH;
      this.rowH = 0;
    }
    this.panels.push({
      id: ++this.id,
      type: 'row',
      title,
      collapsed: false,
      gridPos: { x: 0, y: this.y, w: 24, h: 1 },
      panels: [],
    });
    this.y += 1;
  }

  panel(kind, title, targets, opts = {}) {
    const {
      unit = 'short',
      w = 12,
      h = 8,
      description = '',
      instant = false,
      thresholds = [[null, 'green']],
      decimals,
    } = opts;
    const defaults = {
      unit,
      thresholds: {
        mode: 'absolute',
        steps: thresholds.map(([value, color]) => ({ color, value })),
      },
    };
    if (decimals !== undefined) defaults.decimals = decimals;
    if (kind === 'timeseries') {
      defaults.custom = {
        drawStyle: 'line',
        lineWidth: 1,
        fillOpacity: 10,
        showPoints: 'never',
      };
      if (thresholds.length > 1) {
        defaults.custom.thresholdsStyle = { mode: 'line' };
      }
    }
    const options =
      kind === 'timeseries'
        ? {
            legend: {
              displayMode: 'table',
              placement: 'bottom',
              calcs: ['mean', 'max', 'lastNotNull'],
            },
            tooltip: { mode: 'multi', sort: 'desc' },
          }
        : kind === 'stat'
          ? {
              reduceOptions: { calcs: ['lastNotNull'], fields: '', values: false },
              colorMode: 'background',
              graphMode: 'none',
              textMode: 'auto',
            }
          : kind === 'table'
            ? { showHeader: true }
            : {};

    const isInstant = instant || kind === 'stat' || kind === 'table';
    this.panels.push({
      id: ++this.id,
      type: kind,
      title,
      description,
      datasource: DS_IMPORT,
      gridPos: this.place(w, h),
      fieldConfig: { defaults, overrides: [] },
      options,
      targets: targets.map(([expr, legendFormat], index) => ({
        refId: String.fromCharCode(65 + index),
        datasource: DS_IMPORT,
        expr,
        legendFormat,
        range: !isInstant,
        instant: isInstant,
        ...(kind === 'table' ? { format: 'table' } : {}),
      })),
    });
  }

  toJson() {
    const panelTypes = [...new Set(this.panels.filter((p) => p.type !== 'row').map((p) => p.type))].sort();
    return {
      __inputs: [
        {
          name: 'DS_PROMETHEUS',
          label: 'Prometheus (Octopus)',
          description: 'Metrics datasource fed by Octopus OTLP collector',
          type: 'datasource',
          pluginId: 'prometheus',
          pluginName: 'Prometheus',
        },
      ],
      __requires: [
        { type: 'grafana', id: 'grafana', name: 'Grafana', version: '11.0.0' },
        { type: 'datasource', id: 'prometheus', name: 'Prometheus', version: '1.0.0' },
        ...panelTypes.map((type) => ({ type: 'panel', id: type, name: type, version: '' })),
      ],
      uid: this.uid,
      title: this.title,
      description: this.description,
      tags: ['canal-digital-ventas', ...this.tags],
      editable: true,
      graphTooltip: 1,
      schemaVersion: 41,
      version: 1,
      time: { from: 'now-6h', to: 'now' },
      refresh: '1m',
      timezone: 'utc',
      templating: {
        list: [
          queryVar(
            'environment',
            'Environment',
            `label_values(process_memory_usage_bytes{${PROJECT}}, deployment_environment_name)`,
          ),
          ...this.vars,
        ],
      },
      annotations: {
        list: [
          {
            builtIn: 1,
            datasource: { type: 'grafana', uid: '-- Grafana --' },
            enable: true,
            hide: true,
            iconColor: 'rgba(0, 211, 255, 1)',
            name: 'Annotations & Alerts',
            type: 'dashboard',
          },
        ],
      },
      links: [
        {
          title: 'Canal Digital Ventas dashboards',
          type: 'dashboards',
          tags: ['canal-digital-ventas'],
          asDropdown: true,
          includeVars: true,
          keepTime: true,
        },
      ],
      panels: this.panels,
    };
  }
}

function errorRatio(selector, window) {
  const bad = `sum(increase(${HTTP}_count{${selector},http_response_status_code=~"5.."}[${window}]))`;
  const total = `sum(increase(${HTTP}_count{${selector}}[${window}]))`;
  return `((${bad}) or vector(0)) / clamp_min(${total}, 1e-9)`;
}

function overviewBoard() {
  const b = new Board(
    'canal-overview-sla',
    'Canal Digital Ventas / Overview & SLA',
    'Web availability SLO (99.5%), error budget, HTTP latency and Node runtime for Canal Digital Ventas.',
    ['sla', 'overview', 'web'],
  );
  b.row('SLO status (30 d rolling)');
  b.panel(
    'stat',
    'Web availability SLI (30d)',
    [[`1 - (${errorRatio(WEB_SEL, '30d')})`, 'availability']],
    {
      unit: 'percentunit',
      w: 6,
      h: 5,
      decimals: 3,
      thresholds: [
        [null, 'red'],
        [API_SLO, 'green'],
      ],
      description: 'Non-5xx HTTP responses over total requests. Target SLO 99.5%.',
    },
  );
  b.panel(
    'stat',
    'Web error budget remaining (30d)',
    [[`1 - ((${errorRatio(WEB_SEL, '30d')}) / ${(1 - API_SLO).toFixed(3)})`, 'budget']],
    {
      unit: 'percentunit',
      w: 6,
      h: 5,
      decimals: 1,
      thresholds: [
        [null, 'red'],
        [0.25, 'orange'],
        [0.5, 'green'],
      ],
    },
  );
  b.panel(
    'stat',
    'Workers ready',
    [[`count(min by (worker) (canal_worker_ready{${WORKER_ALL_SEL}}) == 1) or vector(0)`, 'ready']],
    {
      unit: 'short',
      w: 6,
      h: 5,
      thresholds: [
        [null, 'red'],
        [1, 'green'],
      ],
      description: 'Number of Coolify worker services reporting ready=1.',
    },
  );
  b.panel(
    'stat',
    'Workers unhealthy',
    [[`count(min by (worker) (canal_worker_ready{${WORKER_ALL_SEL}}) == 0) or vector(0)`, 'unhealthy']],
    {
      unit: 'short',
      w: 6,
      h: 5,
      thresholds: [
        [null, 'green'],
        [1, 'red'],
      ],
    },
  );

  b.row('Availability & traffic');
  b.panel(
    'timeseries',
    'Web availability (5m)',
    [[`1 - (${errorRatio(WEB_SEL, '5m')})`, 'availability']],
    {
      unit: 'percentunit',
      thresholds: [
        [null, 'red'],
        [API_SLO, 'green'],
      ],
    },
  );
  b.panel(
    'timeseries',
    'Web burn rate (x budget)',
    [
      [`(${errorRatio(WEB_SEL, '1h')}) / ${(1 - API_SLO).toFixed(3)}`, '1h'],
      [`(${errorRatio(WEB_SEL, '6h')}) / ${(1 - API_SLO).toFixed(3)}`, '6h'],
    ],
    {
      thresholds: [
        [null, 'green'],
        [6, 'orange'],
        [14.4, 'red'],
      ],
    },
  );
  b.panel(
    'timeseries',
    'HTTP request rate by method',
    [[`sum by (http_request_method) (rate(${HTTP}_count{${WEB_SEL}}[5m]))`, '{{http_request_method}}']],
    { unit: 'reqps' },
  );
  b.panel(
    'timeseries',
    'HTTP responses by status class',
    [
      [`sum by (status_class) (rate(${HTTP}_count{${WEB_SEL}}[5m]))`, '{{status_class}}'],
      [`sum(rate(${HTTP}_count{${WEB_SEL},http_response_status_code=~"5.."}[5m]))`, '5xx'],
    ],
    { unit: 'reqps' },
  );

  b.row('Latency & runtime');
  b.panel(
    'timeseries',
    'HTTP latency p50 / p95 / p99',
    [
      [`histogram_quantile(0.50, sum by (le) (rate(${HTTP}_bucket{${WEB_SEL}}[5m])))`, 'p50'],
      [`histogram_quantile(0.95, sum by (le) (rate(${HTTP}_bucket{${WEB_SEL}}[5m])))`, 'p95'],
      [`histogram_quantile(0.99, sum by (le) (rate(${HTTP}_bucket{${WEB_SEL}}[5m])))`, 'p99'],
    ],
    {
      unit: 's',
      thresholds: [
        [null, 'green'],
        [1, 'orange'],
        [2.5, 'red'],
      ],
    },
  );
  b.panel(
    'timeseries',
    'Web memory (RSS) & CPU',
    [
      [`max by (service_instance_id) (process_memory_usage_bytes{${WEB_SEL}})`, 'RSS {{service_instance_id}}'],
    ],
    { unit: 'bytes' },
  );
  return b;
}

function workersBoard() {
  const b = new Board(
    'canal-workers',
    'Canal Digital Ventas / Workers & Messaging',
    'Readiness, heartbeat age, uptime, RSS memory and CPU for all 13 Coolify workers (messaging, payments, Kivi sync, logistics).',
    ['workers', 'rabbitmq', 'payments', 'kivi-sync'],
  );
  b.vars.push(
    queryVar(
      'worker',
      'Worker',
      `label_values(canal_worker_heartbeat_timestamp_seconds{${PROJECT},${ENV_SEL}}, worker)`,
    ),
  );
  b.row('Worker health');
  b.panel(
    'stat',
    'Ready workers',
    [[`count(min by (worker) (canal_worker_ready{${WORKER_SEL}}) == 1) or vector(0)`, 'ready']],
    {
      unit: 'short',
      w: 8,
      h: 5,
      thresholds: [
        [null, 'red'],
        [1, 'green'],
      ],
    },
  );
  b.panel(
    'stat',
    'Not ready workers',
    [[`count(min by (worker) (canal_worker_ready{${WORKER_SEL}}) == 0) or vector(0)`, 'not ready']],
    {
      unit: 'short',
      w: 8,
      h: 5,
      thresholds: [
        [null, 'green'],
        [1, 'red'],
      ],
    },
  );
  b.panel(
    'stat',
    'Max heartbeat age',
    [[`max(time() - max by (worker) (canal_worker_heartbeat_timestamp_seconds{${WORKER_SEL}}))`, 'age']],
    {
      unit: 's',
      w: 8,
      h: 5,
      thresholds: [
        [null, 'green'],
        [60, 'orange'],
        [120, 'red'],
      ],
    },
  );

  b.row('Per-worker status');
  b.panel(
    'timeseries',
    'Worker readiness (1=ready, 0=degraded)',
    [[`min by (worker) (canal_worker_ready{${WORKER_SEL}})`, '{{worker}}']],
    {
      thresholds: [
        [null, 'red'],
        [1, 'green'],
      ],
    },
  );
  b.panel(
    'timeseries',
    'Worker heartbeat age by service',
    [[`time() - max by (worker) (canal_worker_heartbeat_timestamp_seconds{${WORKER_SEL}})`, '{{worker}}']],
    {
      unit: 's',
      thresholds: [
        [null, 'green'],
        [60, 'orange'],
        [120, 'red'],
      ],
    },
  );

  b.row('Resources');
  b.panel(
    'timeseries',
    'Worker memory RSS (256 MiB limit)',
    [[`max by (worker) (process_memory_usage_bytes{${WORKER_SEL}})`, '{{worker}}']],
    {
      unit: 'bytes',
      thresholds: [
        [null, 'green'],
        [200 * 1024 * 1024, 'orange'],
        [240 * 1024 * 1024, 'red'],
      ],
    },
  );
  b.panel(
    'timeseries',
    'Worker CPU usage (cores)',
    [[`sum by (worker) (rate(process_cpu_time_seconds_total{${WORKER_SEL}}[5m]))`, '{{worker}}']],
    {
      unit: 'short',
      thresholds: [
        [null, 'green'],
        [0.4, 'orange'],
        [0.48, 'red'],
      ],
    },
  );
  b.panel(
    'timeseries',
    'Worker uptime',
    [[`max by (worker) (canal_worker_uptime_seconds{${WORKER_SEL}})`, '{{worker}}']],
    { unit: 's', w: 24 },
  );
  return b;
}

function alertRule({ uid, title, expr, forDuration, severity, summary, description }) {
  return {
    uid,
    title: `Canal Digital Ventas · ${title}`,
    condition: 'C',
    for: forDuration,
    isPaused: true,
    noDataState: 'OK',
    execErrState: 'Error',
    labels: {
      team: 'kiroku',
      channel: 'email',
      project: 'canal-digital-ventas',
      kiroku_project: 'canal-digital-ventas',
      severity,
    },
    annotations: { summary, description },
    data: [
      {
        refId: 'A',
        datasourceUid: OCTOPUS_PROMETHEUS_UID,
        relativeTimeRange: { from: 600, to: 0 },
        model: {
          datasource: { type: 'prometheus', uid: OCTOPUS_PROMETHEUS_UID },
          refId: 'A',
          expr,
          instant: true,
          range: false,
          intervalMs: 1000,
          maxDataPoints: 43200,
        },
      },
      {
        refId: 'C',
        datasourceUid: '__expr__',
        relativeTimeRange: { from: 0, to: 0 },
        model: {
          datasource: { type: '__expr__', uid: '__expr__' },
          refId: 'C',
          type: 'threshold',
          expression: 'A',
          conditions: [
            {
              type: 'query',
              evaluator: { type: 'gt', params: [0] },
              operator: { type: 'and' },
              query: { params: ['C'] },
              reducer: { type: 'last', params: [] },
            },
          ],
        },
      },
    ],
  };
}

function burnExpr(shortWin, longWin, mult) {
  const webFilter = 'kiroku_project="canal-digital-ventas",service_name="canal-digital-ventas-web"';
  const ratio = (w) =>
    `(((sum by (deployment_environment_name) (rate(${HTTP}_count{${webFilter},http_response_status_code=~"5.."}[${w}])) or on (deployment_environment_name) (0 * sum by (deployment_environment_name) (rate(${HTTP}_count{${webFilter}}[${w}])))) / clamp_min(sum by (deployment_environment_name) (rate(${HTTP}_count{${webFilter}}[${w}])), 1e-9)) / 0.005)`;
  return `(${ratio(shortWin)} > ${mult}) and on (deployment_environment_name) (${ratio(longWin)} > ${mult}) and on (deployment_environment_name) (sum by (deployment_environment_name) (increase(${HTTP}_count{${webFilter}}[${shortWin}])) >= 20)`;
}

export function renderDashboards() {
  const boards = [overviewBoard(), workersBoard()];
  return Object.fromEntries(
    boards.map((board) => [`${board.uid}.json`, `${JSON.stringify(board.toJson(), null, 2)}\n`]),
  );
}

export function renderAlerts() {
  const doc = {
    apiVersion: 1,
    groups: [
      {
        orgId: 1,
        name: 'canal-web-slo',
        folder: 'Canal Digital Ventas',
        interval: '1m',
        rules: [
          alertRule({
            uid: 'canal-api-burn-fast',
            title: 'Web availability burn fast (>14.4x)',
            expr: burnExpr('5m', '1h', 14.4),
            forDuration: '2m',
            severity: 'critical',
            summary: 'Canal Digital Ventas web burning 99.5% SLO budget at >14.4x ({{ $labels.deployment_environment_name }})',
            description: '5xx burn rate above 14.4x over 5m and 1h (current {{ printf "%.1f" $values.A.Value }}x).',
          }),
          alertRule({
            uid: 'canal-api-burn-medium',
            title: 'Web availability burn medium (>6x)',
            expr: burnExpr('30m', '6h', 6),
            forDuration: '15m',
            severity: 'critical',
            summary: 'Canal Digital Ventas web burning 99.5% SLO budget at >6x ({{ $labels.deployment_environment_name }})',
            description: 'Sustained 5xx burn rate above 6x over 30m and 6h (current {{ printf "%.1f" $values.A.Value }}x).',
          }),
          alertRule({
            uid: 'canal-api-latency-p95',
            title: 'Web HTTP latency p95 > 1s',
            expr: `(histogram_quantile(0.95, sum by (le, deployment_environment_name) (rate(${HTTP}_bucket{kiroku_project="canal-digital-ventas",service_name="canal-digital-ventas-web"}[5m]))) > 1) and on (deployment_environment_name) (sum by (deployment_environment_name) (increase(${HTTP}_count{kiroku_project="canal-digital-ventas",service_name="canal-digital-ventas-web"}[5m])) >= 20)`,
            forDuration: '10m',
            severity: 'warning',
            summary: 'Canal Digital Ventas web p95 latency above 1s ({{ $labels.deployment_environment_name }})',
            description: 'Web HTTP p95 latency is {{ printf "%.2f" $values.A.Value }}s for 10m.',
          }),
        ],
      },
      {
        orgId: 1,
        name: 'canal-workers-health',
        folder: 'Canal Digital Ventas',
        interval: '1m',
        rules: [
          alertRule({
            uid: 'canal-worker-not-ready',
            title: 'Worker not ready',
            expr: '1 - min by (deployment_environment_name, worker) (canal_worker_ready{kiroku_project="canal-digital-ventas"}) > 0',
            forDuration: '5m',
            severity: 'critical',
            summary: 'Canal Digital Ventas worker {{ $labels.worker }} is not ready ({{ $labels.deployment_environment_name }})',
            description: 'Worker {{ $labels.worker }} reported canal_worker_ready=0 for 5m (DB/RabbitMQ/dependency down).',
          }),
          alertRule({
            uid: 'canal-worker-heartbeat-stale',
            title: 'Worker heartbeat stale (>120s)',
            expr: 'time() - max by (deployment_environment_name, worker) (canal_worker_heartbeat_timestamp_seconds{kiroku_project="canal-digital-ventas"}) > 120',
            forDuration: '2m',
            severity: 'critical',
            summary: 'Canal Digital Ventas worker {{ $labels.worker }} heartbeat stale ({{ $labels.deployment_environment_name }})',
            description: 'Worker {{ $labels.worker }} has not reported a heartbeat for {{ printf "%.0f" $values.A.Value }}s.',
          }),
          alertRule({
            uid: 'canal-worker-telemetry-absent',
            title: 'No worker telemetry received',
            expr: 'absent(max(canal_worker_heartbeat_timestamp_seconds{kiroku_project="canal-digital-ventas"}))',
            forDuration: '5m',
            severity: 'critical',
            summary: 'No Canal Digital Ventas worker is pushing telemetry to Octopus',
            description: 'canal_worker_heartbeat_timestamp_seconds absent for 5m: Coolify worker stack down or OTLP config broken.',
          }),
        ],
      },
    ],
  };
  return `${JSON.stringify(doc, null, 2)}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(DASHBOARDS_DIR, { recursive: true });
  for (const [name, content] of Object.entries(renderDashboards())) {
    const target = resolve(DASHBOARDS_DIR, name);
    writeFileSync(target, content, 'utf8');
    console.log(`wrote ${target}`);
  }
  mkdirSync(dirname(ALERTS_FILE), { recursive: true });
  writeFileSync(ALERTS_FILE, renderAlerts(), 'utf8');
  console.log(`wrote ${ALERTS_FILE}`);
}
