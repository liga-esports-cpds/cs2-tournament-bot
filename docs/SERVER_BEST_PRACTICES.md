# 🖥️ CS2 Server Best Practices: CPDS-League

To maintain a competitive and research-ready environment, follow these hosting guidelines for the CS2 dedicated server.

---

## 1. Hardware Requirements
CS2 is highly dependent on single-core CPU performance.
- **CPU**: Minimum 3.5GHz base clock (4 cores allocated to the container).
- **RAM**: 4GB DDR4/DDR5 dedicated to the CS2 process.
- **Storage**: NVMe SSD (to ensure fast map loading and backup restores).

---

## 2. Network Optimization
Latency (Ping) is the most critical metric for competitive integrity.
- **Port Forwarding**:
    - `27015 UDP/TCP` (Game traffic & RCON).
    - `27020 UDP` (SourceTV/GOTV).
- **Rate Settings**:
    - Set `sv_maxrate 0` and `sv_minrate 786432` in `server.cfg`.
    - Set `tickrate 128` (if supported by your server build) for maximum precision.

---

## 3. MatchZy Configuration
Customize the match flow in `./cs2-data/game/csgo/cfg/MatchZy/config.cfg`:
- `matchzy_minimum_ready_required 10`: Ensures all players are ready before the knife round.
- `matchzy_automatic_warmup true`: Keeps the server in warmup mode until a match is loaded.
- `matchzy_demo_upload_url`: (Optional) Use this to automatically archive match demos for university research.

---

## 4. GOTV & Spectating
For broadcasting or research analysis:
- Enable GOTV with `tv_enable 1`.
- Set `tv_delay 90` to prevent real-time ghosting.
- Use `tv_advertise_watchable 1` to show the server in the CS2 "Watch" menu.

---

## 5. Linux System Tweaks (Arch Linux)
Since you are running on Arch Linux, ensure the following:
- **Ulimit**: Increase open file limits for the `steam` user.
- **CPU Governor**: Set to `performance` mode:
    ```bash
    echo performance | sudo tee /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor
    ```
- **Firewall**: Ensure `ufw` or `iptables` allows the game ports.

---
*Developed for the University Research Center - CPDS League.*
