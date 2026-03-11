# 🛡️ Sentinel

> Real-time tactical alert monitoring interface for Israel — tracking missiles, drones, sirens, ground incursions, and chemical threats via the Tzofar API.

### **[▶ Live App — sentinel.mauriciotoledo.dev](https://sentinel.mauriciotoledo.dev)**

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.3.5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet&logoColor=white)

![Sentinel Map](./docs/screenshot1.png)

---

## Overview

Sentinel is a single-page application that provides a tactical, real-time view of active alerts across Israel. It consumes the Sentinel backend API through HTTP polling and renders data on an interactive map, a live alert feed, a statistics dashboard, and a news section.

![Sentinel History](./docs/screenshot2.png)

### Key Features

- **Tactical Map** — Leaflet-based interactive map with threat markers, severity rings, and real-time updates
- **Alert Feed** — Live scrolling list of active alerts with countdown timers and threat classification
- **Stats Dashboard** — Aggregated metrics: active alerts, affected cities, threat distribution charts
- **News Section** — Curated news feed related to the current security situation
- **Alert History** — Browse and filter past alerts
- **Simulation Mode** — Generate synthetic alerts for testing and demonstration purposes

---

## Tech Stack

| Technology    | Version | Purpose                  |
| ------------- | ------- | ------------------------ |
| React         | 18.3.1  | UI framework             |
| TypeScript    | strict  | Type safety              |
| Vite          | 6.3.5   | Build tool & dev server  |
| Tailwind CSS  | 4.x     | Utility-first styling    |
| Leaflet       | 1.9.4   | Interactive map          |
| Shadcn/UI     | —       | Component library        |
| Recharts      | 2.15.2  | Charts & graphs          |
| Lucide React  | —       | Icon system              |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Type check
npm run type-check
```

The dev server starts at `http://localhost:5173` by default.

---

## Environment Variables

Create a `.env` file based on `.env.example`:

| Variable       | Description            | Default                      |
| -------------- | ---------------------- | ---------------------------- |
| `VITE_API_URL` | Backend API base URL   | `http://localhost:3000/api`  |

---

## Architecture

### Data Fetching

The frontend uses **HTTP polling** (not WebSocket) to fetch data from the backend. This design ensures full compatibility with Vercel's serverless deployment model.

### Polling Intervals

| Resource   | Interval |
| ---------- | -------- |
| Alerts     | 10s      |
| Map state  | 15s      |
| Stats / Health | 30s  |
| News       | 60s      |

### State Management

All state is managed through **React hooks** — no external state library is used. Custom hooks encapsulate polling logic, data transformation, and error handling.

### Styling

Tailwind CSS v4 provides the utility layer, complemented by **custom CSS animations** for alert pulse effects, severity glows, and transition states.

---

## Alert Severity Levels

| Level    | Color               | Condition          |
| -------- | ------------------- | ------------------ |
| Critical | Red (`#dc143c`)    | Countdown ≤ 15s    |
| High     | Orange (`#ff6600`) | Countdown ≤ 45s    |
| Moderate | Yellow (`#ffd700`) | Countdown > 45s    |
| Low      | Blue               | Informational      |

---

## Backend & Data Sources

The backend is not open-source at this time. For context, the frontend consumes a REST API powered by the following services:

| Source | Purpose |
| --- | --- |
| [Tzofar API](https://www.tzofar.com/) | Primary alert data — real-time missile, drone, and siren notifications |
| Private crawlers (×2) | Supplementary data enrichment for enhanced situational awareness |
| [News API](https://newsapi.org/) | Curated news articles related to the current security situation |

The backend polls these sources, normalizes the data, persists it to MongoDB, and exposes it through the REST endpoints this frontend consumes.

---

## Deployment

The frontend is deployed on **Vercel**.

- Configuration is defined in `vercel.json`
- SPA routing: all routes rewrite to `/index.html`
- Environment variables are set in the Vercel dashboard

---

## License

See root [LICENSE](../LICENSE) file.
