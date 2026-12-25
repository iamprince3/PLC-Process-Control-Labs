const $=x=>document.getElementById(x),P=AnalogPLC;
const descriptions={
 scaling:'Simulated raw input is converted to 0–100 °C.',
 cooling:'Cooling fan uses 35 °C / below 30 °C hysteresis. Alarm 45 °C / below 40 °C.',
 tank:'START enables the pump; below 30% starts, at 80% stops, at 90% warns.',
 pressure:'A 4–20 mA transmitter equivalent maps to 0–10 bar; pressure monitoring and permissive.'
};
let program='scaling',state,trace,history,scans;
const tabs={scaling:'Task 2 • Scaling',cooling:'Task 3 • Cooling',tank:'Task 4 • Tank',pressure:'Task 5 • Pressure'};
for(const [k,label] of Object.entries(tabs)){let b=document.createElement('button');b.textContent=label;b.dataset.program=k;b.onclick=()=>select(k);$('tabs').append(b)}
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;}
const format=v=>v===null?'INVALID':typeof v==='number'?Number(v.toFixed(4)).toString():v===true?'ON':v===false?'OFF':String(v);
function select(name){program=name;state=P.initial(name);trace=[];history=[];scans=0;$('raw').value=0;$('slider').value=0;$('pulses').hidden=!['tank','pressure'].includes(name);for(const x of ['start','stop','reset'])$(x).checked=false;document.querySelectorAll('[data-program]').forEach(x=>x.classList.toggle('active',x.dataset.program===name));render()}
function render(){
 $('title').textContent=P.definitions[program].title;$('description').textContent=descriptions[program];$('scanNo').textContent='SCAN '+String(scans).padStart(3,'0');
 $('quality').textContent=scans===0?'NOT SCANNED':state.sensorFault?'SIGNAL FAULT':'SIGNAL VALID';$('quality').className=state.sensorFault?'bad':'good';
 const measurements=program==='pressure'?{pressure:['Pressure','bar'],current:['Transmitter equivalent','mA']}:program==='tank'?{level:['Water level','%']}:{temperature:['Temperature','°C']};
 $('meters').replaceChildren(...Object.keys(measurements).map(k=>{let e=el('div','','metric');e.append(el('span',measurements[k][0]),el('strong',scans===0?'—':format(state[k])+(state[k]===null?'':' '+measurements[k][1])));return e}));
 let keys=program==='scaling'?['sensorFault']:program==='cooling'?['fan','alarm','sensorFault']:program==='tank'?['run','pump','warning','sensorFault']:['run','compressor','highAlarm','lowWarning','sensorFault'];
 $('devices').replaceChildren(...keys.map(k=>{let e=el('div','','out '+(state[k]?'on ':'')+(/alarm|warning|fault/i.test(k)?'alarm':''));e.append(el('span','','led'),el('span',k+' • '+format(state[k])));return e}));
 let v=program==='pressure'?state.pressure*10:program==='tank'?state.level:state.temperature;$('fill').style.width=(state.valid&&scans&&Number.isFinite(v)?Math.max(0,Math.min(100,v)):0)+'%';$('barText').textContent=scans&&state.valid?'Scaled range: '+format(v)+'%':'Awaiting valid scan';
 $('logic').textContent=descriptions[program];
 $('rungs').replaceChildren(...P.definitions[program].networks.map((r,i)=>{const t=trace[i];let e=el('div','','rung');e.append(el('span',r.id,'id'),el('span',r.when.map(c=>c.tag+' '+({eq:'=',ge:'≥',le:'≤',lt:'<'}[c.op])+' '+format(c.val)).join(' AND '),'condition'),el('span',r.action+' '+r.target),el('span',t?(t.power?'POWERED':'OFF CONDITION'):'NOT EXECUTED',t?.power?'powered':'unpowered'));return e}));
 $('history').replaceChildren(...history.slice(-8).reverse().map(h=>{const e=document.createElement('tr');for(const x of [h.no,h.raw,[h.start,h.stop,h.reset].map(v=>v?'1':'0').join(' / '),h.outputs])e.append(el('td',x));return e}));
}
function execute(){const raw=Number($('raw').value);if(!Number.isInteger(raw))return alert('Enter an integer raw count.');const inputs={raw,start:$('start').checked,stop:$('stop').checked,reset:$('reset').checked};const x=P.scan(program,state,inputs);state=x.state;trace=x.trace;scans++;history.push({no:scans,...inputs,outputs:Object.entries(state).filter(([k])=>!['raw','start','stop','reset'].includes(k)).map(([k,v])=>k+'='+format(v)).join(' | ')});for(const x of ['start','stop','reset'])$(x).checked=false;render()}
$('raw').oninput=()=>{$('slider').value=Math.min(1000,Math.max(0,Number($('raw').value)))};
$('slider').oninput=()=>{$('raw').value=$('slider').value};$('scan').onclick=execute;$('clear').onclick=()=>select(program);
window.getSimulationEvidence=()=>({program,state,trace,scans,history});
select('scaling');
