# 🎓 University League Launch Guide: CPDS-League

This guide provides a step-by-step framework for establishing and running a competitive CS2 league within your university research center or campus.

---

## Phase 1: Preparation & Setup

### Workflow: Player Onboarding
```mermaid
graph TD
    A[Join Discord] --> B[Link SteamID64]
    B --> C{Have a Team?}
    C -- Yes --> D[Join Team Roster]
    C -- No --> E[Create New Team]
    E --> F[Invite Players]
    F --> D
    D --> G[Ready for Matches]
```

### 1. Infrastructure
Ensure the **CPDS-League Bot** and **CS2 Dedicated Server** are running on a stable university server.
- **Port Forwarding**: Ports `27015 (UDP/TCP)` for CS2 and `3000 (TCP)` for the Bot Webhook.

---

## Phase 2: League Structure & Rules

### Competitive Format
Matches are governed by the automated MatchZy system.
```mermaid
graph LR
    A[Round Robin] --> B[Points/Elo Tracking]
    B --> C[Playoffs]
    C --> D[Grand Finals]
```

---

## Phase 3: Match Day Operations

### Workflow: Match Execution
```mermaid
sequenceDiagram
    participant P1 as Team A Owner
    participant B as Discord Bot
    participant P2 as Team B Owner
    participant S as CS2 Server
    
    P1->>B: /start-match @TeamB de_mirage
    B->>P2: Challenge Request (Buttons)
    P2->>B: Click [Accept]
    B->>S: RCON: Load Match URL
    S->>B: OK: Config Loaded
    B->>P1: Provide Connect IP
    B->>P2: Provide Connect IP
    Note over P1,P2: Players Join Server
```

---

## Phase 4: Data & Result Flow

### Workflow: Match Processing
```mermaid
graph TD
    A[Match Ends on Server] --> B[MatchZy sends Webhook]
    B --> C[Bot parses JSON Payload]
    C --> D[Identify Players via SteamID]
    D --> E[Update Elo & K/D]
    E --> F[Update Team W/L]
    F --> G[Update Discord Leaderboard]
```

---

## Phase 5: Administration & Maintenance

Admins use **Prisma Studio** for manual data corrections and **RCON** for live server management.

---
*Developed for the University Research Center - CPDS League.*
