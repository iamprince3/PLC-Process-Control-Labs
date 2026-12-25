# Dual-loop PID and Modbus TCP Process Station

Runnable educational fixed-cycle PLC-style simulator: temperature and liquid level PID, browser HMI, actual local Modbus TCP using standard-library Python sockets. The Structured Text files are a reference implementation and have not been compiled in native CODESYS.

## Run

Python 3.10+; no runtime dependencies outside the standard library.

From this directory:

```sh
python src/tests.py
python src/app.py --http-port 8855 --modbus-port 15025
```

Open http://127.0.0.1:8855/. Start, advance 60 s, change setpoints and disturbances, inspect FC03 holding register reads and FC06 writes. Fault injection stops outputs; clear fault and reset only while stopped. Both servers bind only to loopback.

- [PLC simulator](src/plc_sim.py), [network protocol](src/modbus_tcp.py), [HMI](src/hmi.html).
- [Structured Text reference](src/PLC_PRG.st), [PID function block](src/FB_PID.st).
- [Closed-loop diagram](evidence/figures/Closed_Loop.png), [communication diagram](evidence/figures/Communication.png), [actual running HMI capture](evidence/HMI_02_PID_Running_Modbus_Read.png).
- [Actual test log](evidence/Test_Execution.txt), [original case results and binary request/response records](evidence/test_results.json), [original browser results](evidence/browser_tests.json).
- Original run: **8 unittest methods / 19 evaluated cases passed**; eight browser interaction checks passed; 11 actual local Modbus TCP request/response pairs.
- Recorded CSV data and plots characterize setpoint/disturbance response; this is entirely virtual process data.
- Optional browser tests: `python src/browser_test.py`, requires installed Playwright and Chromium; set `CHROMIUM_PATH` if needed.

Original captured evidence is unchanged and may retain neutral historical labels. Public source neutralizes training-week UI and test class names. No physical PLC, external Modbus device, or certified safety validation.

## Portfolio report
[Public-safe engineering PDF](Documentation/PID_Modbus_Process_Station_Portfolio.pdf) (original simulation captures and verified test results).
