# SLI / SLO Definitions — CryptoWeather Nexus

## Service Level Indicators (SLIs)

| SLI | Definition | Measurement |
|-----|-----------|-------------|
| **Availability** | Proportion of successful HTTP responses (non-5xx) | `1 - (count of 5xx / total requests)` |
| **Latency** | Time from request receipt to full response | P50, P95, P99 of `http_request_duration_seconds` |
| **Error Rate** | Rate of client-visible errors | `rate(http_requests_total{status=~"5.."}[5m])` |
| **Saturation** | Resource utilization (memory, CPU) | `nodejs_heap_used_bytes / nodejs_heap_total_bytes` |

---

## Service Level Objectives (SLOs)

| SLO | Target | Window | Error Budget |
|-----|--------|--------|-------------|
| **Availability** | 99.9% | 30-day rolling | 43.2 minutes/month |
| **Latency (P99)** | < 500ms | 30-day rolling | 1% of requests may exceed |
| **Error Rate** | < 1% | 5-minute sliding | Alert if exceeded for 5min |

---

## Error Budget Policy

### Budget Consumption Thresholds

| Budget Consumed | Action |
|----------------|--------|
| **0–50%** | Normal development velocity. Deploy freely. |
| **50–75%** | Caution zone. Increase monitoring. Review recent deploys. |
| **75–90%** | Slow down feature releases. Focus on reliability work. |
| **90–100%** | Feature freeze. All engineering effort on reliability. |
| **100%+ (Budget exhausted)** | Incident review required. No deploys until budget recovers. |

---

## Golden Signals Mapping

| Signal | SLI | Prometheus Metric | Alert Threshold |
|--------|-----|-------------------|----------------|
| **Latency** | Response time P99 | `http_request_duration_seconds` | > 500ms for 5min |
| **Traffic** | Request rate | `http_requests_total` | Anomaly detection |
| **Errors** | 5xx rate | `http_requests_total{status=~"5.."}` | > 1% for 5min |
| **Saturation** | Heap utilization | `nodejs_heap_used_bytes` | > 85% for 5min |

---

## Dependency SLOs

| Dependency | Expected Availability | Timeout | Fallback |
|-----------|----------------------|---------|----------|
| CoinGecko API | 99.5% | 5s | Cached data / "Data unavailable" UI |
| WeatherAPI | 99.5% | 5s | Default city / "Weather unavailable" UI |
| CoinCap WebSocket | 95% | N/A | Polling fallback every 30s |
