# Sequential Control and Industrial Automation

**Prince Kumar | Sandip University | v1.0 | 27 December 2026**

Source: https://github.com/iamprince3/PLC-Process-Control-Labs/tree/main/Sequential-Control — commit `609d08364263efd930c0bbf6d603a4d2be39d390`

## 1. Project metadata
Target: Software-only IEC-style interpreter / local browser; not native CODESYS

## 2. Executive summary
Practice controlled latches, motor exclusion, conveyor batch and pump hysteresis in a repeatable browser scan engine.

Ordered IEC-style executable rungs and deterministic 100 ms scan step implement the five selectable virtual systems.

> **Recorded evidence:** 33/33 original logic scenarios; 256 two-scan interlock and 64 forward/reverse input pairs, seven Chromium captures.

> **Scope:** Virtual process only. No physical PLC, calibrated field devices, certified safety function or native CODESYS execution; do not connect to real equipment.

## 3. Software & PC environment
| Dependency | Requirement |
| --- | --- |
| Browser | Modern Chromium/Edge |
| Interpreter | Node.js 18+ for tests; Python local HTTP server |
| Optional evidence capture | Existing Playwright/Chromium; Pillow where needed |
| Hardware | None; virtual tags and outputs |

## 4. System architecture and BOM

```mermaid
flowchart LR
  N0["Momentary commands"] --> N1
  N1["Executable rung JSON"] --> N2
  N2["100 ms scan engine"] --> N3
  N3["Outputs and monitor"]
```

| Component | Specification | Qty |
| --- | --- | --- |
| PC | Modern browser; interpreter as documented | 1 |
| Simulation | Virtual sensors / actuator outputs | software |
| Field electrical equipment | No physical equipment connected | 0 |

HTTP 127.0.0.1:8769 loopback; program JSON loaded over HTTP. No fieldbus.

## 5. I/O and tags
| Address | Tag | Type | Meaning |
| --- | --- | --- | --- |
| Virtual | START / STOP / RESET | BOOL | Momentary commands |
| Virtual | forward, reverse | BOOL | Mutually exclusive demand |
| Virtual | timer / counter | 5 s / count | TON and CTU target five |
| Virtual | level probes | BOOL | Hysteresis and invalid condition |
| Virtual | outputs | BOOL | Simulated motors/pump |

## 6. Sequence
1. Select one of five systems.
2. Toggle momentary commands ON then OFF; each change advances one scan.
3. Exercise stop/reset dominance or conflicting motor requests.
4. For batch run, advance time and pulse objects; observe count five.
5. Inspect invalid pump probe and reset behavior.

Use documented simulated operation and fault/reset controls; never treat software interlocking as certified machinery safety.

## 7. Program structure
| Layer | Responsibility |
| --- | --- |
| program.json | Executable rungs |
| ladder.mjs | Scan interpreter |
| lab.mjs | Browser controls |
| tests.mjs | Deterministic checks |

## 8. Key logic
### Set/reset
Start latch; stop/reset dominate.

### Motor interlocking
Opposed commands mutually exclusive; no queued starts.

### Timer / CTU
Conveyor batch uses 5 s TON and CTU target five.

### Pump
Two-probe hysteresis, manual jog and invalid-probe fault.

## 9. Safety / alarms
| Condition | Cause | Action |
| --- | --- | --- |
| Invalid probes | Inconsistent level state | Clear probe fault condition and use reset |
| Interlock | Conflicting motor selection | Release command; initiate allowed direction |
| Batch complete | Count reaches five | Reset batch before fresh start |

## 10. Commissioning
1. Clone/download the repository. Navigate to Sequential-Control.
2. Use a disposable writable copy so new tests do not overwrite archived evidence.
3. python -m http.server 8769 --bind 127.0.0.1
4. Open http://127.0.0.1:8769/. The JSON cannot load reliably via file://.
5. node tests.mjs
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

![Original browser latch capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/evidence/T1.png?raw=true)

![Original interlock capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/evidence/T2.png?raw=true)

![Original batch complete capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/evidence/T4-extra.png?raw=true)

![Original pump alarm capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/evidence/T5-extra.png?raw=true)

Sources:
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/README.md
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/program.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/ladder.mjs
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/evidence/results.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Sequential-Control/evidence/test-transcript.txt