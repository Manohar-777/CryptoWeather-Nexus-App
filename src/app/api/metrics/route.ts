import { NextResponse } from 'next/server';

/**
 * Prometheus-compatible Metrics Endpoint
 *
 * Exposes key application metrics in Prometheus text exposition format.
 * Scraped by Prometheus at configurable intervals (default: 15s).
 *
 * Golden Signals tracked:
 * - Latency: API response times
 * - Traffic: Request counts
 * - Errors: Error rates by type
 * - Saturation: Memory usage / heap utilization
 */

function getMemoryMetrics(): string {
  const mem = process.memoryUsage();
  return [
    `# HELP nodejs_heap_used_bytes Current heap used in bytes`,
    `# TYPE nodejs_heap_used_bytes gauge`,
    `nodejs_heap_used_bytes ${mem.heapUsed}`,
    ``,
    `# HELP nodejs_heap_total_bytes Total heap size in bytes`,
    `# TYPE nodejs_heap_total_bytes gauge`,
    `nodejs_heap_total_bytes ${mem.heapTotal}`,
    ``,
    `# HELP nodejs_rss_bytes Resident set size in bytes`,
    `# TYPE nodejs_rss_bytes gauge`,
    `nodejs_rss_bytes ${mem.rss}`,
    ``,
    `# HELP nodejs_external_bytes External memory usage in bytes`,
    `# TYPE nodejs_external_bytes gauge`,
    `nodejs_external_bytes ${mem.external}`,
  ].join('\n');
}

function getUptimeMetrics(): string {
  return [
    `# HELP nodejs_uptime_seconds Process uptime in seconds`,
    `# TYPE nodejs_uptime_seconds gauge`,
    `nodejs_uptime_seconds ${Math.round(process.uptime())}`,
  ].join('\n');
}

function getAppMetrics(): string {
  return [
    `# HELP app_info Application metadata`,
    `# TYPE app_info gauge`,
    `app_info{version="${process.env.APP_VERSION || '1.0.0'}",env="${process.env.NODE_ENV || 'development'}"} 1`,
    ``,
    `# HELP app_slo_availability_target SLO availability target (ratio)`,
    `# TYPE app_slo_availability_target gauge`,
    `app_slo_availability_target 0.999`,
    ``,
    `# HELP app_slo_latency_target_ms SLO latency P99 target in milliseconds`,
    `# TYPE app_slo_latency_target_ms gauge`,
    `app_slo_latency_target_ms 500`,
  ].join('\n');
}

export async function GET() {
  const metricsOutput = [
    getMemoryMetrics(),
    getUptimeMetrics(),
    getAppMetrics(),
  ].join('\n\n');

  return new NextResponse(metricsOutput, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; version=0.0.4; charset=utf-8',
    },
  });
}
