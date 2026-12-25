"use strict";
/* IEC-style educational ladder evaluator. This is NOT a native CODESYS runtime.
 * Each scan samples digital inputs, processes ordered rungs, and returns outputs.
 * Series contacts are AND; parallel branches OR; ! means negated contact.
 * Timer is nonretentive TON; CTU increments once per rising CU, saturates at PV.
 */
const rung=(id,title,branches,action)=>({id,title,branches,action});
const coil=(target)=>({type:"COIL",target});
const set=(target)=>({type:"SET",target});
const reset=(target)=>({type:"RESET",target});
const ton=(target,pt)=>({type:"TON",target,pt});
const ctu=(target,pv,resetBit)=>({type:"CTU",target,pv,resetBit});
const RUNG=[
 rung("N01","Live fault conditions",[["EStop"],["Jam"],["Trip"],["BinFull"]],coil("FaultNow")),
 rung("N02","Latch fault",[["FaultNow"]],set("Fault")),
 rung("N03","Safe reset permissive",[["Reset","!FaultNow"]],coil("ResetOK")),
 rung("N04","Clear latched fault",[["ResetOK"]],reset("Fault")),
 rung("N05","Mode transition interlock",[["Auto","!LastAuto"],["!Auto","LastAuto"]],coil("ModeChange")),
 rung("N06","Rising START pulse",[["Start","!LastStart"]],coil("StartEdge")),
 rung("N07","Rising object sensor",[["Object","!LastObject"]],coil("ObjectEdge")),
 rung("N08","Set run latch",[["StartEdge","!Stop","!Fault","!FaultNow","!Reset","!ModeChange","!LotDone"]],set("Run")),
 rung("N09","Reset run with priority",[["Stop"],["Fault"],["FaultNow"],["Reset"],["ModeChange"],["LotDone"]],reset("Run")),
 rung("N10","Capture new object",[["Run","Auto","ObjectEdge","!Busy","!LotDone"]],coil("Accept")),
 rung("N11","Set sorting busy",[["Accept"]],set("Busy")),
 rung("N12","Remember metal classification",[["Accept","Metal"]],set("MetalLatched")),
 rung("N13","Remember nonmetal classification",[["Accept","!Metal"]],reset("MetalLatched")),
 rung("N14","Abort sorting when run drops",[["!Run"],["!Auto"]],reset("Busy")),
 rung("N15","Dwell / sorting TON, 2 s",[["Run","Auto","Busy"]],ton("SortT",2000)),
 rung("N16","Completed sort pulse",[["SortT.Q","Busy","Run","Auto"]],coil("DonePulse")),
 rung("N17","Total lot CTU, preset 5",[["DonePulse"]],ctu("Total",5,"ResetOK")),
 rung("N18","Metal CTU",[["DonePulse","MetalLatched"]],ctu("MetalC",65535,"ResetOK")),
 rung("N19","Nonmetal CTU",[["DonePulse","!MetalLatched"]],ctu("NonmetalC",65535,"ResetOK")),
 rung("N20","Lot complete state",[["Total.Q"]],coil("LotDone")),
 rung("N21","Finish current sorting cycle",[["DonePulse"],["ResetOK"]],reset("Busy")),
 rung("N22","Stop at lot target",[["LotDone"]],reset("Run")),
 rung("N23","Feed conveyor (auto or manual jog)",[["Run","Auto","!Busy","!FaultNow","!Fault","!LotDone"],["Run","!Auto","Jog","!Busy","!FaultNow","!Fault","!LotDone"]],coil("M1")),
 rung("N24","Sorting conveyor motor interlock",[["Run","Auto","Busy","!M1","!FaultNow","!Fault","!LotDone"]],coil("M2")),
 rung("N25","Metal-bin diverter",[["M2","MetalLatched"]],coil("Diverter")),
 rung("N26","Alarm indication",[["Fault"],["LotDone"]],coil("Alarm")),
 rung("N27","Green run indication",[["Run","!Fault"]],coil("RunLamp")),
 rung("N28","Store START scan image",[["Start"]],coil("LastStart")),
 rung("N29","Store object sensor scan image",[["Object"]],coil("LastObject")),
 rung("N30","Store mode scan image",[["Auto"]],coil("LastAuto"))
];
const INPUTS={Start:false,Stop:false,Reset:false,EStop:false,Auto:true,Jog:false,Object:false,Metal:false,Jam:false,Trip:false,BinFull:false};
class PLC{
 constructor(){this.v={...INPUTS,LastAuto:true};this.time=0;this.scanNumber=0;this.trace=[];this.memory={};}
 get(k){if(k.startsWith("!"))return !this.get(k.slice(1));return Boolean(this.v[k]);}
 scan(input={},dt=100){if(!Number.isInteger(dt)||dt<1||dt>1000)throw Error("Scan duration must be 1..1000 ms");for(const[k,value]of Object.entries(input)){if(!(k in INPUTS)||typeof value!=="boolean")throw Error("Invalid digital input: "+k);this.v[k]=value;}
 this.time+=dt;this.scanNumber++;
 this.trace=[];
 for(const r of RUNG){const branchValues=r.branches.map(b=>b.every(x=>this.get(x)));const power=branchValues.some(Boolean);const a=r.action,k=a.target;
 if(a.type==="COIL")this.v[k]=power;
 else if(a.type==="SET"&&power)this.v[k]=true;
 else if(a.type==="RESET"&&power)this.v[k]=false;
 else if(a.type==="TON"){let t=this.memory[k]||{et:0};t.et=power?Math.min(a.pt,t.et+dt):0;this.memory[k]=t;this.v[k+".ET"]=t.et;this.v[k+".Q"]=power&&t.et>=a.pt;}
 else if(a.type==="CTU"){let c=this.memory[k]||{cv:0,prev:false};if(this.get(a.resetBit))c.cv=0;else if(power&&!c.prev)c.cv=Math.min(a.pv,c.cv+1);c.prev=power;this.memory[k]=c;this.v[k+".CV"]=c.cv;this.v[k+".Q"]=c.cv>=a.pv;}
 this.trace.push({id:r.id,power,branches:branchValues,value:this.v[k]??this.v[k+".Q"]??false});
 }return this.snapshot();
 }
 snapshot(){let s={...this.v,time:this.time,scanNumber:this.scanNumber,trace:this.trace.map(x=>({...x}))};for(const k of ["Run","Fault","FaultNow","Busy","M1","M2","Diverter","Alarm","LotDone","RunLamp","MetalLatched"])s[k]=Boolean(s[k]);for(const k of ["Total.CV","MetalC.CV","NonmetalC.CV","SortT.ET"])s[k]=s[k]||0;return s;}
}
if(typeof module!=="undefined")module.exports={PLC,RUNG,INPUTS};else Object.assign(window,{PLC,RUNG,INPUTS});
