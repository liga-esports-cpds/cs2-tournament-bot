# 🛠️ Technical Setup: CPDS-League

## Prerequisites
- Node.js v20+
- Docker & Docker Compose
- Discord Bot Token

## Installation

1. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   # Edit .env and fill in your credentials.
   ```

2. **Enable Privileged Intents**:
   Enable Presence, Server Members, and Message Content intents in the [Discord Developer Portal](https://discord.com/developers/applications).

3. **Deploy Infrastructure:**
   ```bash
   ./setup.sh
   ```

4. **Initialize Database:**
   ```bash
   npx prisma migrate dev --name init
   ```

## Multi-Server Support
The system automatically balances matches across available CS2 servers defined in the `Server` table.

## Webhook Integration
Endpoint: `http://<your-host>:3000/api/webhooks/match-end`
MatchZy Configuration:
```cfg
matchzy_remote_log_url "http://bot:3000/api/webhooks/match-end"
```
