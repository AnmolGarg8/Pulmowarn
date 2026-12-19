/*
 * PulmoWarn ESP32-S3 Bench Proof-of-Concept Starter Sketch
 *
 * NOTE: Prototype / bench demo firmware — NOT clinically validated,
 * NOT a certified medical device.
 *
 * Keep RATIO_THRESHOLD synchronized with src/core/config.js:
 *   CONFIG.ACOUSTIC.ENERGY_RATIO_THRESHOLD = 0.35
 *   CONFIG.ACOUSTIC.MIN_CONSECUTIVE_FRAMES_SUSTAINED = 18 (3 min @ 10 s)
 */

#include <Arduino.h>

// Must match src/core/config.js
constexpr float RATIO_THRESHOLD = 0.35f;
constexpr float RHONCHI_LOW_HZ  = 100.0f;
constexpr float RHONCHI_HIGH_HZ = 300.0f;
constexpr float CO2_LAYER1_PCT  = 15.0f;
constexpr float CO2_LAYER2_PCT  = 30.0f;
constexpr int   ESCALATION_MIN  = 5;

// Target pin assignments (adjust to match your breadboard wiring)
constexpr int PIN_BUZZER  = 18;
constexpr int PIN_WS2812  = 48;

enum class AlertState { GREEN, AMBER, YELLOW, ORANGE, RED };
AlertState currentState = AlertState::GREEN;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);
  Serial.println("PulmoWarn ESP32-S3 Bench PoC booted");
  Serial.print("RATIO_THRESHOLD = ");
  Serial.println(RATIO_THRESHOLD, 2);
}

void loop() {
  // Replace placeholder with live I2S INMP441 FFT/Goertzel ratio
  // and optional SCD41 CO2 reading (otherwise simulated over Serial).
  static unsigned long lastLog = 0;
  if (millis() - lastLog >= 2000) {
    lastLog = millis();
    Serial.println("[DEMO] State=GREEN | awaiting INMP441/SCD41 sensor integration");
  }
}
