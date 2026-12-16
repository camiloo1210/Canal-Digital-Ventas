export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('@/lib/security/sentry.server');

    if (
      process.env.OBSERVABILITY_ENABLED === 'true' &&
      process.env.NEXT_PHASE !== 'phase-production-build'
    ) {
      const { registerMonitoring } = await import('@/lib/observability/monitoring.server');
      registerMonitoring();
    }
  }
}
