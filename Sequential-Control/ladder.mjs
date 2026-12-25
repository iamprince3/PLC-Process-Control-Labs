// Portable Ladder Diagram scan engine. Software simulation only.
export function compile(expr) {
  const tokens = expr.match(/[A-Za-z][A-Za-z0-9]*|[!&|()]/g) || [];
  if (tokens.join('') !== expr.replace(/\s/g,'')) throw Error('Invalid condition: '+expr);
  let i=0;
  const p = () => {
    const t=tokens[i++];
    if (t==='!') {const a=p();return s=>!a(s);}
    if(t==='('){const a=o();if(tokens[i++]!==')') throw Error('Missing closing bracket');return a;}
    if(!t||!(/^[A-Za-z]/).test(t)) throw Error('Expected a contact');
    return s=>Boolean(s[t]);
  };
  const a=()=>{let f=p();while(tokens[i]==='&'){i++;const l=f,r=p();f=s=>l(s)&&r(s);}return f;};
  const o=()=>{let f=a();while(tokens[i]==='|'){i++;const l=f,r=a();f=s=>l(s)||r(s);}return f;};
  const f=o();if(i!==tokens.length) throw Error('Unconsumed condition');return f;
}
export class PLC {
  constructor(task,scanMS=100){
    this.task=task; this.tick=0;this.scanMS=scanMS;
    this.s=Object.fromEntries(task.variables.map(v=>[v.name,v.type==='INT'?0:false]));
    this.inputs=new Set(task.variables.filter(v=>v.role==='Input').map(v=>v.name));
    this.rungs=task.rungs.map(r=>({...r,cond:compile(r.expr),resetCond:r.reset?compile(r.reset):null,m:{}}));
    this.live=[];this.scan();
  }
  scan(updates={}) {
    for(const [k,v] of Object.entries(updates)){if(!this.inputs.has(k)||typeof v!=='boolean')throw Error('Invalid input: '+k);this.s[k]=v;}
    const s=this.s;this.live=[];
    for(const {op,target,cond,resetCond,preset,m} of this.rungs){
      const cn=cond(s);let out,detail='';
      switch(op){
        case 'coil':s[target]=cn;out=s[target];break;
        case 'set':if(cn)s[target]=true;out=s[target];break;
        case 'reset':if(cn)s[target]=false;out=s[target];break;
        case 'rise':s[target]=cn&&!m.prev;m.prev=cn;out=s[target];break;
        case 'ton':
          m.elapsed=!cn?0:!m.prev?0:Math.min((m.elapsed||0)+this.scanMS,preset*1000);
          s[target+'Q']=cn&&m.elapsed>=preset*1000;m.prev=cn;
          out=s[target+'Q'];detail=(m.elapsed/1000).toFixed(1)+' / '+preset+' s';break;
        case 'ctu':
          m.cv=resetCond(s)?0:cn&&!m.prev?Math.min((m.cv||0)+1,preset):m.cv||0;
          m.prev=cn;s[target+'CV']=m.cv;s[target+'Q']=m.cv>=preset;
          out=s[target+'Q'];detail=m.cv+' / '+preset+' items';break;
        default:throw Error('Unsupported rung '+op);
      }
      this.live.push({energized:cn,out,detail});
    }
    this.tick++;return {...s};
  }
  ticks(n){let s;for(let j=0;j<n;j++)s=this.scan();return s??{...this.s};}
  pulse(k){this.scan({[k]:true});return this.scan({[k]:false});}
  get ms(){return (this.tick-1)*this.scanMS;}
}
