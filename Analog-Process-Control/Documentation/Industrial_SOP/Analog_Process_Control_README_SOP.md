# Analog Signals and Process Control

**Prince Kumar | Sandip University | v1.0 | 27 December 2026**

Source: https://github.com/iamprince3/PLC-Process-Control-Labs/tree/main/Analog-Process-Control — commit `609d08364263efd930c0bbf6d603a4d2be39d390`

## 1. Project metadata
Target: Software-only IEC-style interpreter / local browser; not native CODESYS

## 2. Executive summary
Translate raw process values into engineering units and avoid control chatter using latching thresholds.

A software-only scan engine evaluates scaled value, hysteretic cooling, water tank and pressure alarms.

> **Recorded evidence:** 39/39 original logic checks and 9/9 browser checks.

> **Scope:** Virtual process only. No physical PLC, calibrated field devices, certified safety function or native CODESYS execution; do not connect to real equipment.

## 3. Software & PC environment
| Dependency | Requirement |
| --- | --- |
| Browser | Modern Chromium/Edge |
| Interpreter | JavaScript browser engine; Node.js for regression |
| Optional evidence capture | Existing Playwright/Chromium; Pillow where needed |
| Hardware | None; virtual tags and outputs |

## 4. System architecture and BOM

```mermaid
flowchart LR
  N0["Raw signal"] --> N1
  N1["Scaling & validity"] --> N2
  N2["Hysteresis & alarm"] --> N3
  N3["Virtual actuator"]
```

| Component | Specification | Qty |
| --- | --- | --- |
| PC | Modern browser; interpreter as documented | 1 |
| Simulation | Virtual sensors / actuator outputs | software |
| Field electrical equipment | No physical equipment connected | 0 |

Open index.html locally in modern browser; no fieldbus.

## 5. I/O and tags
| Address | Tag | Type | Meaning |
| --- | --- | --- | --- |
| Virtual | raw temperature | 0–1000 | 0–100 °C |
| Virtual | fan command | BOOL | 35 °C on; below 30 °C off |
| Virtual | level | % | Pump below 30; off at 80 |
| Virtual | pressure | bar / mA | 4–20 mA representation |
| Virtual | sensor fault | BOOL | Invalid input indication |

## 6. Sequence
1. Select process and enter a normalized count.
2. Execute scan and review engineering measurement.
3. Change temperature through on and off thresholds; confirm retained state.
4. Start tank system; exercise low and high level.
5. Raise pressure and clear below reset limit.

Use documented simulated operation and fault/reset controls; never treat software interlocking as certified machinery safety.

## 7. Program structure
| Layer | Responsibility |
| --- | --- |
| plc.js | Process/threshold scan logic |
| app.js | Browser UI |
| diagrams/ | Generated diagrams, not native ladder |
| tests/test.js | Regression assertions |

## 8. Key logic
### Scaling
T = raw/1000 × 100 °C. Raw 0,250,500,750,1000 map to 0,25,50,75,100 °C.

### Fan and alarm
Fan at ≥35 °C and releases <30 °C; high alarm at 45 °C clears <40 °C.

### Tank
Pump starts below 30%, stops at 80%; high warning at 90%; START/STOP/RESET and sensor fault.

### Pressure
Raw count converted to bar and 4–20 mA representation; high at 8 bar, release below 7 bar.

## 9. Safety / alarms
| Condition | Cause | Action |
| --- | --- | --- |
| Invalid raw | Out-of-range analog count | Restore valid input; reset fault where required |
| High temperature | ≥45 °C | Lower below 40 °C |
| High pressure | ≥8 bar | Lower below 7 bar |
| Tank high warning | ≥90% | Lower simulated level |

## 10. Commissioning
1. Clone/download the repository. Navigate to Analog-Process-Control.
2. Use a disposable writable copy so new tests do not overwrite archived evidence.
3. Open index.html in browser.
4. Enter raw values and momentary controls; Execute Scan.
5. node tests/test.js
6. Review the documented acceptance cases and actual archived captures; record version, selected scenario and new run logs separately.

## 11. Troubleshooting
| Issue | Response |
| --- | --- |
| Browser fails to open or no controls | Follow per-lab HTTP/file instructions; verify console and dependency availability. |
| Output stays off | Check start commands, active fault latches, and valid simulated sensor states. |
| Test output differs | Check source revision and preserve before/after evidence. No fresh test claim in this report. |
| Hardware migration | Requires a separate native implementation and qualified electrical/safety assessment. |

## 12. HMI / evidence and conclusion
The archived simulator confirms the specified software behaviors within its reported test conditions. Reuse the per-lab source and evidence as an instructional reference; native PLC implementation and physical commissioning are separate future validation activities.

![Original scaling browser capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/screenshots/01_temperature_scaling.png?raw=true)

![Original tank hysteresis capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/screenshots/04_tank_hysteresis.png?raw=true)

![Original pressure trip capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/screenshots/07_pressure_alarm.png?raw=true)

![Published signal block diagram; generated schematic](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/diagrams/signal_block.png?raw=true)

Sources:
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/README.md
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/plc.js
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/tests/executed_results.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/tests/browser_results.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Analog-Process-Control/diagrams/ladder_networks.json