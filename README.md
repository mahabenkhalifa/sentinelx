# 🛡️ SentinelX: Full-Stack SIEM Platform

SentinelX is a custom Security Information and Event Management (SIEM) platform designed to ingest raw security logs, detect threats in real-time using asynchronous workers, and allow analysts to triage alerts.

## 🏗️ Architecture
- **Frontend:** Angular 20 (Standalone Components, Signals, Zoneless Change Detection)
- **Backend API:** Node.js, Express, TypeScript
- **Database:** MongoDB (Mongoose)
- **Queue & Caching:** Redis (BullMQ)
- **Security:** JWT (Access/Refresh), Argon2, API Keys, Rate Limiting

## ⚙️ How it Works
1. **Ingestion:** Logs are pushed to `/api/v1/ingest` via API Keys.
2. **Queueing:** The API saves the event to MongoDB and pushes a job to Redis.
3. **Detection:** A separate Background Worker consumes the Redis queue and evaluates events against user-defined rules (Signature & Threshold).
4. **Alerting:** If a threshold is met (e.g., 5 failed logins in 60s), an Alert is created.
5. **Triage:** Analysts use the Angular dashboard to investigate events and resolve alerts.

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js (v18+)
- Docker Desktop

### 1. Start Infrastructure
```bash
docker compose up -d