# CPDS-League 🏆

Production-grade CS2 League Management Discord Bot for university research centers.

## 🏟️ The Stadium Concept
We treat our Discord server like a professional Esports Stadium, where every user has a clear role and access level.

### 🎭 Role Hierarchy & Security
```mermaid
graph TD
    subgraph Admins [League Control]
        A[Staff/Admin]
    end
    
    subgraph Field [The Players]
        B[Team Owner]
        C[Player]
    end
    
    subgraph Crew [Backstage]
        D[Roadie/Technical Support]
        E[Caster/Observer]
    end
    
    subgraph Stands [The Audience]
        F[Visitor/Student]
    end

    A --- B
    A --- D
    B --- C
    D --- S[CS2 Server]
    E --- S
    F -.-> E
```

### 📋 Role Definitions
| Role | Permissions | Responsibilities |
| :--- | :--- | :--- |
| **Admin/Staff** | Full Control | League governance, dispute resolution, manual Elo fixes. |
| **Roadie** | RCON Access | Technical server maintenance, map resets, backup restores. |
| **Team Owner** | `/create-team`, `/invite-player` | Roster management and issuing match challenges. |
| **Player** | `/profile`, `/link-steam` | Competing in matches and tracking performance. |
| **Caster** | GOTV Access | Broadcasting matches and providing live commentary. |
| **Visitor** | View Only | Watching results, viewing leaderboards, and spectating. |

---

## 🏗️ Stadium Architecture (Channel Layout)

### 📢 The Lobby (Public)
- `#welcome`: Rules and onboarding instructions.
- `#announcements`: Match schedules and league news.
- `#leaderboard`: Automated Top 10 rankings.

### ⚔️ Competitive Zone (Team Access)
- `#match-challenges`: Where `/start-match` challenges are issued.
- `#scheduling`: Coordination between team owners.
- `#match-history`: Log of all recent results.

### 🎧 Voice Channels
- **The Arena**: Team A Room (5 slots), Team B Room (5 slots).
- **Press Box**: Private channel for Casters and Observers.
- **The Stands**: Open voice channel for visitors to discuss the game.

### 🛠️ Backstage (Staff Only)
- `#admin-logs`: Bot logs and MatchZy webhook reports.
- `#disputes`: Where `/report-match` incidents are reviewed.

---

## 🚀 Setup & Documentation

### 🛠️ Technical Setup
1. **Plug & Play**: Run `./setup.sh` on your host to bring up the infrastructure.
2. **Discord Initialization**: Run `/setup-stadium` in your server to build the stadium.
3. **Advanced Setup**: See [Technical README](./README_TECHNICAL.md) (formerly README_OLD).

### 📖 League Guides
- **[Launch Guide](./docs/LEAGUE_GUIDE.md)**: How to start and run your university league.
- **[Admin & Staff Guide](./docs/ADMIN_GUIDE.md)**: Handling disputes and technical interventions.
- **[Server Best Practices](./docs/SERVER_BEST_PRACTICES.md)**: Optimized hosting for CS2.
- **[Project Roadmap](./docs/roadmap.md)**: Current status and advanced features (Phase 7-10).

## 📜 Mandates
This project follows strict architectural mandates defined in **[GEMINI.md](./docs/GEMINI.md)**.


## License
MIT
