(* IEC 61131-3 Structured Text reference. Executed equivalent: plc_sim.py.
   Not compiled in a native CODESYS installation. Fixed cycle dt = 1.0 s. *)
FUNCTION_BLOCK FB_PID
VAR_INPUT
    SP : REAL;
    PV : REAL;
    Kp : REAL;
    Ki : REAL;
    Kd : REAL;
    Cycle_s : REAL := 1.0;
    Reset : BOOL;
END_VAR
VAR_OUTPUT
    OUT_pct : REAL;
END_VAR
VAR
    E, Pterm, Dterm, Iterm, Icandidate, U : REAL;
    PreviousPV : REAL;
    Initialized : BOOL;
END_VAR
IF Reset THEN
    Iterm := 0.0;
    Initialized := FALSE;
    OUT_pct := 0.0;
ELSE
    E := SP - PV;
    Pterm := Kp * E;
    IF Initialized THEN
        Dterm := -Kd * (PV - PreviousPV) / Cycle_s;
    ELSE
        Dterm := 0.0;
    END_IF;
    Icandidate := Iterm + Ki * E * Cycle_s;
    U := Pterm + Icandidate + Dterm;
    IF ((U >= 0.0) AND (U <= 100.0))
        OR ((U > 100.0) AND (E < 0.0))
        OR ((U < 0.0) AND (E > 0.0)) THEN
        Iterm := Icandidate;
    END_IF;
    OUT_pct := LIMIT(0.0, Pterm + Iterm + Dterm, 100.0);
    PreviousPV := PV;
    Initialized := TRUE;
END_IF;
