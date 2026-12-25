import json
from pathlib import Path
def V(a, role):
    return [dict(name=n,address=f'%{a}X0.{i}' if a in 'IQ' else f'M{i:02d} (symbolic)',role=role,description=d,type='INT' if n.endswith('CV') else 'BOOL') for i,(n,d) in enumerate(role_defs[role])]
def make(id,title,objective,sequence,inputs,outputs,rungs,notes):
    global role_defs
    role_defs={'Input':inputs,'Output':outputs}
    allroles=V('I','Input')+V('Q','Output')
    internal=[]
    for data in rungs:
        name=data[3]
        for n in ([name+'Q',name+'CV'] if data[2]=='ctu' else [name] if data[2]!='ton' else [name+'Q']):
            if n not in [v['name'] for v in allroles] and n not in [p[0] for p in internal]: internal.append((n,data[0]))
    role_defs['Internal']=internal
    return dict(id=id,title=title,objective=objective,sequence=sequence,variables=allroles+V('M','Internal'),rungs=[dict(label=a,expr=b,op=c,target=d,**(e[0] if e else {})) for a,b,c,d,*e in rungs],notes=notes)
tasks=[]
tasks.append(make('T1','Set / Reset Memory','Use a Set coil to retain an output and Reset to clear it.',[
'Tap START: the Set coil energizes Run.','Release START: no reset is requested, so Run stays energized.','Press STOP or RESET: the Reset coil clears Run. After releasing STOP/RESET, a new START edge is required.'],[
('Start','Momentary start command'),('Stop','Logical stop request (TRUE = stop)'),('Reset','Return output to initial OFF')],[('Run','Latched output lamp')],[
('Start edge','Start','rise','StartPulse'),('Latch output','StartPulse & !Stop & !Reset','set','Run'),('Stop / initialize','Stop | Reset','reset','Run')],[
'Set/Reset dominance is explicit: stop and reset inhibit the Set rung and independently clear the latch.','No persistent or retentive memory across simulator reload.']))
tasks.append(make('T2','Two-Motor Interlocking','Ensure the two simulated motors cannot run simultaneously.',[
'Tap one START; the opposite motor must be idle.','Each STOP affects its own motor only.','A blocked start is not queued. If both START edges arrive in one scan, both starts are rejected.'],[
('Start1','Motor M1 start'),('Stop1','Motor M1 stop'),('Start2','Motor M2 start'),('Stop2','Motor M2 stop')],[('M1','Motor M1 command'),('M2','Motor M2 command'),('Lamp1','M1 running indication'),('Lamp2','M2 running indication')],[
('M1 start edge','Start1','rise','P1'),('M2 start edge','Start2','rise','P2'),
('Accept M1 only','P1 & !P2 & !Stop1 & !M2','set','M1'),('Accept M2 only','P2 & !P1 & !Stop2 & !M1','set','M2'),
('Stop M1','Stop1','reset','M1'),('Stop M2','Stop2','reset','M2'),
('M1 indicator','M1','coil','Lamp1'),('M2 indicator','M2','coil','Lamp2')],[
'Set rungs precede stop rungs so release of one motor and start of the other cannot be accepted in the same scan while the first motor was active.','Commands/lamps are simulated logic signals, not verified speed or contactor feedback.']))
tasks.append(make('T3','Forward / Reverse Motor Control','Use mutually exclusive direction commands and require a new command after STOP.',[
'Press FWD or REV from idle. Release the button to retain the selected direction.','While one direction is active, the opposite command is rejected.','Press STOP, then reissue the desired direction. Simultaneous FWD and REV edges from idle are rejected.'],[
('Fwd','Forward request'),('Rev','Reverse request'),('Stop','Stop request')],[('KF','Forward command'),('KR','Reverse command'),('LF','Forward lamp'),('LR','Reverse lamp')],[
('Forward edge','Fwd','rise','PF'),('Reverse edge','Rev','rise','PR'),
('Forward interlock','PF & !PR & !Stop & !KR','set','KF'),('Reverse interlock','PR & !PF & !Stop & !KF','set','KR'),
('Drop forward','Stop','reset','KF'),('Drop reverse','Stop','reset','KR'),
('Forward indicator','KF','coil','LF'),('Reverse indicator','KR','coil','LR')],[
'This is a logic simulation only. A real motor requires suitable electrical and mechanical interlocks, protection devices, and a properly designed control circuit.','No braking, zero-speed feedback, or reversal dead time is modeled.']))
tasks.append(make('T4','Automatic Conveyor Sequencing','Stop and process each sensed item for 5 s; count only completed cycles and stop after five.',[
'START enables the conveyor unless STOP/RESET or batch completion inhibits it.','An object sensor rising edge stops the conveyor and starts a 5 s TON.','After the TON finishes, one CTU increment is recorded. Conveyor clears the station before accepting a fresh sensor edge.','After five completed objects, the conveyor stops and the completion lamp stays ON until RESET. STOP aborts an in-flight item but preserves earlier completed count; RESET clears the count.'],[
('Start','Start or resume an incomplete batch'),('Stop','Abort current cycle; retain batch count'),('Reset','Reset sequence and count'),('Sensor','Object present at processing station')],[('Motor','Conveyor motor command'),('Processing','Processing indicator'),('Done','Batch-completion indicator')],[
('Start edge','Start','rise','StartPulse'),('Object edge','Sensor','rise','ObjectPulse'),
('Start latch','StartPulse & !Stop & !Reset & !CounterQ','set','AutoRun'),('Abort latch','Stop | Reset | CounterQ','reset','AutoRun'),
('Accept one object','AutoRun & !Busy & !Clear & ObjectPulse','set','Busy'),
('Process for 5 seconds','AutoRun & Busy','ton','Timer',dict(preset=5)),
('Count completed items','TimerQ','ctu','Counter',dict(preset=5,reset='Reset')),
('Clear station','TimerQ & !CounterQ','set','Clear'),('Processing finished / aborted','TimerQ | !AutoRun','reset','Busy'),
('Station clear / abort','!Sensor | !AutoRun | CounterQ','reset','Clear'),
('Stop at batch target','CounterQ','reset','AutoRun'),
('Drive motor','AutoRun & !Busy','coil','Motor'),('Processing lamp','AutoRun & Busy','coil','Processing'),('Batch done lamp','CounterQ','coil','Done')],[
'Scan interval: 100 ms of simulated time. TON uses 50 elapsed scans after activation. CTU uses the rising edge of TimerQ, counts once, and saturates at its simulated preset.','If an object sensor was already held when the conveyor was started, clear it and provide a new edge. The sensor is a virtual Boolean switch; no transport, physical feedback or jam-detection model.']))
tasks.append(make('T5','Automatic Water Pump Control','Fill a virtual tank using low/high level contacts, Auto/Manual operation and latched sensor-fault handling.',[
'Select mode and tap START to arm. In Auto, both probes dry starts filling; low wet/high dry maintains the existing demand; high wet stops filling.','In Manual, the pump runs only while JOG is held, after arming, and never with the high probe wet.','High wet with low dry is implausible and latches a fault. STOP, simulated E-STOP, RESET, fault, or a mode change disarms the controller.','Clear the bad input combination and release E-STOP, pulse RESET, then issue a fresh START.'],[
('Start','Momentary arm control'),('Stop','Disarm command'),('Reset','Acknowledge cleared fault and disarm'),('Manual','FALSE Auto; TRUE Manual'),('Jog','Manual hold-to-run request'),('LowWet','Low probe covered'),('HighWet','High probe covered'),('EStop','Simulated emergency-stop request')],[('Pump','Virtual fill pump command'),('Alarm','Sensor fault or simulated E-STOP'),('AutoLamp','Auto selected'),('ArmedLamp','Control armed')],[
('Start edge','Start','rise','StartPulse'),('Manual mode entered','Manual','rise','ManualPulse'),('Auto mode entered','!Manual','rise','AutoPulse'),
('Detect contradictory probes','HighWet & !LowWet','coil','Bad'),
('Latch probe fault','Bad','set','Fault'),('Acknowledge only when valid','Reset & !Bad & !EStop','reset','Fault'),
('Disarm conditions','Stop | Reset | EStop | Fault | ManualPulse | AutoPulse','coil','Disarm'),
('Arm logic','StartPulse & !Disarm','set','Armed'),('Disarm logic','Disarm','reset','Armed'),
('Fill when both probes dry','Armed & !Manual & !LowWet & !HighWet','set','Demand'),('Clear demand','!Armed | Manual | HighWet','reset','Demand'),
('Pump permission','Armed & !HighWet & !Fault & !EStop & ((!Manual & Demand) | (Manual & Jog))','coil','Pump'),
('Alarm indicator','Fault | EStop','coil','Alarm'),('Auto selection indicator','!Manual','coil','AutoLamp'),('Armed indicator','Armed','coil','ArmedLamp')],[
'Wet-probe convention: (low, high) = (0,0) below low; (1,0) between; (1,1) at/above high; (0,1) invalid. No analog tank model, dry-run flow or real E-STOP wiring is implied.','For an actual installation, design independent safety functions and suitable protection following applicable engineering requirements. This project controls no hardware.']))
out=Path(__file__).with_name('program.json')
out.write_text(json.dumps({'format':'Portable LD Networks v1','scan_ms':100,'tasks':tasks},indent=2)+'\n')
