/* Analog process control, deterministic ladder-equivalent PLC scan engine.
 * Executable networks below are the same networks drawn in the report.
 * Software-only educational simulator. No real hardware addresses are written. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AnalogPLC=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const C=(tag,op,val)=>({tag,op,val}), B=(tag)=>C(tag,'eq',true), N=(tag)=>C(tag,'eq',false);
const rung=(id,label,when,action,target,value)=>({id,label,when,action,target,value});
const definitions={
 scaling:{
 title:'Analog temperature scaling', initial:{temperature:0, valid:false, sensorFault:false}, inputs:{raw:0},
 networks:[
 rung('N1','Validate analog count',[C('raw','ge',0),C('raw','le',1000)],'COIL','valid'),
 rung('N2','Scale temperature',[B('valid')],'SCALE','temperature',{tag:'raw',inMin:0,inMax:1000,outMin:0,outMax:100}),
 rung('N3','Sensor fault',[N('valid')],'COIL','sensorFault'),
 ]},
 cooling:{
 title:'Temperature control with hysteresis', initial:{temperature:0, valid:false, sensorFault:false, fan:false, alarm:false}, inputs:{raw:0},
 networks:[
 rung('N1','Validate analog count',[C('raw','ge',0),C('raw','le',1000)],'COIL','valid'),
 rung('N2','Scale temperature',[B('valid')],'SCALE','temperature',{tag:'raw',inMin:0,inMax:1000,outMin:0,outMax:100}),
 rung('N3','Sensor fault',[N('valid')],'COIL','sensorFault'),
 rung('N4','Fan high threshold',[B('valid'),C('temperature','ge',35)],'SET','fan'),
 rung('N5','Fan low threshold',[B('valid'),C('temperature','lt',30)],'RESET','fan'),
 rung('N6','Fan inhibit on fault',[B('sensorFault')],'RESET','fan'),
 rung('N7','High-temperature alarm',[B('valid'),C('temperature','ge',45)],'SET','alarm'),
 rung('N8','Safe alarm reset',[B('valid'),C('temperature','lt',40)],'RESET','alarm'),
 ]},
 tank:{
 title:'Automatic water tank level control', initial:{level:0,valid:false,sensorFault:false,run:false,pump:false,warning:false}, inputs:{raw:0,start:false,stop:false,reset:false},
 networks:[
 rung('N1','Validate analog count',[C('raw','ge',0),C('raw','le',1000)],'COIL','valid'),
 rung('N2','Scale level',[B('valid')],'SCALE','level',{tag:'raw',inMin:0,inMax:1000,outMin:0,outMax:100}),
 rung('N3','Sensor fault',[N('valid')],'COIL','sensorFault'),
 rung('N4','START permissive',[B('start'),N('stop'),N('reset'),B('valid')],'SET','run'),
 rung('N5','STOP priority',[B('stop')],'RESET','run'),
 rung('N6','RESET priority',[B('reset')],'RESET','run'),
 rung('N7','Sensor-fault priority',[B('sensorFault')],'RESET','run'),
 rung('N8','Low level requests pump',[B('run'),B('valid'),C('level','lt',30)],'SET','pump'),
 rung('N9','High level stops pump',[B('valid'),C('level','ge',80)],'RESET','pump'),
 rung('N10','Run permissive loss',[N('run')],'RESET','pump'),
 rung('N11','High-level warning',[B('valid'),C('level','ge',90)],'COIL','warning'),
 ]},
 pressure:{
 title:'Pressure monitoring and alarm mini-project', initial:{pressure:0,current:4,valid:false,sensorFault:false,run:false,highAlarm:false,lowWarning:false,compressor:false}, inputs:{raw:0,start:false,stop:false,reset:false},
 networks:[
 rung('N1','Validate transmitter count',[C('raw','ge',0),C('raw','le',1000)],'COIL','valid'),
 rung('N2','Convert count to current',[B('valid')],'SCALE','current',{tag:'raw',inMin:0,inMax:1000,outMin:4,outMax:20}),
 rung('N3','Convert to pressure',[B('valid')],'SCALE','pressure',{tag:'current',inMin:4,inMax:20,outMin:0,outMax:10}),
 rung('N4','Transmitter fault',[N('valid')],'COIL','sensorFault'),
 rung('N5','High-pressure alarm',[B('valid'),C('pressure','ge',8)],'SET','highAlarm'),
 rung('N6','Safe high alarm reset',[B('valid'),C('pressure','lt',7)],'RESET','highAlarm'),
 rung('N7','Low pressure warning',[B('valid'),C('pressure','lt',2)],'SET','lowWarning'),
 rung('N8','Low warning reset',[B('valid'),C('pressure','ge',2.5)],'RESET','lowWarning'),
 rung('N9','Clear low warning on fault',[B('sensorFault')],'RESET','lowWarning'),
 rung('N10','START permissive',[B('start'),N('stop'),N('reset'),B('valid'),N('highAlarm')],'SET','run'),
 rung('N11','STOP priority',[B('stop')],'RESET','run'),
 rung('N12','RESET priority',[B('reset')],'RESET','run'),
 rung('N13','Pressure trip latches stop',[B('highAlarm')],'RESET','run'),
 rung('N14','Sensor fault latches stop',[B('sensorFault')],'RESET','run'),
 rung('N15','Compressor permissive',[B('run'),B('valid'),N('highAlarm')],'COIL','compressor'),
 ]}};
function compare(c,s){const v=s[c.tag];switch(c.op){case 'eq':return v===c.val;case 'lt':return typeof v==='number'&&v<c.val;case 'ge':return typeof v==='number'&&v>=c.val;case 'le':return typeof v==='number'&&v<=c.val;default:throw Error('Undefined comparator');}}
function scan(name,state,inputs){const def=definitions[name];if(!def)throw Error('Unrecognized program');
 const s={...def.initial,...state,...def.inputs,...inputs}; if(!Number.isInteger(s.raw))throw Error('Input raw must be an integer');
 const trace=[];
 for(const n of def.networks){const power=n.when.every(c=>compare(c,s));switch(n.action){
 case 'COIL':s[n.target]=power;break;
 case 'SET':if(power)s[n.target]=true;break;
 case 'RESET':if(power)s[n.target]=false;break;
 case 'SCALE':if(power){const p=n.value;s[n.target]=Number(((s[p.tag]-p.inMin)/(p.inMax-p.inMin)*(p.outMax-p.outMin)+p.outMin).toFixed(10));}else{s[n.target]=null;}break;
 default:throw Error('Undefined action');
 }trace.push({id:n.id,power,target:n.target,value:s[n.target]});}
 return {state:s,trace};
}
const initial=name=>({...definitions[name].initial});
return {definitions,scan,initial};
});
