import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PLC} from './ladder.mjs';
const program=JSON.parse(fs.readFileSync(new URL('./program.json',import.meta.url),'utf8'));
const T=program.tasks;
const results=[];
function run(task,id,scenario,expected,fn){
 const p=new PLC(T[+task[1]-1],program.scan_ms);
 let actual;let pass;
 try {actual=fn(p);pass=true;} catch(e) {actual=e.message;pass=false;}
 results.push({task,id,scenario,expected,actual,pass});
}
function check(s,exp){const a=Object.fromEntries(Object.keys(exp).map(k=>[k,s[k]]));assert.deepEqual(a,exp);return Object.entries(a).map(([k,v])=>k+'='+((v===true)?'ON':v===false?'OFF':v)).join(', ');}
run('T1','SR-01','START then release','Run remains ON',p=>check(p.pulse('Start'),{Run:true}));
run('T1','SR-02','STOP after a latched start','Run turns OFF',p=>{p.pulse('Start');return check(p.pulse('Stop'),{Run:false});});
run('T1','SR-03','RESET after a latched start','Run turns OFF',p=>{p.pulse('Start');return check(p.pulse('Reset'),{Run:false});});
run('T1','SR-04','START and STOP same scan, then release only STOP','Run stays OFF; no auto-restart',p=>{check(p.scan({Start:true,Stop:true}),{Run:false});return check(p.scan({Stop:false}),{Run:false});});
run('T1','SR-05','START and RESET same scan; next fresh START','Reset dominates; fresh start works',p=>{check(p.scan({Start:true,Reset:true}),{Run:false});p.scan({Start:false,Reset:false});return 'First scan OFF; '+check(p.pulse('Start'),{Run:true});});
run('T2','MI-01','Start M1 from idle','M1/Lamp1 ON, M2/Lamp2 OFF',p=>check(p.pulse('Start1'),{M1:true,M2:false,Lamp1:true,Lamp2:false}));
run('T2','MI-02','Request M2 while M1 runs','M2 remains OFF',p=>{p.pulse('Start1');return check(p.pulse('Start2'),{M1:true,M2:false});});
run('T2','MI-03','Stop M1, start M2, then request M1','M2 only; M1 blocked',p=>{p.pulse('Start1');check(p.pulse('Stop1'),{M1:false,M2:false});p.pulse('Start2');return check(p.pulse('Start1'),{M1:false,M2:true,Lamp1:false,Lamp2:true});});
run('T2','MI-04','Simultaneous starts from idle','Reject both',p=>check(p.scan({Start1:true,Start2:true}),{M1:false,M2:false}));
run('T2','MI-05','Stop M1 and request M2 in the same scan','Both OFF; M2 must be requested anew',p=>{p.pulse('Start1');check(p.scan({Stop1:true,Start2:true}),{M1:false,M2:false});return check(p.scan({Stop1:false}),{M1:false,M2:false});});
run('T2','MI-06','Independent M2 stop','M2 and its lamp turn OFF',p=>{p.pulse('Start2');return check(p.pulse('Stop2'),{M2:false,Lamp2:false});});
run('T3','FR-01','Forward then release command','Forward command and lamp ON',p=>check(p.pulse('Fwd'),{KF:true,KR:false,LF:true,LR:false}));
run('T3','FR-02','Reverse request while forward runs','Reverse rejected',p=>{p.pulse('Fwd');return check(p.pulse('Rev'),{KF:true,KR:false});});
run('T3','FR-03','STOP then issue a fresh reverse request','Forward OFF; reverse and reverse lamp ON',p=>{p.pulse('Fwd');check(p.pulse('Stop'),{KF:false,KR:false});return check(p.pulse('Rev'),{KF:false,KR:true,LF:false,LR:true});});
run('T3','FR-04','Request both directions from idle','Commands and lamps OFF',p=>check(p.scan({Fwd:true,Rev:true}),{KF:false,KR:false,LF:false,LR:false}));
run('T3','FR-05','Ask for reverse with STOP held','Both OFF; no start on STOP release',p=>{check(p.scan({Rev:true,Stop:true}),{KF:false,KR:false});return check(p.scan({Stop:false}),{KF:false,KR:false});});
function item(p){p.scan({Sensor:true});p.ticks(50);return p.scan({Sensor:false});}
run('T4','SQ-01','START, then object sensed','Motor ON initially; stops for processing after sensor',p=>{check(p.pulse('Start'),{Motor:true});return 'START Motor=ON; '+check(p.scan({Sensor:true}),{Motor:false,Processing:true,CounterCV:0});});
run('T4','SQ-02','Observe 4.9 s and 5.0 s after detection','No count at 4.9 s; count 1 and motor restarts at 5.0 s',p=>{p.pulse('Start');p.scan({Sensor:true});check(p.ticks(49),{CounterCV:0,Processing:true,Motor:false});return '4.9 s: CV=0; 5.0 s: '+check(p.ticks(1),{CounterCV:1,Motor:true,Processing:false});});
run('T4','SQ-03','Sensor remains high after an item finishes','No double count',p=>{p.pulse('Start');p.scan({Sensor:true});return check(p.ticks(120),{CounterCV:1,Motor:true,Done:false});});
run('T4','SQ-04','Execute five distinct sensor cycles','CV=5, motor OFF, completion lamp ON',p=>{p.pulse('Start');for(let i=1;i<=5;i++)check(item(p),{CounterCV:i,Done:i===5,Motor:i<5});return check(p.s,{CounterCV:5,Done:true,Motor:false});});
run('T4','SQ-05','Abort item 2 midway with STOP','CV=1 remains, incomplete item not counted',p=>{p.pulse('Start');item(p);p.scan({Sensor:true});p.ticks(20);p.pulse('Stop');return check(p.ticks(50),{CounterCV:1,Done:false,Motor:false,Processing:false});});
run('T4','SQ-06','RESET after batch completion','CV=0; completion and motor OFF',p=>{p.pulse('Start');for(let i=0;i<5;i++)item(p);return check(p.pulse('Reset'),{CounterCV:0,Done:false,Motor:false});});
run('T4','SQ-07','Sensor held while the conveyor starts','No object until fresh edge',p=>{p.scan({Sensor:true});p.pulse('Start');check(p.ticks(60),{CounterCV:0,Motor:true});p.scan({Sensor:false});return check(p.scan({Sensor:true}),{CounterCV:0,Processing:true});});
run('T5','WP-01','Arm in Auto with both probes dry','Pump runs automatically',p=>check(p.pulse('Start'),{Pump:true,Alarm:false,ArmedLamp:true}));
run('T5','WP-02','Low probe wets while filling, then high probe wets','Pump stays ON between thresholds and stops at high',p=>{p.pulse('Start');check(p.scan({LowWet:true}),{Pump:true});return 'Between: Pump=ON; high: '+check(p.scan({HighWet:true}),{Pump:false,Alarm:false});});
run('T5','WP-03','After high cutoff, lower level below low threshold','No restart at mid-level; resumes when both dry',p=>{p.pulse('Start');p.scan({LowWet:true,HighWet:true});check(p.scan({HighWet:false}),{Pump:false});return 'Mid-level OFF; dry: '+check(p.scan({LowWet:false}),{Pump:true});});
run('T5','WP-04','Mode change, re-arm, manual JOG, then release','Disarms on mode change; JOG holds the pump only while pressed',p=>{p.pulse('Start');check(p.scan({Manual:true}),{Pump:false,ArmedLamp:false});p.pulse('Start');check(p.scan({Jog:true}),{Pump:true});return 'JOG held ON; released: '+check(p.scan({Jog:false}),{Pump:false,ArmedLamp:true});});
run('T5','WP-05','Manual JOG with both probes wet','High-level inhibit remains active',p=>{p.scan({Manual:true,LowWet:true,HighWet:true});p.pulse('Start');return check(p.scan({Jog:true}),{Pump:false,Alarm:false,ArmedLamp:true});});
run('T5','WP-06','Inject high wet / low dry; RESET while invalid','Fault remains latched, pump OFF',p=>{p.pulse('Start');check(p.scan({HighWet:true}),{Pump:false,Alarm:true});return check(p.pulse('Reset'),{Pump:false,Alarm:true,ArmedLamp:false});});
run('T5','WP-07','Clear probes, RESET, then fresh START','No auto-restart after fault; manual re-arm required',p=>{p.pulse('Start');p.scan({HighWet:true});p.scan({HighWet:false});check(p.pulse('Reset'),{Pump:false,Alarm:false,ArmedLamp:false});return 'After reset OFF; '+check(p.pulse('Start'),{Pump:true,Alarm:false,ArmedLamp:true});});
run('T5','WP-08','Simulated E-STOP while filling; release then STOP after rearm','Both stop requests disarm; no restart on release',p=>{p.pulse('Start');check(p.pulse('EStop'),{Pump:false,Alarm:false,ArmedLamp:false});p.pulse('Start');return check(p.pulse('Stop'),{Pump:false,ArmedLamp:false});});
for(const task of ['T2','T3']){
 const id=task==='T2'?'MI-07':'FR-06';
 run(task,id,'All two-scan digital input combinations','Opposed commands never simultaneously true',p=>{
  const keys=[...p.inputs],limit=2**keys.length, pair=task==='T2'?['M1','M2']:['KF','KR'];
  const v=i=>Object.fromEntries(keys.map((k,b)=>[k,Boolean(i&(1<<b))]));
  for(let i=0;i<limit;i++)for(let j=0;j<limit;j++){
   const n=new PLC(p.task,p.scanMS);
   for(const x of [i,j]){const s=n.scan(v(x));assert.ok(!(s[pair[0]]&&s[pair[1]]),'Mutual exclusion violated');}
  }
  return limit**2+' two-scan input pairs checked; zero conflicts';
 });
}
results.sort((a,b)=>a.task.localeCompare(b.task)||a.id.localeCompare(b.id));
const summary={passed:results.filter(t=>t.pass).length,total:results.length};
const out={engine:'Portable LD scan simulator (JavaScript / Chromium; same engine also tested in Node.js)',scan_ms:program.scan_ms,tests:results,summary};
for(const r of results)console.log((r.pass?'PASS':'FAIL')+' '+r.id+' '+r.actual);
console.log(summary.passed+'/'+summary.total+' assertions scenarios passed');
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(out,null,2)+'\n');
if(summary.passed!==summary.total)process.exitCode=1;
