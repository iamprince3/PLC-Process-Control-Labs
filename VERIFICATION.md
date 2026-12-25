# Independent rerun on December 25, 2026

All four original logic-test commands were run in a separate writable copy of the curated software on Windows; each returned exit code 0. Original evidence in the repository was not overwritten. Node.js v24.20.0 was used for the JavaScript tests.

- Sequential Control: [33/33 scenarios](Sequential-Control/Retest_2026-12-25.txt)
- Analog: [39/39 cases](Analog-Process-Control/Retest_2026-12-25.txt)
- PID/Modbus: [8 unittest methods, 19/19 cases](PID-Modbus-Process-Station/Retest_2026-12-25.txt)
- Sorting: [22/22 cases](Conveyor-Sorting/Retest_2026-12-25.txt)

Browser checks in each original evidence folder are historical actual captures and were not repeated in this audit. Native CODESYS, physical instruments and field PLC hardware were not tested. All result counts concern simulation.
