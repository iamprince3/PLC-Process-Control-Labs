# Automatic Conveyor Belt Sorting System

Software-only 100 ms IEC-style ladder interpreter, 30 ordered networks, two conveyors, object classification, temporized sorting, counters, manual jog, and simulated fault injection.

![Process architecture](evidence/architecture.png)

## Run

Open `index.html` in a modern browser. Start in AUTO, toggle metal sensor as needed, then pulse object sensor. Conveyor two and diverter respond. Advance two seconds or run the clock; completed objects increment exactly once. Five objects complete the lot. Safe RESET clears count and requires a fresh start. Manual jog inhibits the second conveyor. Simulated E-stop, jam, trip, and bin-full faults latch and stop outputs.

## Source and verification

- [30 ladder network definitions and interpreter](ladder.js).
- [Actual HMI sort capture](evidence/02_metal_sort.png), [lot complete](evidence/03_lot_complete.png), [fault](evidence/04_jam_fault.png), [actual rendered ladder monitor](evidence/ladder_group_1.png).
- `node test.js` generates test results in the working folder. `node capture.js` generates recorded-state JSON.
- [Original 22/22 tested scan scenarios](evidence/test-results.json), [9 browser checks](evidence/browser-results.json), and [captured scan state](evidence/captured-state.json).
- Optional browser checks: `python browser_test.py` requires installed Playwright/Chromium; set `CHROMIUM_EXECUTABLE` if needed.

The evidence directory distinguishes actual browser captures, diagrams generated from rung definitions, and illustrations generated from recorded simulated states. Private assessment reports are excluded. No native CODESYS file, physical motor installation, or certified control system is claimed.

## Portfolio report
[Public-safe engineering PDF](Documentation/Conveyor_Sorting_Portfolio.pdf) (original simulation captures and verified test results).
