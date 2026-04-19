# Project Roadmap: CPDS-League (Master)

## Phase 1: Infrastructure & Core Bot
- [x] Task: Generate project scaffold (TypeScript, Prisma, Discord.js).
- [x] Task: Set up Docker Compose for PostgreSQL.
- [x] Task: Initialize Prisma schema with User, Team, and Match models.
- [x] Task: Implement Command/Event handler pattern.
- [x] Task: Rename project to `cpds-league`.
- [x] Task: Finalize `README.md` with Arch Linux instructions.

## Phase 2: CS2 Server Integration
- [x] Task: Update `docker-compose.yml` to use pre-configured `xbird/cs2-matchzy`.
- [x] Task: Pull and start the CS2 server container.
- [x] Task: Configure MatchZy `config.cfg` to point to the bot's webhook URL.
- [x] Task: Implement RCON communication service in the bot.

## Phase 3: Match Management & Domain Logic
- [x] Task: Implement detailed MatchZy webhook parser (events: `map_result`, `series_end`).
- [x] Task: Implement Match Config server for MatchZy (`/api/webhooks/config/:id`).
- [x] Task: Implement `/create-team`, `/invite-player`, and `/roster` commands.
- [x] Task: Implement `/start-match` with RCON integration.
- [x] Task: Implement `/link-steam` for account synchronization.

## Phase 4: Production, UI & Advanced Logic
- [x] Task: Implement `/profile` and `/leaderboard`.
- [x] Task: Design high-quality Embeds with map images.
- [x] Task: End-to-end testing of match completion -> Elo change.
- [x] Task: Implement `/match-history` and conflict reporting.
- [x] Task: Auto-assign Discord roles based on team membership.
- [x] Task: Implement MVP tracking system.
- [x] Task: Enforce `team-owner` role security for management commands.

## Phase 5: University League Launch & Governance
- [x] Task: Create University League Launch Guide (`LEAGUE_GUIDE.md`).
- [x] Task: Create Staff/Admin guide (`ADMIN_GUIDE.md`).
- [x] Task: Document CS2 server hosting best practices (`SERVER_BEST_PRACTICES.md`).
- [x] Task: Implement `/help` production command documentation.

## Phase 6: Stadium Experience & Tournament Automation (V2)
- [x] Task: Implement "Stadium" channel hierarchy (Spectator mode).
- [x] Task: Implement automated Bracket system (Single/Double elimination).
- [x] Task: Implement ADR and KAST metrics in performance analytics.
- [x] Task: Multi-server load balancing for large tournaments.
- [x] Task: Integrated Match Check-in system.
