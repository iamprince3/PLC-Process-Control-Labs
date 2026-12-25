(* IEC ST reference, local educational plant only.
   In CODESYS configure a cyclic 1 s task, or adjust equations with dt.
   No physical I/O mapping has been validated. *)
PROGRAM PLC_PRG
VAR
    Start, Stop, Reset, SensorFault : BOOL;
    RunLatch, AlarmLatch : BOOL;
    TemperaturePV : REAL := 22.0;
    LevelPV : REAL := 25.0;
    TemperatureSP : REAL := 45.0;
    LevelSP : REAL := 50.0;
    ThermalLoad : REAL;
    DrainLoad : REAL := 0.4;
    HeaterOutput, PumpOutput : REAL;
    PID_T : FB_PID;
    PID_L : FB_PID;
END_VAR
(* Stop-dominant command and alarm latch. *)
IF SensorFault OR (TemperaturePV >= 65.0) OR (LevelPV >= 90.0) THEN
    AlarmLatch := TRUE;
END_IF;
IF Stop THEN
    RunLatch := FALSE;
ELSIF Reset THEN
    IF NOT RunLatch AND NOT SensorFault AND (TemperaturePV < 60.0)
       AND (LevelPV < 85.0) THEN
        AlarmLatch := FALSE;
        TemperaturePV := 22.0;
        LevelPV := 25.0;
        TemperatureSP := 45.0;
        LevelSP := 50.0;
        ThermalLoad := 0.0;
        DrainLoad := 0.4;
    END_IF;
ELSIF Start AND NOT AlarmLatch THEN
    RunLatch := TRUE;
END_IF;
IF AlarmLatch THEN
    RunLatch := FALSE;
END_IF;
PID_T(SP := TemperatureSP, PV := TemperaturePV,
      Kp := 3.5, Ki := 0.17, Kd := 2.0, Reset := NOT RunLatch);
PID_L(SP := LevelSP, PV := LevelPV,
      Kp := 4.0, Ki := 0.16, Kd := 1.5, Reset := NOT RunLatch);
HeaterOutput := PID_T.OUT_pct;
PumpOutput := PID_L.OUT_pct;
(* Explicit Euler, dt=1 s, clamped simulation volume/temperature. *)
IF NOT Reset THEN
TemperaturePV := LIMIT(0.0, TemperaturePV
    + (22.0 + 0.65*HeaterOutput - TemperaturePV - ThermalLoad)/35.0, 100.0);
LevelPV := LIMIT(0.0, LevelPV
    + 0.12*PumpOutput - 0.10*LevelPV - DrainLoad, 100.0);
END_IF;
IF SensorFault OR (TemperaturePV >= 65.0) OR (LevelPV >= 90.0) THEN
    AlarmLatch := TRUE;
    RunLatch := FALSE;
    HeaterOutput := 0.0;
    PumpOutput := 0.0;
END_IF;
