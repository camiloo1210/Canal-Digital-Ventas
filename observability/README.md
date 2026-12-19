# Canal Digital Ventas en Octopus

Canal usa el Collector, Prometheus y Grafana central de **Octopus**. La identidad de sus servicios (`canal-digital-ventas-web` y `canal-digital-ventas-worker`) y las claves de SonarQube están en [`catalog-info.yaml`](../catalog-info.yaml).

## 1. Web (Next.js en Vercel)

Configura estas variables en el proyecto de Vercel (`apps/web`):

| Variable                      | Valor                                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `OBSERVABILITY_ENABLED`       | `true`                                                                                         |
| `OBSERVABILITY_ENVIRONMENT`   | `production` (o `staging`)                                                                     |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `https://<dominio-ingest-octopus>` (o `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` con `/v1/metrics`) |
| `OTLP_INGEST_TOKEN`           | Secreto `OTLP_INGEST_TOKEN` de Octopus                                                         |

Exporta `process_memory_usage_bytes`, `process_cpu_time_seconds_total`, `canal_process_uptime_seconds` y `http_server_request_duration_seconds_*` (con `http_request_method`, `http_response_status_code` y `status_class`) cada 15 s por OTLP/HTTP protobuf. En logs de arranque imprime `[observability] OTLP metrics enabled: ... auth_header=set`.

> En Vercel serverless, instancias sin tráfico se suspenden; por eso no hay alerta `absent()` para `canal-digital-ventas-web` (evita falsos positivos).

## 2. Workers (Coolify, `compose.rabbitmq.yml`)

Los 13 workers (`outbox-worker`, `notification-worker`, `payment-*`, `kivi-sync`, `shipment-*`, `cart-retention`) comparten el bloque `x-observability` de `compose.rabbitmq.yml` y emiten OTLP automáticamente vía `startWorkerHealth`:

| Variable                      | Valor                                  |
| ----------------------------- | -------------------------------------- |
| `OBSERVABILITY_ENABLED`       | `true`                                 |
| `OBSERVABILITY_ENVIRONMENT`   | `production`                           |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `https://<dominio-ingest-octopus>`     |
| `OTLP_INGEST_TOKEN`           | Secreto `OTLP_INGEST_TOKEN` de Octopus |

Métricas emitidas (`service_name="canal-digital-ventas-worker"`, etiqueta `worker=<servicio>`):

- `canal_worker_ready` (`1` listo, `0` degradado)
- `canal_worker_heartbeat_timestamp_seconds`
- `canal_worker_uptime_seconds`
- `process_memory_usage_bytes` y `process_cpu_time_seconds_total`

## 3. Dashboards y alertas en Grafana de Octopus

Generar artefactos (no editar JSON a mano):

```bash
node observability/grafana/generate_dashboards.mjs
```

- **Dashboards** (`observability/grafana/dashboards/*.json`): importar en Grafana (`Dashboards -> New -> Import`) dentro de la carpeta **`Canal Digital Ventas`**, seleccionando datasource `Prometheus` (`kiroku-prometheus`):
  - `canal-overview-sla.json`: disponibilidad web (30 d), error budget, burn rate, RPS, latencia p50/p95/p99, estado de workers.
  - `canal-workers.json`: readiness, edad del latido, memoria RSS (límite 256 MiB), CPU y uptime de los 13 workers.
- **Alertas** (`observability/grafana/alerts/canal-otlp-alerts.json`): aprovisionadas en `Octopus/infra/observability/grafana/provisioning/alerting/canal-otlp-alerts.json` (se activan automáticamente con `ALERTS_ENABLED=true`).

## 4. SonarQube y registro en Octopus

1. Crea los proyectos `canal-digital-ventas-main` y `canal-digital-ventas-develop` en SonarQube con permiso **Browse** para la cuenta de monitoreo (`SECURITY_SONAR_URL` y `SECURITY_SONAR_TOKEN` en Octopus).
2. Registra desde la raíz del repo:

```powershell
node T:/Kiroku/Octopus/Octopus/cli/octopus.mjs register . --central T:/Kiroku/Octopus/Octopus --dry-run
node T:/Kiroku/Octopus/Octopus/cli/octopus.mjs register . --central T:/Kiroku/Octopus/Octopus
```
