// Power Scaling Engine + Ability Execution + Physics. Attack potency never enters the area calculation.
import {world} from './worlds.js';
export const KIND={exact:'Stated in the work',stated:'From the source text',drawn:'Drawn size, not canon',wiki:'Community rating',feat:'Shown in the work',official:'Official',read:'Our reading',ai:'Found by Claude',custom:'Your change'};
const U={m:1,km:1e3};
export const meters=(v,u)=>v*(U[u]||1);
export function fmt(m){if(m==null)return'Unknown';const LY=9.461e15,n=(v,u)=>(v>=1e6?(v/1e6).toPrecision(3).replace(/\.0+$/,'')+' million':v>=100?Math.round(v).toLocaleString('en-US'):+v.toPrecision(2))+' '+u;return m<1?n(m*100,'cm'):m<1000?n(m,'m'):m<1e12?n(m/1e3,'km'):n(m/LY,'light years')}
export function fmtA(a){return a<1e4?Math.round(a).toLocaleString('en-US')+' m²':a<1e6?+(a/1e4).toPrecision(3)+' ha':a<1e12?(+(a/1e6).toPrecision(3)).toLocaleString('en-US')+' km²':a<1e18?+(a/1e12).toPrecision(3)+' million km²':'astronomical'}
export const counted=a=>['universes','layers','layer','bodies','universe'].includes(a.r?.[2]);
// Size actually used: t = position 0..1 inside the documented range (log scale), custom overrides
export function size(a,st){const g=(r,t)=>r[0]===r[1]?r[0]:Math.exp(Math.log(r[0])+(Math.log(r[1])-Math.log(r[0]))*t);if(!a.r)return{r:null};if(counted(a)){const n=Math.round(a.r[0]+(a.r[1]-a.r[0])*st.t);return{n:st.custom?Math.max(1,Math.round(n*st.rx)):n}}const r=meters(g(a.r,st.t),a.r[2]),L=a.len?g(a.len,st.t):null;return{r:st.custom?r*st.rx:r,len:L&&(st.custom?L*st.rx:L)}}
export function area(a,s){return s.r==null?null:a.shape==='line'?s.len*s.r*2:Math.PI*s.r*s.r}
export function fit(a,s,k){const w=world(k);if(a.shape==='all')return{ok:1,t:'Reaches the whole map.'};if(a.shape==='layers')return w.k===27?{ok:1,t:'Shown on story layers.'}:{ok:0,t:'This ability works on stories, not on places. Use the Narrative world.'};
  if(a.shape==='group')return w.u?{ok:1,t:`Works on whole groups: ${s.n} here.`}:k===9?{ok:1,t:'Shown on a single universe: everything near the point.'}:{ok:0,t:'This ability is documented for universes. Use the Multiverse world.'};
  if(w.u){if(k===23)return{ok:1,t:'Breaks the chosen body only if the radius covers it.'};return a.fx==='alter'?{ok:1,t:'Shown as a change of natural law.'}:{ok:0,t:'This world has no meters, so a physical size cannot be placed in it.'}}
  const ru=(a.shape==='line'?s.len/2:s.r)/w.m;if(ru<.35)return{ok:1,tiny:1,t:'Far too small to see at this scale. Only a point mark appears and the map stays whole.'};if(s.r/w.m>40)return{ok:1,big:1,t:'Larger than this map: everything in view is inside the area.'};return{ok:1,t:`Covers about ${Math.max(1,Math.min(100,Math.round((a.shape==='line'?s.len*s.r*2/w.m/w.m:Math.PI*(s.r/w.m)**2)/1300*100)))}% of this map.`}}
export function target(K,a,st,p,k){const w=world(k),s=size(a,st),V=K.THREE.Vector3,up=k===7?p.clone().normalize():new V(0,1,0),b1=Math.abs(up.y)>.95?new V(1,0,0):new V(0,1,0).cross(up).normalize();b1.addScaledVector(up,-b1.dot(up)).normalize();const b2=new V().crossVectors(b1,up),an=st.ang*Math.PI/180,dir=b1.clone().multiplyScalar(Math.cos(an)).addScaledVector(b2,Math.sin(an));
  const ru=s.r!=null&&w.m?s.r/w.m:3,len=s.len&&w.m?s.len/w.m:0,at=(d,h=0)=>{const q=p.clone().addScaledVector(dir,d);return k===7?q.setLength(p.length()+h):q.addScaledVector(up,h)};
  const G=K.AB?.groups;let g=[];if(G&&(a.shape==='group'||a.shape==='layers'||k===23||w.u)){const near=G.map(x=>[a.shape==='layers'||k===27?Math.abs(x.c.y-p.y):x.c.distanceTo(p)-(x.R||0),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);g=near.slice(0,s.n||1)}
  return{p,up,dir,b1,b2,ru,len,at,s,w,k,groups:g,vis:K.clamp(ru,.5,24)}}
// parts inside the area -> [[order 0..1, part]]
export function select(K,a,T){const L=[],{p,ru,len,dir,k}=T,ids=new Set(T.groups.map(g=>g.id));
  for(const q of K.P){if(q.st)continue;let d;
    if(a.shape==='all'){const life=K.AB?1:q.sh==='leaf'||q.sh==='pine';if(!life||Math.random()<.5)continue;d=Math.random()}
    else if(a.shape==='group'&&k===9){d=q.h.distanceTo(p)/11;if(d>1)continue}
    else if(a.shape==='group'||a.shape==='layers'){if(!ids.has(q.gr))continue;d=a.shape==='layers'?Math.min(1,q.h.distanceTo(p)/16):Math.min(1,(q.h.clone().sub(q.gc||T.groups[0].c).dot(dir)/3+1)/2)}
    else if(k===23){const g=T.groups[0];if(q.gr!==g.id||T.s.r<g.km*900)continue;d=Math.min(1,q.h.distanceTo(p)/(g.R*2))}
    else if(k===26){d=q.h.distanceTo(p)/7;if(d>1)continue}
    else if(a.shape==='line'){const v=q.h.clone().sub(p),s=v.dot(dir),o=Math.hypot(v.dot(v)-s*s>0?Math.sqrt(v.dot(v)-s*s):0);const e=K.AB?q.ex[0]*.6:Math.min(.5,q.ex[0]);if(s<-e||s>len+e||o>ru+e||q.g&&a.eff!=='blast'&&a.eff!=='erase')continue;if(q.g&&o>ru*.7)continue;d=K.clamp(s/Math.max(len,.01),0,1)}
    else{const dx=Math.max(0,Math.abs(q.h.x-p.x)-q.ex[0]*.6),dy=Math.max(0,Math.abs(q.h.y-p.y)-q.ex[1]*.6),dz=Math.max(0,Math.abs(q.h.z-p.z)-q.ex[2]*.6),l=Math.hypot(dx,dy,dz);d=l/Math.max(ru,.01);if(d>1)continue;
      if(q.g&&['shred','slice','lift','pull'].includes(a.eff))continue;if(q.g&&a.eff!=='blight'&&d>.72)continue;if(a.eff==='quake'){const v=q.h.clone().sub(p),o=Math.abs(v.dot(T.b2)+Math.sin(v.dot(T.dir)*.9)*.8);if(o>ru*.09+.7&&Math.random()>(q.g?0:.45*(1-d*.6)))continue}}
    if(a.shape==='points'&&(q.g||Math.random()>.07))continue;L.push([d,q])}
  return L.sort((x,y)=>x[0]-y[0])}
// how one part reacts
export function react(K,a,T,q,pw=1){if(q.st)return;const{p,dir,up}=T,V=K.THREE.Vector3,v=q.h.clone().sub(p),o=v.lengthSq()>.01?v.clone().normalize():up.clone(),r=K.rnd,f=Math.min(2.6,.6+.4*pw),go=(x,y,z,fire)=>{if(q.abs)K.kill(q,x*f,y*f,z*f);else if(K.release(q,x*f,y*f,z*f,5)&&fire&&q.fl)K.ignite(q,3)};
  switch(a.eff){case'none':return;
    case'blast':go(o.x*13,r(6,14),o.z*13,1);break;case'cut':go(T.b2.x*4*Math.sign(v.dot(T.b2)||1)+dir.x*3,r(2,6),T.b2.z*4*Math.sign(v.dot(T.b2)||1)+dir.z*3);break;
    case'shred':{const t=new V().crossVectors(up,o);go(t.x*8+o.x*2,r(3,9),t.z*8+o.z*2);break}case'slice':go(r(-2,2),r(0,2),r(-2,2));break;case'quake':go(r(-3,3),r(1,6),r(-3,3));break;
    case'burn':if(q.fl)K.ignite(q,3);if(!q.fl||Math.random()<.4)go(dir.x*3,r(1,4),dir.z*3,1);break;case'pierce':go(0,r(-1,1),0,1);break;
    case'erase':case'half':case'vanish':case'rewrite':if(q.abs){K.hush=a.eff==='half'||a.eff==='rewrite';K.kill(q,0,0,0);K.hush=false;const d=K.AB.data,i=q.ci*4;d[i+1]=d[i+2]=d[i+3]=0;if(a.eff==='half'){d[i]-=1.1;d[i+2]=r(.3,1.2);d[i+1]=r(-.4,.4)}}else if(K.release(q,0,0,0,0)){K.gone(q);if(a.eff==='half')for(let i=0;i<4;i++)K.puff(q.pos.x+r(-.5,.5),q.pos.y+r(-.5,.5),q.pos.z+r(-.5,.5),r(.5,2),r(.3,1.5),r(-.5,.5),'#8d7a5a',.8,1.6)}break;
    case'pull':case'lift':go(0,0,0);break;
    case'layers':go(o.x*2,16,o.z*2);break;
    case'blight':if(!q.abs&&!q.ash&&(q.g===1||q.sh==='leaf'||q.sh==='pine'||q.fl)){const c=new K.THREE.Color().setHSL(.1,.03,r(.42,.62));K.paintP(q,c);q.ash=1;q.hurt=1;if(q.g===1)K.mow(q,false);T.touched=(T.touched||0)+1}break}}
// bring cells or parts back (reality alteration, script edits)
export function restore(K,L){let n=0;for(const[,q]of L)if(q.abs&&q.st){K.AB.data[q.ci*4]=-1;q.st=0;K.lost--;n++}if(K.AB)K.AB.tex.needsUpdate=true;return n}
