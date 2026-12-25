const fs=require('fs'),{PLC,RUNG}=require('./ladder.js');
const p=new PLC();p.scan();const states={idle:p.snapshot()};
const pulse=k=>{p.scan({[k]:true});p.scan({[k]:false})};pulse('Start');
p.scan({Metal:true,Object:true});for(let i=0;i<4;i++)p.scan();
states.metal=p.snapshot();p.scan({Object:false});for(let i=0;i<20;i++)p.scan();
for(let m of [false,true,false,true]){p.scan({Object:true,Metal:m});p.scan({Object:false});for(let i=0;i<20;i++)p.scan()}
states.lot=p.snapshot();pulse('Reset');pulse('Start');p.scan({Jam:true});states.jam=p.snapshot();p.scan({Jam:false});pulse('Reset');p.scan({Auto:false});pulse('Start');p.scan({Jog:true});states.manual=p.snapshot();fs.writeFileSync('evidence/captured-state.json',JSON.stringify({states,rungs:RUNG},null,2));
