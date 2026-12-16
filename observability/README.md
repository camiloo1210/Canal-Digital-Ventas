# Canal Digital Ventas en Octopus

Canal usa el Collector, Prometheus, Grafana y el exportador de calidad del Octopus de Kiroku. La identidad del proyecto y las claves de SonarQube están en [`catalog-info.yaml`](../catalog-info.yaml). La instrumentación de Next.js está desactivada hasta configurar el despliegue.

## Métricas de Next.js

Configura estas variables del servidor de `apps/web`:

| Variable                              | Valor                                     |
| ------------------------------------- | ----------------------------------------- |
| `OBSERVABILITY_ENABLED`               | `true` para activar el envío              |
| `OBSERVABILITY_ENVIRONMENT`           | `production` o `staging`                  |
| `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` | `https://<ingesta-octopus>/v1/metrics`    |
| `OTLP_INGEST_TOKEN`                   | Secreto del gateway de ingesta de Octopus |

Si Next.js corre en Docker en el mismo host y comparte la red privada de ingesta, usa `http://kiroku-otel:4318/v1/metrics` y omite el token. Desde Vercel o desde otro host, usa el gateway HTTPS autenticado. El token se guarda en el entorno del servidor.

El adaptador envía memoria residente, CPU y el histograma de duración de solicitudes HTTP de Node cada 30 segundos por OTLP/HTTP protobuf. El histograma permite observar tráfico, latencia y respuestas 5xx en el panel **Applications**. Sus etiquetas HTTP se limitan al método y al estado. Sentry sigue gestionando los eventos de seguridad.

El histograma mide solicitudes que alcanzan el servidor HTTP de Node. Las respuestas de CDN quedan fuera. En Vercel, una instancia inactiva o suspendida puede saltarse exportaciones, por lo que la ausencia de series no sirve como prueba de caída. Confirma el envío en el entorno real antes de habilitar alertas de ausencia en Octopus.

## SonarQube y Grafana

1. Crea los proyectos Community `canal-digital-ventas-main` y `canal-digital-ventas-develop` en el SonarQube compartido, cada uno con su rama principal del mismo nombre y su propio token de análisis.
2. En GitHub Actions, configura `SONAR_HOST_URL` como variable o secreto, y `SONAR_MAIN_TOKEN` y `SONAR_DEVELOP_TOKEN` como secretos. Si el servidor es privado, configura `SONAR_RUNNER` con la etiqueta de un runner Linux que tenga acceso. Ejecuta **SonarQube Quality Gate** en cada rama. `SONAR_ENABLED=true` habilita las ejecuciones por push a esas ramas.
3. En Octopus, da permiso **Browse** a la identidad de monitoreo de SonarQube en ambos proyectos. El exportador usa esa identidad mediante `SECURITY_SONAR_URL` y `SECURITY_SONAR_TOKEN`. El flujo de CI reutiliza `pnpm test:coverage`, que genera LCOV del Core, y falla si SonarQube rechaza el Quality Gate.
4. Cuando estén disponibles los proyectos y se haya verificado el envío de métricas, registra Canal desde un checkout de Octopus. Revisa primero el plan del registrador:

   ```powershell
   node T:/Kiroku/Octopus/Octopus/cli/octopus.mjs register . --central T:/Kiroku/Octopus/Octopus --dry-run
   node T:/Kiroku/Octopus/Octopus/cli/octopus.mjs register . --central T:/Kiroku/Octopus/Octopus
   ```

   Ejecuta los comandos desde la raíz de Canal Digital Ventas. El segundo actualiza en Octopus `infra/observability/prometheus/expected-services.yml` e `infra/observability/security/projects.json`. Si la aplicación aún no emite métricas de forma estable, aplica el alta de `projects.json` y deja pendiente la regla de ausencia. Publica el cambio en el repositorio de Octopus y recarga Prometheus y el exportador de calidad en el stack central.

En Grafana, filtra **Applications** por `canal-digital-ventas` y verifica primero `process_memory_usage_bytes{kiroku_project="canal-digital-ventas"}`. Después de generar tráfico, comprueba `http_server_request_duration_seconds_count` con el mismo filtro. En **Security**, busca el mismo proyecto y compara Quality Gate, cobertura y fecha del análisis de ambas ramas con SonarQube.
