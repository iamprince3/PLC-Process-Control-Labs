# Automatic Conveyor Belt Sorting System

**Prince Kumar | Sandip University | v1.0 | 27 December 2026**

Source: https://github.com/iamprince3/PLC-Process-Control-Labs/tree/main/Conveyor-Sorting — commit `609d08364263efd930c0bbf6d603a4d2be39d390`

## 1. Project metadata
Target: Software-only IEC-style interpreter / local browser; not native CODESYS

## 2. Executive summary
Sort virtual objects using classification, timed diversion and lot count while enforcing fault latch and restart condition.

Two simulated conveyor outputs, object and metal sensors, sorting diverter, counter and manual jog execute ordered ladder-like networks.

> **Recorded evidence:** 22/22 scan scenarios and 9/9 browser checks recorded; 30 ordered networks at 100 ms.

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
  N0["Object / metal input"] --> N1
  N1["30 ordered rungs"] --> N2
  N2["Conveyors / diverter"] --> N3
  N3["Counters and faults"]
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
| Virtual | object sensor | BOOL | Pulse at arrival |
| Virtual | metal sensor | BOOL | Object classification |
| Virtual | conveyor one/two | BOOL | Motion output |
| Virtual | diverter | BOOL | Timed sorting output |
| Virtual | lot counter | count | Target five |
| Virtual | E-stop/jam/bin full/trip | BOOL | Fault simulation |

## 6. Sequence
1. Open app and select AUTO.
2. Start and toggle metal sensor; pulse object sensor.
3. Advance two seconds or run clock and inspect diverter response.
4. Five completed objects finish lot; reset clears count and requires fresh start.
5. Manual jog inhibits second conveyor; inject simulated faults to verify latch.

Use documented simulated operation and fault/reset controls; never treat software interlocking as certified machinery safety.

## 7. Program structure
| Layer | Responsibility |
| --- | --- |
| ladder.js | 30 networks and interpreter |
| index.html | HMI and scan monitor |
| test.js | 22 original logic scenarios |
| capture.js | Recorded-state generation |
| evidence/ | Original images/JSON; distinguish diagram vs capture |

## 8. Key logic
### Ordered scan
100 ms sequential rung evaluation and one-count operation.

### Sort timing
Virtual Conveyor 2 and diverter respond to object classification; completed objects increment once.

### Reset and mode
Lot completion requires safe reset and fresh start. Manual jog excludes second conveyor. Simulated faults latch outputs off.

## 9. Safety / alarms
| Condition | Cause | Action |
| --- | --- | --- |
| E-stop, jam, trip, bin full | Injected simulated fault | Remove fault and safe reset; no physical safety claim |
| Lot complete | Target 5 count | Reset count and fresh start |
| Manual mode | Jog requested | Second conveyor inhibited |

## 10. Commissioning
1. Clone/download the repository. Navigate to Conveyor-Sorting.
2. Use a disposable writable copy so new tests do not overwrite archived evidence.
3. Open index.html in a modern browser.
4. node test.js
5. Optional node capture.js regenerates captured scan JSON in writable copy.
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

![Actual browser sort capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/evidence/02_metal_sort.png?raw=true)

![Actual browser jam fault](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/evidence/04_jam_fault.png?raw=true)

![Actual rendered software ladder monitor](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/evidence/ladder_group_1.png?raw=true)

![Published architecture diagram](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/evidence/architecture.png?raw=true)

Sources:
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/README.md
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/ladder.js
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/test.js
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/evidence/test-results.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/Conveyor-Sorting/evidence/browser-results.json