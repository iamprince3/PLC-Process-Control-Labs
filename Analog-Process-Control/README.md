# Analog Signals and Process Control

Portable software-only ladder-equivalent scan engine with scaling, hysteresis, alarms and controlled startup.

| Module | Design |
|---|---|
| Temperature scaling | raw 0–1000 mapped to 0–100 °C; invalid values alarm |
| Cooling | fan starts at 35 °C and releases below 30 °C; high alarm at 45 °C, clears below 40 °C |
| Tank level | pump starts below 30%, stops at 80%; warning at 90%; START/STOP/RESET and sensor fault |
| Pressure | raw count mapped to engineering bar and 4–20 mA; high alarm at 8 bar, clear below 7 bar; low alarm hysteresis |

See [signal block diagram](diagrams/signal_block.png), [generated ladder designs](diagrams/ladder_networks.json), [pressure trip capture](screenshots/07_pressure_alarm.png) and [tank hysteresis capture](screenshots/04_tank_hysteresis.png). These are original browser captures and software-generated diagrams, never native PLC screenshots.

## Run

Open `index.html` directly in a modern browser. Select a task, enter a normalized raw count and momentary command inputs, then Execute Scan. Latched variables persist until reset or a relevant threshold clears. No network, build or subscription required.

- [PLC engine](plc.js) and [HMI source](app.js).
- `node tests/test.js` runs the original assertion suite (writes results in this folder; use a copy to preserve original evidence).
- [Original 39/39 logic test results](tests/executed_results.json) and [original 9/9 browser checks](tests/browser_results.json).
- Optional browser checks: `python tests/browser_check.py` with Playwright and an installed Chromium; set `CHROMIUM_PATH` if necessary.
- Optional generated diagrams: `python diagrams/generate.py` (Pillow required).

The original HMI captures contain a historical non-sensitive lab label. Public source changes are restricted to neutral display text and internal symbol naming; control logic is retained. Private assessment reports with personal identifiers are not included.

## Portfolio report
[Public-safe engineering PDF](Documentation/Analog_Process_Control_Portfolio.pdf) (original simulation captures and verified test results).
