# PLC Process Control Labs

**Prince Kumar | Electrical Engineering**

Four independently runnable PLC-style educational software simulations. The underlying logic, evidence JSON/CSV and original screenshots are from the original working projects. They are separate from the native CODESYS portfolio and are not hardware-control or safety-certified applications.

## Actual screenshot evidence

Four original browser captures from independent educational PLC-style software simulations. These are not native CODESYS or physical PLC runs. Click any capture for its full-size original.

| Original screenshot | Original screenshot |
|:---:|:---:|
| **Sequential Control – automatic water pump**<br>[![Sequential Control – automatic water pump — actual software capture](Sequential-Control/evidence/T5.png)](Sequential-Control/evidence/T5.png)<br><sub>0.3 simulated seconds; pump ON, alarm OFF and evaluated ladder-equivalent states.</sub> | **Analog Process Control – tank hysteresis**<br>[![Analog Process Control – tank hysteresis — actual software capture](Analog-Process-Control/screenshots/04_tank_hysteresis.png)](Analog-Process-Control/screenshots/04_tank_hysteresis.png)<br><sub>50% modeled water level with pump ON and valid synthetic sensor signal.</sub> |
| **PID and Modbus process station**<br>[![PID and Modbus process station — actual software capture](PID-Modbus-Process-Station/evidence/HMI_02_PID_Running_Modbus_Read.png)](PID-Modbus-Process-Station/evidence/HMI_02_PID_Running_Modbus_Read.png)<br><sub>Running dual simulated loops at 45 °C / 50%; local loopback Modbus registers shown.</sub> | **Conveyor Sorting – metal-object scenario**<br>[![Conveyor Sorting – metal-object scenario — actual software capture](Conveyor-Sorting/evidence/02_metal_sort.png)](Conveyor-Sorting/evidence/02_metal_sort.png)<br><sub>Actual browser HMI in SORTING state, virtual motor/diverter commands.</sub> |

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

## Public portfolio reports
- [Sequential-Control](Sequential-Control/Documentation/Water_Pump_Sequential_Control_Portfolio.pdf)
- [Analog-Process-Control](Analog-Process-Control/Documentation/Analog_Process_Control_Portfolio.pdf)
- [PID-Modbus-Process-Station](PID-Modbus-Process-Station/Documentation/PID_Modbus_Process_Station_Portfolio.pdf)
- [Conveyor-Sorting](Conveyor-Sorting/Documentation/Conveyor_Sorting_Portfolio.pdf)

This complete restore package includes the original reviewed screenshots, diagrams, data CSVs and four public-safe PDF reports. No private assessment reports are included.



## Corporate technical portfolio

New professional evidence-based report and editable PowerPoint. The original SOP, source and recorded evidence remain preserved.

- **Analog Process Control:** [PDF report](Analog-Process-Control/Documentation/Corporate_Portfolio/Analog_Process_Control_Corporate_Portfolio.pdf) · [PowerPoint](Analog-Process-Control/Documentation/Corporate_Portfolio/Analog_Process_Control_Corporate_Presentation.pptx) · [Evidence index](Analog-Process-Control/Documentation/Corporate_Portfolio/README.md)
- **Conveyor Sorting:** [PDF report](Conveyor-Sorting/Documentation/Corporate_Portfolio/Conveyor_Sorting_Corporate_Portfolio.pdf) · [PowerPoint](Conveyor-Sorting/Documentation/Corporate_Portfolio/Conveyor_Sorting_Corporate_Presentation.pptx) · [Evidence index](Conveyor-Sorting/Documentation/Corporate_Portfolio/README.md)
- **PID Modbus Process Station:** [PDF report](PID-Modbus-Process-Station/Documentation/Corporate_Portfolio/PID_Modbus_Process_Station_Corporate_Portfolio.pdf) · [PowerPoint](PID-Modbus-Process-Station/Documentation/Corporate_Portfolio/PID_Modbus_Process_Station_Corporate_Presentation.pptx) · [Evidence index](PID-Modbus-Process-Station/Documentation/Corporate_Portfolio/README.md)
- **Sequential Control:** [PDF report](Sequential-Control/Documentation/Corporate_Portfolio/Sequential_Control_Corporate_Portfolio.pdf) · [PowerPoint](Sequential-Control/Documentation/Corporate_Portfolio/Sequential_Control_Corporate_Presentation.pptx) · [Evidence index](Sequential-Control/Documentation/Corporate_Portfolio/README.md)

### Focused pump-control case

[Automatic Water Pump Control (T5) professional PDF](Sequential-Control/Documentation/Water_Pump_Professional/Automatic_Water_Pump_Control_Professional_Report.pdf) · [Editable PPTX](Sequential-Control/Documentation/Water_Pump_Professional/Automatic_Water_Pump_Control_Professional_Presentation.pptx) · [Evidence and provenance](Sequential-Control/#focused-automatic-water-pump-control-t5). This is the individual case within the Sequential Control lab, not another separate implementation.


## Reproduction reference index

Educational Python/browser logic, not physical CODESYS ladder deployment.

- Recorded verification material: [Conveyor-Sorting/evidence/test-results.json](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/8f87779a2e4215b7c2f52321fce5cc1f7541d982/Conveyor-Sorting/evidence/test-results.json)
- Recorded verification material: [VERIFICATION.md](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/8f87779a2e4215b7c2f52321fce5cc1f7541d982/VERIFICATION.md)
- Project-specific technical documentation: [Analog-Process-Control/Documentation/Industrial_SOP/Analog_Process_Control_README_SOP.md](https://github.com/iamprince3/PLC-Process-Control-Labs/blob/8f87779a2e4215b7c2f52321fce5cc1f7541d982/Analog-Process-Control/Documentation/Industrial_SOP/Analog_Process_Control_README_SOP.md)
