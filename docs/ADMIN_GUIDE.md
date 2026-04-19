# 🛠️ Staff & Admin Guide: CPDS-League

This guide is intended for League Administrators and Research Center Staff responsible for the daily operations and integrity of the league.

---

## 1. Administrative Tools

### Prisma Studio (Database Management)
For manual intervention (fixing typos, adjusting Elo after a bug, or deleting teams), use Prisma Studio:
```bash
npx prisma studio
```
This opens a web interface at `http://localhost:5555`. 
*Caution: Any changes made here are permanent and affect live league rankings.*

### RCON Emergency Commands
If a match is stuck or a server needs a hard reset, use these commands via the bot's RCON service or a direct RCON client:
- `matchzy_restart`: Complete reset of the current match.
- `matchzy_stop`: Restores the most recent round backup.
- `sv_kick <name>`: Remove a disruptive player.
- `changelevel <map>`: Manually force a map change.

---

## 2. Handling Disputes

### Match Reporting Failures
If a MatchZy webhook fails to reach the bot (e.g., network timeout):
1.  Verify the match result in the CS2 server logs.
2.  Open **Prisma Studio**.
3.  Manually increment the `Wins/Losses` for the teams in the `Team` table.
4.  Update the `Elo` for all 10 players manually (Standard: +25 for win, -20 for loss).

### Roster Violations
If a team plays with an unlinked player (no SteamID in Discord):
- The bot will log a `Player not found` warning in the console.
- Admin Action: Invalidate the match or force the player to run `/link-steam` before the next map.

---

## 3. Maintenance Tasks

### Database Backups
Regularly backup the PostgreSQL volume. If using Docker:
```bash
docker exec cpds_league_db pg_dump -U cpds cpds-league > backup.sql
```

### Log Monitoring
Check bot logs for authentication errors or API issues:
```bash
docker logs -f cpds_league_bot
```

---
*Operational Security: Never share the RCON_PASSWORD or DISCORD_TOKEN with students or non-staff members.*
