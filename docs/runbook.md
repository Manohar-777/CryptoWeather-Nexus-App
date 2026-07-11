# Incident Response Runbook — CryptoWeather Nexus

## General Triage Process

1. **Acknowledge** the alert within 5 minutes
2. **Assess** impact: How many users are affected? Is the service fully down or degraded?
3. **Communicate** status to stakeholders via Slack/Teams
4. **Investigate** using the relevant section below
5. **Mitigate** — Apply a fix or workaround
6. **Resolve** — Confirm service recovery
7. **Document** — Create a postmortem within 48 hours

---

## Health Check Failure

**Alert:** `AppHealthCheckFailing`  
**Severity:** Critical  
**SLO Impact:** Availability

### Symptoms
- `/api/health` returns non-200 or is unreachable
- Load balancer may be removing instances from rotation

### Investigation Steps

```bash
# 1. Check if the container is running
docker compose ps

# 2. View application logs
docker compose logs app --tail=100

# 3. Test health endpoint directly
curl -i http://localhost:3000/api/health

# 4. Check resource usage
docker stats cryptoweather-app
```

### Common Causes & Fixes

| Cause | Fix |
|-------|-----|
| Container crashed / OOM killed | `docker compose restart app` — check memory limits |
| Upstream API down (CoinGecko/WeatherAPI) | Health check shows degraded. No action needed if app still serves cached data |
| DNS resolution failure | Check container network: `docker exec cryptoweather-app nslookup api.coingecko.com` |
| Port conflict | Check if port 3000 is occupied: `netstat -tlnp \| grep 3000` |

---

## High Error Rate

**Alert:** `HighErrorRate`  
**Severity:** Warning  
**SLO Impact:** Availability (error budget consumption)

### Investigation Steps

```bash
# 1. Check recent application logs for errors
docker compose logs app --tail=200 | grep -i error

# 2. Check metrics endpoint
curl http://localhost:3000/api/metrics

# 3. Review recent deployments
git log --oneline -10
```

### Common Causes & Fixes

| Cause | Fix |
|-------|-----|
| API rate limiting (CoinGecko 429) | Increase cache TTL, reduce polling frequency |
| Invalid API keys | Verify `.env.local` keys are valid and not expired |
| Unhandled exceptions in API routes | Check logs, deploy hotfix |
| Upstream API schema change | Review API response format, update types |

---

## High Latency

**Alert:** `HighP99Latency`  
**Severity:** Warning  
**SLO Impact:** Latency SLO

### Investigation Steps

```bash
# 1. Check which endpoints are slow
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3000/api/health

# 2. Check for upstream API slowness
curl -w "Time: %{time_total}s\n" -o /dev/null -s https://api.coingecko.com/api/v3/ping

# 3. Check container resource usage
docker stats --no-stream cryptoweather-app
```

### Common Causes & Fixes

| Cause | Fix |
|-------|-----|
| Slow upstream API responses | Implement timeouts + circuit breaker pattern |
| High memory causing GC pauses | Increase container memory limit, investigate leaks |
| Cold start after deployment | Expected for first few requests, monitor for recovery |
| Network congestion | Check DNS resolution time, consider CDN |

---

## Memory Saturation

**Alert:** `HighMemoryUsage` / `HighRSSMemory`  
**Severity:** Warning  
**SLO Impact:** Saturation

### Investigation Steps

```bash
# 1. Check current memory metrics
curl http://localhost:3000/api/metrics | grep nodejs

# 2. Monitor container memory
docker stats cryptoweather-app

# 3. Check for memory trends
# Review Grafana dashboard: Memory Usage panel
```

### Common Causes & Fixes

| Cause | Fix |
|-------|-----|
| WebSocket connections not being cleaned up | Review connection lifecycle, add cleanup handlers |
| Large API responses cached in memory | Implement LRU cache with max size |
| Memory leak in React components | Check for missing useEffect cleanup functions |
| Too many concurrent requests | Implement request queuing / rate limiting |

---

## Postmortem Template

After every incident, create a postmortem in `docs/postmortems/`:

```markdown
# Postmortem: [Title]
**Date:** YYYY-MM-DD  
**Duration:** X minutes  
**Severity:** P1/P2/P3  
**Author:** [Name]

## Summary
Brief description of what happened.

## Impact
- Users affected: X
- Error budget consumed: X%
- Revenue impact: $X (if applicable)

## Root Cause
Technical explanation of why it happened.

## Timeline
- HH:MM — Alert fired
- HH:MM — Engineer acknowledged
- HH:MM — Root cause identified
- HH:MM — Fix deployed
- HH:MM — Service recovered

## Action Items
- [ ] [Action] — Owner — Due date
- [ ] [Action] — Owner — Due date

## Lessons Learned
What went well, what didn't, where we got lucky.
```
