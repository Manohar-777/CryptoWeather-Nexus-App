# 🚀 CryptoWeather Nexus

A multi-page dashboard combining **real-time weather updates**, **cryptocurrency tracking**, and **live notifications** via WebSockets. Built using **Next.js**, **React**, **Redux**, and **Tailwind CSS** with a full **SRE observability stack**.

---

## 🌟 Features

### 📍 Weather Section
- 🌤 Live weather updates with auto-location detection
- 📊 Displays temperature, humidity, wind speed, and conditions
- 🔍 City search with real-time results

### 💰 Crypto Tracker
- 🚀 Live tracking of Bitcoin, Ethereum, and 50+ cryptocurrencies
- 📊 Market price, 24h changes, and sparkline charts
- 🔴 WebSocket-based real-time price updates
- 🔍 Search and filter cryptocurrencies

### 🔍 SRE Observability Features
- 🏥 **Health Check API** (`/api/health`) — Structured health endpoint with dependency status for K8s probes and synthetic monitoring
- 📊 **Prometheus Metrics** (`/api/metrics`) — Golden Signals metrics (latency, traffic, errors, saturation)
- 🐳 **Containerized Deployment** — Multi-stage Dockerfile with health checks and non-root user
- 📈 **Monitoring Stack** — Docker Compose with Prometheus + Grafana
- 🚨 **Alert Rules** — Prometheus alerts aligned with SLO definitions
- 📋 **SLI/SLO Definitions** — Formal service level objectives with error budget policy
- 📖 **Incident Runbook** — Step-by-step triage guides for common failure scenarios
- 🛡️ **Error Boundaries** — Graceful degradation with structured error logging
- 📝 **Postmortem Template** — Blameless postmortem framework

---

## ⚡ Tech Stack

| Technology | Description |
|------------|-------------|
| **Next.js 15** | React-based framework for SSR/SSG |
| **React 18** | Frontend library for UI |
| **Redux Toolkit** | State management |
| **Tailwind CSS** | Modern styling |
| **TypeScript** | Type safety |
| **Docker** | Containerized deployment |
| **Prometheus** | Metrics collection & alerting |
| **Grafana** | Dashboards & visualization |
| **WebSockets** | Real-time crypto price updates |
| **CoinGecko API** | Cryptocurrency market tracking |
| **WeatherAPI** | Live weather data |

---

## 📦 Quick Start

### Development Mode

```bash
git clone https://github.com/Manohar-777/CryptoWeather-Nexus-App.git
cd CryptoWeather-Nexus-App
npm install
npm run dev
```

🌍 Open **http://localhost:3000** in your browser.

### Docker Deployment (with Monitoring)

```bash
docker compose up -d --build
```

| Service | URL | Credentials |
|---------|-----|-------------|
| App | http://localhost:3000 | — |
| Grafana | http://localhost:3001 | admin / admin123 |
| Prometheus | http://localhost:9090 | — |

---

## 🔍 SRE Endpoints

| Endpoint | Purpose | Format |
|----------|---------|--------|
| `GET /api/health` | Health check with dependency status | JSON |
| `GET /api/metrics` | Prometheus metrics | text/plain |

### Health Check Response Example

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 3600,
  "dependencies": [
    { "name": "CoinGecko API", "status": "healthy", "latency_ms": 120 },
    { "name": "WeatherAPI", "status": "healthy", "latency_ms": 85 }
  ],
  "slo": {
    "availability_target": "99.9%",
    "latency_p99_target_ms": 500
  }
}
```

---

## 📋 SLO Summary

| SLO | Target | Error Budget |
|-----|--------|-------------|
| Availability | 99.9% | 43.2 min/month |
| Latency (P99) | < 500ms | 1% of requests |
| Error Rate | < 1% | 5-min sliding window |

Full definitions: [`docs/slo-definitions.md`](docs/slo-definitions.md)

---

## 🚨 Alert Rules

| Alert | Condition | Severity |
|-------|-----------|----------|
| `AppHealthCheckFailing` | Health endpoint unreachable for 2min | Critical |
| `HighErrorRate` | 5xx rate > 1% for 5min | Warning |
| `HighP99Latency` | P99 > 500ms for 5min | Warning |
| `HighMemoryUsage` | Heap > 85% for 5min | Warning |

Full rules: [`monitoring/prometheus/alert_rules.yml`](monitoring/prometheus/alert_rules.yml)

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [`docs/slo-definitions.md`](docs/slo-definitions.md) | SLI/SLO definitions, error budget policy, Golden Signals mapping |
| [`docs/runbook.md`](docs/runbook.md) | Incident response procedures for common failure scenarios |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser / Client                  │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ CryptoSection│  │WeatherSection│  │  ErrorBound│  │
│  │  (CoinGecko) │  │ (WeatherAPI) │  │   ary      │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────┘  │
└─────────┼─────────────────┼─────────────────────────┘
          │                 │
    ┌─────▼─────────────────▼─────┐
    │     Next.js App Server       │
    │  ┌──────────┐ ┌───────────┐  │
    │  │/api/health│ │/api/metrics│ │
    │  └──────────┘ └───────────┘  │
    └──────────┬──────────────────┘
               │
    ┌──────────▼──────────────────┐
    │     Prometheus (Scraper)     │
    │  ┌────────────────────────┐  │
    │  │    Alert Rules (SLO)   │  │
    │  └────────────────────────┘  │
    └──────────┬──────────────────┘
               │
    ┌──────────▼──────────────────┐
    │   Grafana (Dashboards)       │
    └─────────────────────────────┘
```

---

## 🤝 Contributing

1. **Fork** the repo
2. Create a **feature branch**: `git checkout -b feature-name`
3. Commit and **push** your changes
4. Open a **pull request**

⭐ If you like this project, **please give it a star!** ⭐
