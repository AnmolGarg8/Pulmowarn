# PulmoWarn Firmware Notes

> [!IMPORTANT]
> This folder holds an **older ESP32-S3 starter sketch** (`PulmoWarn_ESP32.ino`) kept for reference. The live web dashboard's **ESP32 via USB** mode expects the team's separate **PulmoWarn V4.1 firmware** running on an **ESP32 Dev Module**. Do not overwrite a working V4.1 board with this starter sketch.

## Active Bench Prototype Hardware (PulmoWarn V4.1)

- **ESP32 Dev Module** (acoustic-only; no physical CO₂ sensor, potentiometer, or push button)
- **INMP441** I²S MEMS microphone
- **SSD1306** 0.96" OLED (I²C)
- **Three status LEDs**
- **Two-pin passive buzzer**
- **USB serial:** `115200` baud, read-only from the browser

## V4.1 23-Field CSV Serial Format

Each data line must contain 23 comma-separated fields:

| Index | Field | Example | Parsed by dashboard? |
| --- | --- | --- | --- |
| 0 | `board_ms` (unsigned integer) | `18000` | Yes (`ms`) |
| 1 | `label` | `demo` | No |
| 2–3 | numeric telemetry | `206`, `64` | Validated `>= 0` |
| 4 | `rms` | `0.007` | Yes (`rms`) |
| 5–9 | numeric telemetry | `0.015`, `2.14`, `0.13`, `0.00000009`, `0.00000004` | Validated `>= 0` |
| 10 | `low_high_ratio` | `2.25` | Yes (`ratio`) |
| 11 | `centroid_hz` | `412.3` | Yes (`hz`) |
| 12–18 | numeric telemetry | `0.01`, `0.3`, `0`, `0.004`, `1`, `0.00000005`, `0.024` | Validated `>= 0` |
| 19 | `match` (`1` or `0`) | `1` | Yes (`match`) |
| 20 | `hold_ms` | `8000` | Yes (`hold` = `hold_ms / 1000`) |
| 21 | `state` (`AMBER` or `GREEN`) | `AMBER` | Yes (`state`) |
| 22 | `mode` (`demo` or `log`) | `demo` | Yes (`mode`) |

Comment lines starting with `# ERROR`, `# WARNING`, or `# Keep room` are surfaced in the Live lab status bar. All other non-matching lines are ignored safely.

### Synthetic Test Fixture

```text
18000,demo,206,64,0.007,0.015,2.14,0.13,0.00000009,0.00000004,2.25,412.3,0.01,0.3,0,0.004,1,0.00000005,0.024,1,8000,AMBER,demo
```

---

## Legacy Starter Sketch Configuration Note (ESP32-S3)

For the archived starter sketch only (`PulmoWarn_ESP32.ino`), `RATIO_THRESHOLD` aligns with `CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD` in `src/core/config.js`:

- `RATIO_THRESHOLD = 0.35` (E(100–300 Hz) / E_total)
- `MIN_CONSECUTIVE_FRAMES_SUSTAINED = 18` (18 × 10 s = 3 minutes)
- `CO2_LAYER_1_THRESHOLD_PCT = 15.0`
- `CO2_LAYER_2_THRESHOLD_PCT = 30.0`
