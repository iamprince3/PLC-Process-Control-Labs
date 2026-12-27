# Dual-loop PID & Modbus TCP Process Station

**Prince Kumar | Sandip University | v1.0 | 27 December 2026**

Source: https://github.com/iamprince3/PLC-Process-Control-Labs/tree/main/PID-Modbus-Process-Station — commit `609d08364263efd930c0bbf6d603a4d2be39d390`

## 1. Project metadata
Target: Software-only IEC-style interpreter / local browser; not native CODESYS

## 2. Executive summary
Demonstrate closed-loop temperature and level control plus monitoring and commands via a local Modbus TCP session.

Python PLC-style fixed-cycle simulation connects PID loops to a virtual plant, browser HMI and loopback Modbus server; ST is reference code only.

> **Recorded evidence:** 8 unittest methods, 19/19 cases, 8/8 browser checks and 11 actual local Modbus TCP request/response pairs in original record.

> **Scope:** Virtual process only. No physical PLC, calibrated field devices, certified safety function or native CODESYS execution; do not connect to real equipment.

## 3. Software & PC environment
| Dependency | Requirement |
| --- | --- |
| Browser | Modern Chromium/Edge |
| Interpreter | Python 3.10+ standard library; local sockets |
| Optional evidence capture | Existing Playwright/Chromium; Pillow where needed |
| Hardware | None; virtual tags and outputs |

## 4. System architecture and BOM

```mermaid
flowchart LR
  N0["Setpoints / PV"] --> N1
  N1["Fixed-cycle PID"] --> N2
  N2["Virtual plant"] --> N3
  N3["Modbus & HMI"]
```

| Component | Specification | Qty |
| --- | --- | --- |
| PC | Modern browser; interpreter as documented | 1 |
| Simulation | Virtual sensors / actuator outputs | software |
| Field electrical equipment | No physical equipment connected | 0 |

HTTP 127.0.0.1:8855; Modbus TCP 127.0.0.1:15025. Actual loopback TCP frames only. No physical PLC IP or PG/PC interface.

## 5. I/O and tags
| Address | Tag | Type | Meaning |
| --- | --- | --- | --- |
| Virtual | PV / SP | engineering value | Temperature and level loops |
| Virtual | PID output | % | Modeled heater/pump response |
| Modbus FC03 | holding registers | registers | Local readback |
| Modbus FC06 | single register | register | Local command write |
| Virtual | START / STOP / RESET | BOOL | HMI commands and fault |

## 6. Sequence
1. Start Python simulator and HMI.
2. Start command then advance 60 s.
3. Change loop setpoints and apply disturbances.
4. Read FC03 register values; write commands using FC06.
5. Inject fault; clear the fault and reset only while stopped.

Use documented simulated operation and fault/reset controls; never treat software interlocking as certified machinery safety.

## 7. Program structure
| Layer | Responsibility |
| --- | --- |
| src/plc_sim.py | Virtual PLC cycle and process |
| src/modbus_tcp.py | Loopback Modbus TCP protocol |
| src/app.py | Local service and application |
| src/hmi.html | Browser HMI |
| src/FB_PID.st, src/PLC_PRG.st | Reference ST; not compiled native |

## 8. Key logic
### Feedback
Error e = SP − PV; proportional, integral and derivative action regulate virtual outputs. Model behavior must be assessed using the recorded CSV traces.

### Protocol
FC03 reads holding registers, FC06 writes one register; recorded 11 local request/response pairs are protocol evidence, not fieldbus deployment.

### Fault gating
Output stops upon fault injection; clear fault and reset while stopped.

## 9. Safety / alarms
| Condition | Cause | Action |
| --- | --- | --- |
| Fault injected | Simulated plant fault | Stop, clear fault, then RESET while stopped |
| TCP unavailable | Server not bound or port unavailable | Verify loopback port 15025; restart server |
| ST compile unverified | Reference implementation | Do not claim native CODESYS result |

## 10. Commissioning
1. Clone/download the repository. Navigate to PID-Modbus-Process-Station.
2. Use a disposable writable copy so new tests do not overwrite archived evidence.
3. python src/tests.py
4. python src/app.py --http-port 8855 --modbus-port 15025
5. Open http://127.0.0.1:8855/.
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

![Actual running simulated HMI](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/HMI_02_PID_Running_Modbus_Read.png?raw=true)

![Actual simulated fault capture](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/HMI_04_Fault_Interlock.png?raw=true)

![Actual source viewer capture, not native editor](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/PLC_ST_Source_Viewer.png?raw=true)

![Published closed-loop schematic](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/figures/Closed_Loop.png?raw=true)

Sources:
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/README.md
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/src/plc_sim.py
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/src/modbus_tcp.py
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/test_results.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/browser_tests.json
- https://github.com/iamprince3/PLC-Process-Control-Labs/blob/609d08364263efd930c0bbf6d603a4d2be39d390/PID-Modbus-Process-Station/evidence/Test_Execution.txt