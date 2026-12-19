# PulmoWarn ESP32-S3 Firmware

Add the `PulmoWarn_ESP32.ino` sketch here.

## Configuration Note

Ensure the firmware `RATIO_THRESHOLD` constant matches `CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD` in `src/core/config.js`:

- `RATIO_THRESHOLD = 0.35` (E(100–300 Hz) / E_total)
- `MIN_CONSECUTIVE_FRAMES_SUSTAINED = 18` (18 × 10 s = 3 minutes)
- `CO2_LAYER_1_THRESHOLD_PCT = 15.0`
- `CO2_LAYER_2_THRESHOLD_PCT = 30.0`

## Target Wiring

- **ESP32-S3** microcontroller
- **INMP441** I2S MEMS microphone
- **0.96" OLED** (I2C)
- **WS2812B 8-LED** status ladder
- **Active piezo buzzer**
- **Optional SCD41** CO₂ sensor (when not fitted, CO₂ is simulated)
