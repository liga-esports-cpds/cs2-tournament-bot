# GEMINI.md - Project Mandates: CPDS-League

This file contains the foundational mandates for the **CPDS-League** project. These instructions take absolute precedence over general defaults.

## 1. Project Vision
**CPDS-League** is a production-grade CS2 League Management system developed for a university research center. It bridges Discord interactions with CS2 server state via MatchZy webhooks.

## 2. Technical Mandates
- **Language**: TypeScript in strict mode.
- **Framework**: Discord.js v14+.
- **Database**: Prisma ORM with PostgreSQL.
- **API**: Express.js for handling external CS2 server webhooks (internal port 3000).
- **Elo System**: All competitive rankings must be processed through the `EloService` to ensure consistency.

## 3. Architectural Patterns
- **Monolithic but Modular**: Keep the Discord Client, Express Server, and Prisma Client in a single process but maintain strict directory separation:
    - `src/commands`: Slash command logic.
    - `src/events`: Listeners for Discord and Webhook events.
    - `src/services`: Business logic (Elo, Team management, RCON).
    - `src/api`: Endpoint definitions for MatchZy.
- **Command/Event Pattern**: Commands and events must be dynamically loaded from their respective directories.
- **Type Safety**: Always use `discord-api-types` for raw API interactions and `Zod` for webhook payload validation.

## 4. UI/UX Standards
- **Interactivity**: Prioritize Discord Embeds and Action Rows (Buttons/Select Menus) over raw text for match flows (e.g., Accept/Decline).
- **Feedback**: Every command interaction must provide clear visual feedback to the user.

## 5. Development Workflow
- **Validation**: Every match result received via webhook must be logged and verified against existing player stats.
- **Infrastructure**: Maintain `docker-compose.yml` for local database persistence.
- **Environment**: Always prefer values from `.env` via `dotenv`. Avoid shell environment overrides.

## 6. Security
- Never log raw RCON passwords or Webhook secrets.
- Ensure all API endpoints are protected or restricted to specific IP ranges if possible.
