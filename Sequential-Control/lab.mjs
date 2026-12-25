import {PLC} from './ladder.mjs';
const program=await fetch('./program.json').then(r=>{if (!r.ok) throw Error('Program unavailable'); return r.json();});
const get=id=>document.getElementById(id);
const labels=['Set / Reset','Motor interlock','Forward / Reverse','Conveyor batch','Water pump'];
const disp=v=>v?'ON':'OFF';
const ops={rise:'R_TRIG',ton:'TON',ctu:'CTU',coil:'( )',set:'(S)',reset:'(R)'};
let current, plc, timer, history=[];
function state(){
 const states=current.variables.filter(v=>v.role==='Output').map(v=>v.name+' '+disp(plc.s[v.name]));
 if (current.id==='T4') states.push('Count '+plc.s.CounterCV);
 return states.join(' · ');
}
function record(msg){history.unshift('t='+String((plc.ms/1000).toFixed(1)).padStart(4)+' s  '+msg+' → '+state());history=history.slice(0,7);}
function paint(){
 const s=plc.s;
 for(const v of current.variables.filter(v=>v.role==='Input')){
  const btn=get('in-'+v.name);btn.setAttribute('aria-pressed',s[v.name]);btn.querySelector('em').textContent=disp(s[v.name]);
 }
 get('outputs').innerHTML=current.variables.filter(v=>v.role==='Output').map(v=>'<div class="io out"><b>'+v.name+'</b><small>'+v.address+'</small><span id="out-'+v.name+'" class="'+(s[v.name]?'on':'off')+'">'+disp(s[v.name])+'</span></div>').join('');
 get('ladder').innerHTML=current.rungs.map((r,i)=>{
  const m=plc.live[i];
  return '<div class="rung '+(m.energized?'active':'')+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span><div><strong>'+r.label+'</strong><code>'+r.expr.replaceAll('&','&amp;')+(r.reset?' · RESET: '+r.reset:'')+'</code></div><span class="coil '+(m.out?'on':'off')+'">'+ops[r.op]+' '+r.target+(r.preset?' / '+r.preset:'')+' · '+disp(m.out)+'</span></div>';
 }).join('');
 get('instruments').innerHTML=plc.live.filter(l=>l.detail).map(l=>'<span class="detail">'+l.detail+'</span>').join('');
 get('time').textContent='Simulated time '+(plc.ms/1000).toFixed(1)+' s · '+plc.tick+' scan(s) executed';
 get('history').replaceChildren(...history.map(label=>{const li=document.createElement('li');li.textContent=label;return li;}));
}
function endClock(){if(timer)clearInterval(timer);timer=undefined;get('auto').textContent='Run clock';}
function load(t){
 endClock();current=t;plc=new PLC(t,program.scan_ms);history=[];record('Initial scan');
 get('hero').replaceChildren(...[['h1',t.id+' / '+t.title],['p',t.objective]].map(([tag,value])=>{const el=document.createElement(tag);el.textContent=value;return el;}));
 for(const b of get('tasks').children)b.setAttribute('aria-pressed',String(b.id===t.id));
 get('inputs').replaceChildren(...t.variables.filter(v=>v.role==='Input').map(v=>{
  const b=document.createElement('button');b.id='in-'+v.name;b.className='io';b.innerHTML='<b>'+v.name+'</b><small>'+v.address+'</small><em></em>';b.title=v.description;
  b.onclick=()=>{const n=!plc.s[v.name];plc.scan({[v.name]:n});record(v.name+' '+disp(n));paint();};return b;
 }));
 paint();
}
program.tasks.forEach((t,i)=>{const b=document.createElement('button');b.id=t.id;b.textContent=t.id+' · '+labels[i];b.onclick=()=>load(t);get('tasks').append(b);});
for(const [id,n] of [['scan',1],['sec',10],['five',50]]) get(id).onclick=()=>{plc.ticks(n);record('+'+(n*program.scan_ms/1000)+' s');paint();};
get('new').onclick=()=>load(current);
get('auto').onclick=()=>{if(timer){endClock();return;}get('auto').textContent='Pause clock';timer=setInterval(()=>{const before=state();plc.scan();if(state()!==before)record('Clock scan');paint();},program.scan_ms);};
load(program.tasks[0]);
