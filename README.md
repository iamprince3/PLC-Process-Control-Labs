# PLC Process Control Labs

> Publication status: core source, original test results, MIT license, four public-safe PDF portfolio reports, four representative original browser captures and all four recorded CSVs are available. Additional historical PNG evidence and generated figures are not yet present in Git; some image links may be unavailable.

**Prince Kumar | Electrical Engineering**

Four independently runnable PLC-style educational software simulations. The underlying logic, evidence JSON/CSV and original screenshots are from the original working projects. They are separate from the native CODESYS portfolio and are not hardware-control or safety-certified applications.

| Lab | Core capability | Recorded original verification |
|---|---|---|
| [Sequential Control](Sequential-Control/) | Five Ladder-inspired sequential and interlocking systems | 33/33 logic scenarios; 7 browser captures |
| [Analog Process Control](Analog-Process-Control/) | Scaling, thresholds, hysteresis, alarms | 39/39 logic scenarios; 9/9 browser checks |
| [PID & Modbus Process Station](PID-Modbus-Process-Station/) | PID feedback, loopback Modbus TCP, browser HMI | 8 unittest methods, 19/19 cases; 8/8 browser checks |
| [Conveyor Sorting](Conveyor-Sorting/) | 30 software ladder networks, counters and fault lockout | 22/22 scan tests; 9/9 browser checks |

## Restore and run

```sh
git clone https://github.com/iamprince3/PLC-Process-Control-Labs.git
cd PLC-Process-Control-Labs
```

Follow the per-lab READMEs. The educational simulators need Python/Node.js/modern browser depending on the lab. Optional capture tools depend on an existing Playwright and Chromium installation (and Pillow for certain diagrams). Tests can regenerate result files; run in a writable working copy to preserve historical evidence.

## Provenance and limitations

The authored simulator code and independent evidence were recovered from the original verified ZIP packages, not reconstructed from documentation. The public collection excludes the assessment reports, personal identifiers, original assignment briefs and course metadata. Neutral README files replace the original assignment framing, and limited neutral labels in authored UI/test code remove training-week references. Historical evidence remains unaltered; any legacy neutral lab labels reflect the exact original capture. The original PDF/DOCX reports remain preserved privately and are not included here; these per-project engineering notes are the public documentation. All diagrams, captured state, screenshots and tests concern simulated processes. There is no native CODESYS project or external physical plant connection.

The [MIT license](LICENSE) applies to original software only. The images, engineering notes and evidence are shared for portfolio review; external software/libraries, standards and names are not relicensed. No proprietary CODESYS software or third-party course materials are distributed.

## PDF portfolio reports
- [Sequential-Control](Sequential-Control/Documentation/Water_Pump_Sequential_Control_Portfolio.pdf)
- [Analog-Process-Control](Analog-Process-Control/Documentation/Analog_Process_Control_Portfolio.pdf)
- [PID-Modbus-Process-Station](PID-Modbus-Process-Station/Documentation/PID_Modbus_Process_Station_Portfolio.pdf)
- [Conveyor-Sorting](Conveyor-Sorting/Documentation/Conveyor_Sorting_Portfolio.pdf)

## Actual direct evidence
See [original browser captures and recorded process CSVs](DIRECT_EVIDENCE.md) and their [SHA-256 checksums](EVIDENCE_SHA256SUMS.txt). The complete 129-file archive was prepared and checked, but its GitHub release asset has not been published successfully yet.
