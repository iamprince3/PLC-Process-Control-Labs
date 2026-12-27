# Sequential Control and Industrial Automation

A portable, deterministic IEC-style browser scan interpreter for five virtual I/O systems. Not native CODESYS.

| Demonstration | Implementation | Historical capture |
|---|---|---|
| Set/reset memory | Start latch; stop/reset dominate | [Latched output](evidence/T1.png) |
| Motor interlock | Mutual exclusion, no queued starts | [Blocked second motor](evidence/T2.png) |
| Forward/reverse | Opposed directions excluded | [Reverse selection](evidence/T3.png) |
| Conveyor batch | 5 s TON; CTU target five objects | [Batch complete](evidence/T4-extra.png) |
| Automatic pump | Two-probe hysteresis, manual jog and invalid-probe fault | [Alarm](evidence/T5-extra.png) |

## Run

From this folder run `python -m http.server 8769 --bind 127.0.0.1`, then open http://127.0.0.1:8769/ in a modern browser. JSON is loaded separately, so opening via file:// is unsupported. Select a system. Toggle momentary inputs ON then OFF; each change advances a 100 ms scan. Use +1 scan, +1 s, +5 s or Run clock.

## Source and evidence

- [Executable rungs](program.json) and [scan engine](ladder.mjs).
- `node tests.mjs` reruns the deterministic scenarios (Node.js 18+).
- [Original actual test results](evidence/results.json), [test log](evidence/test-transcript.txt), [browser transcript](evidence/browser-transcript.txt).
- Original regression run: **33/33 scenarios passed**, covering 256 two-scan motor-interlock and 64 forward/reverse input pairs; seven Chromium captures.
- [Capture utility](capture.py) needs an existing Playwright and Chromium installation.
- No physical equipment, calibrated sensor data, safety rating, or native CODESYS validation is claimed. I/O addresses are virtual.

The public engineering notes replace the private training/assessment report; actual logic and original evidence are retained.

## Portfolio report
[Public-safe engineering PDF](Documentation/Water_Pump_Sequential_Control_Portfolio.pdf) (original simulation captures and verified test results).


## Focused Automatic Water Pump Control (T5)

- [Dedicated 5-page professional report (PDF)](Documentation/Water_Pump_Professional/Automatic_Water_Pump_Control_Professional_Report.pdf)
- [Dedicated 6-slide editable PowerPoint](Documentation/Water_Pump_Professional/Automatic_Water_Pump_Control_Professional_Presentation.pptx)
- [File SHA-256 checksums](Documentation/Water_Pump_Professional/SHA256SUMS.txt)

This supplement is the exact original T5 case, based on two authentic cropped historical browser captures. The observed states match [T5 normal filling](evidence/T5.png) at 0.3 simulated seconds and [T5 contradictory probes](evidence/T5-extra.png) at 0.5 simulated seconds, and the report's 15 networks match the public task T5. The existing combined lab documentation is preserved. The dedicated report was prepared from the historical carousel without fresh run evidence; a separate cloud-only verification on 27 December 2026 reran the original `node tests.mjs` suite against source commit `d6537d4814294f51aa89839b08e951f4547b5c1c`, yielding 33/33 total including WP-01 through WP-08 (8/8). All are virtual PLC-style simulation observations, not native CODESYS or physical commissioning. No production or physical safety claims.
