import { NextResponse } from 'next/server';

/**
 * Health Check API — SRE Observability Endpoint
 *
 * Returns structured health status for use by:
 * - Kubernetes liveness/readiness probes
 * - Synthetic monitoring (Catchpoint, Datadog Synthetic)
 * - Prometheus blackbox_exporter
 * - Load balancer health checks
 *
 * SLI: Availability — measured as % of successful /api/health responses
 */

interface DependencyStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  latency_ms: number;
  last_checked: string;
}

async function checkExternalAPI(
  name: string,
  url: string,
  timeoutMs: number = 5000
): Promise<DependencyStatus> {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    const latency = Date.now() - start;

    return {
      name,
      status: response.ok ? 'healthy' : 'degraded',
      latency_ms: latency,
      last_checked: new Date().toISOString(),
    };
  } catch {
    return {
      name,
      status: 'unhealthy',
      latency_ms: Date.now() - start,
      last_checked: new Date().toISOString(),
    };
  }
}

export async function GET() {
  const startTime = Date.now();

  // Check upstream dependencies in parallel
  const [coingecko, weatherApi] = await Promise.all([
    checkExternalAPI(
      'CoinGecko API',
      'https://api.coingecko.com/api/v3/ping'
    ),
    checkExternalAPI(
      'Open-Meteo API',
      'https://api.open-meteo.com/v1/forecast?latitude=0&longitude=0&current=temperature_2m',
    ),
  ]);

  const dependencies = [coingecko, weatherApi];
  const allHealthy = dependencies.every((d) => d.status === 'healthy');
  const anyUnhealthy = dependencies.some((d) => d.status === 'unhealthy');

  const overallStatus = allHealthy
    ? 'healthy'
    : anyUnhealthy
      ? 'unhealthy'
      : 'degraded';

  const payload = {
    status: overallStatus,
    version: process.env.APP_VERSION || '1.0.0',
    timestamp: new Date().toISOString(),
    uptime_seconds: process.uptime(),
    response_time_ms: Date.now() - startTime,
    environment: process.env.NODE_ENV || 'development',
    dependencies,
    slo: {
      availability_target: '99.9%',
      latency_p99_target_ms: 500,
    },
  };

  const statusCode = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 207 : 503;

  return NextResponse.json(payload, { status: statusCode });
}
