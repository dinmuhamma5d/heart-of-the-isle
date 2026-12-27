// Draws the result of one battle as a 1200 x 675 picture.
import {parse} from './scaling.js';
import {emblem} from './fx.js';
const F=(px,w=700,c=true)=>`${w} ${px}px ${c?'"Saira Condensed","Arial Narrow"':'"Saira","Trebuchet MS"'},sans-serif`;
const img=u=>new Promise(k=>{const m=new Image();m.onload=()=>k(m);m.onerror=()=>k(null);m.src=u});
export async function card(r,ps,cs,forms,pics,col){
  try{await document.fonts.ready}catch(e){}
  const W=1200,H=675,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),win=r.undet?-1:r.p>=.5?0:1;
  x.fillStyle='#0d0a14';x.fillRect(0,0,W,H);
  const fit=(t,px,w,min=20)=>{do{x.font=F(px);px-=2}while(x.measureText(t).width>w&&px>min)},wrap=(t,w,n)=>{const o=[];let l='';for(const q of String(t).split(' ')){if(x.measureText(l+' '+q).width>w&&l){o.push(l);l=q}else l=l?l+' '+q:q}o.push(l);if(o.length>n){o.length=n;o[n-1]=o[n-1].replace(/[ ,.;]*$/,'')+'...'}return o};
  for(const i of[0,1]){const e=document.createElement('canvas');emblem(e,cs[i],ps[i]);const m=pics[i]?await img(pics[i]):null,s=m||e,X=i?W/2:0,w=W/2,h=360,k=Math.max(w/s.width,h/s.height);
    x.save();x.beginPath();x.rect(X,0,w,h);x.clip();x.globalAlpha=win>=0&&win!==i?.38:1;x.drawImage(s,X+(w-s.width*k)/2,(h-s.height*k)*(m?.25:.5),s.width*k,s.height*k);x.restore();
    const g=x.createLinearGradient(0,170,0,h);g.addColorStop(0,'rgba(13,10,20,0)');g.addColorStop(1,'#0d0a14');x.fillStyle=g;x.fillRect(X,170,w,h-170);
    x.textAlign=i?'right':'left';const tx=i?W-44:44;x.fillStyle='#fff';fit(ps[i].name,62,w-110);x.fillText(ps[i].name,tx,318);
    x.font=F(23,400,false);x.fillStyle='#cfc5dd';x.fillText(wrap(cs[i].work+', '+forms[i],w-80,1)[0],tx,352);
    const T=k_=>{const p=parse(ps[i][k_],k_==='spd'?'spd':'tier');return p?p.label:'unknown'};x.fillStyle=col[i];x.font=F(28);x.fillText('Attack '+T('ap')+'   Durability '+T('dur'),tx,392);x.fillText('Speed '+T('spd'),tx,426)}
  x.fillStyle='#fff';x.textAlign='center';x.font=F(54);x.fillText('VS',W/2,322);
  const y=448;x.fillStyle='#191424';x.fillRect(0,y,W,H-y);x.fillStyle=win<0?'#f3eef8':col[win];x.fillRect(0,y,W,6);
  x.textAlign='left';const t=win<0?'Undetermined':r.winner+' wins';fit(t,64,690);x.fillText(t,44,y+72);
  if(win>=0){x.textAlign='right';x.fillStyle='#fff';x.font=F(44);x.fillText((r.range[0]===r.range[1]?r.range[0]:r.range[0]+' to '+r.range[1])+'%  '+r.diff,W-44,y+66)}
  x.textAlign='left';x.fillStyle='#e6deef';x.font=F(24,400,false);let Y=y+110;const L=win<0?[r.why]:r.scen.filter(s=>s.who).slice(0,2).map(s=>s.key+': '+s.text);for(const l of L)for(const q of wrap(l,W-88,win<0?3:1)){x.fillText(q,44,Y);Y+=33}
  x.fillStyle='#b3a8c4';x.font=F(19,400,false);x.fillText('Power Arena, Heart of the Isle. An estimate from community ratings, not a canon result.',44,H-22);return c}
