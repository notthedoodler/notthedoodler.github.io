/* Oblique 3-to-2-D projection, not MHD or a fit to any observation.
 * Ribbons represent successive bright footpoints; their apparent separation
 * is prescribed. Fine structures have a rapid onset and slow length decrease.
 * Loop highlights illustrate directed energy transport, not tracked particles.
 */
(()=>{
'use strict';
const svg=document.getElementById('flare-field'),button=document.getElementById('flare-motion');
if(!svg||!button)return;
const ns='http://www.w3.org/2000/svg',loops=svg.querySelector('[data-loops]'),ribbons=svg.querySelector('[data-ribbons]'),riblets=svg.querySelector('[data-riblets]');
const make=(g,cls)=>{const n=document.createElementNS(ns,'path');n.setAttribute('class',cls);g.appendChild(n);return n};
const project=(s,r,z)=>[280+118*s+94*r,285+44*s-55*r-145*z];
const path=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const cycle=t=>((t%18)+18)%18;
const edge=(s,side,t)=>side*(.47+.36*smooth(cycle(t)/15)+.044*Math.sin(8*s+side)+.025*Math.sin(23*s+side)+.012*Math.sin(4*s+t*.65+side));
const surf=s=>-.035*s*s;
 // Use a convex circular limb: Sun's apparent disk is ABOVE the arc.
 // The local tangent has the same projected slope as the PIL.
 const radius=1300,slope=44/118,dy=radius/Math.sqrt(1+slope*slope);
 const centreX=280+slope*dy,centreY=445-dy;
 function limbY(x){return centreY+Math.sqrt(radius*radius-(x-centreX)**2)}
 const limb=svg.querySelector('[data-limb]'),pil=svg.querySelector('[data-pil]'),rim=svg.querySelector('[data-rim]');
 const limbPoints=Array.from({length:100},(_,i)=>{const x=15+530*i/99;return [x,limbY(x)]});
 if(limb)limb.setAttribute('d',path(limbPoints));
 if(rim)rim.setAttribute('d',path(limbPoints.map(([x,y])=>[x,y-5])));
 if(pil)pil.setAttribute('d',path(Array.from({length:100},(_,i)=>{const s=-1.64+3.28*i/99;return project(s,0,surf(s))})));
const arch=[];
for(let i=0;i<8;i++){
 const pulse=[];
 if([1,3,5,7].includes(i))for(let j=0;j<2;j++){const n=make(loops,'arcade-pulse');n.setAttribute('pathLength','100');pulse.push(n)}
 arch.push({s:-1.34+i*.39,node:make(loops,'arcade-loop'),height:1.10+.19*Math.sin(i*1.4),pulse,i});
}
const trace=[],segments=[],fine=[];
for(const side of [-1,1]){
 trace.push({side,node:make(ribbons,'ribbon-trace')});
 for(let i=0;i<80;i++){const s=-1.5+3*i/80,e=s+3/80;segments.push({s,e,side,node:make(ribbons,'ribbon-core-segment')})}
 for(let i=0;i<48;i++){
  const s=-1.45+2.9*i/47+.020*Math.sin(i*37+side),n=make(riblets,'riblet-trace');
  fine.push({s,side,node:n,seed:i*1.618+side,scale:.12+.30*(.5+.5*Math.sin(i*7.37))**1.6,width:.85+3.8*(.5+.5*Math.sin(i*13.11+side))**1.7,life:2.0+1.9*(.5+.5*Math.sin(i*11.03)),period:6.0+2.4*(.5+.5*Math.sin(i*2.15))});
 }
}
const intensity=(s,side,t)=>{
 const moving=-1.5+3*((t*.077+(side===1?.21:0))%1);
 const local=.27+.63*Math.exp(-((s-moving)**2)/.25);
 const kernels=(.47+.53*Math.sin(s*23+t*1.2+side)**2);
 return Math.min(.99,local*kernels+.13);
};
function draw(t){
 // A one-way expansion, with an unobtrusive fade during reset.
 const ph=cycle(t),opacity=smooth(ph/.95)*smooth((18-ph)/1.35);
 for(const g of [loops,ribbons,riblets])g.setAttribute('opacity',opacity.toFixed(3));
 for(const a of arch){
  const p=[];
  for(let j=0;j<=40;j++){
   const q=Math.PI*j/40,c=(1-Math.cos(q))/2;
   const r=(1-c)*edge(a.s,-1,t)+c*edge(a.s,1,t);
   const s=a.s+.065*Math.sin(q)*Math.sin(t*.65+a.s*3);
   const z=surf(s)+(a.height+.18*smooth(ph/15)+.036*Math.sin(t*.94+a.s))*Math.sin(q);
   p.push(project(s,r,z));
  }a.node.setAttribute('d',path(p));
  if(a.pulse.length){
   const legs=[p.slice(0,21).reverse(),p.slice(20)];
   a.pulse.forEach((n,j)=>{
    n.setAttribute('d',path(legs[j]));
    const phase=((t/(3.4+a.i*.12)+a.i*.24+j*.08)%1+1)%1;
    n.setAttribute('stroke-dashoffset',(12-112*phase).toFixed(2));
    n.setAttribute('opacity',(Math.sin(Math.PI*phase)**.6*.95).toFixed(3));
   });
  }
 }
 for(const tr of trace){tr.node.setAttribute('d',path(Array.from({length:110},(_,i)=>{const s=-1.5+3*i/109;return project(s,edge(s,tr.side,t),surf(s))})))}
 for(const seg of segments){
  seg.node.setAttribute('d',path([project(seg.s,edge(seg.s,seg.side,t),surf(seg.s)),project(seg.e,edge(seg.e,seg.side,t),surf(seg.e))]));
  seg.node.setAttribute('opacity',intensity(seg.s,seg.side,t).toFixed(3));
 }
 for(const f of fine){
  const age=((t+f.seed)%f.period+f.period)%f.period;
  if(age>=f.life){f.node.setAttribute('opacity','0');continue}
  const fraction=age/f.life;
  // Full length at onset; fade in over ~60 ms, then slow retraction.
  const envelope=clamp(age/.065)*Math.pow(1-fraction,.42);
  const l=f.scale*Math.pow(1-fraction,.74);
  const r=edge(f.s,f.side,t),z=surf(f.s);
  const bend=.045*Math.sin(f.seed*5)*l/.28;
  const pts=[project(f.s,r,z),project(f.s+bend*.4,r+f.side*l*.46,z+.036*l),project(f.s+bend,r+f.side*l,z+.09*l)];
  f.node.setAttribute('d',path(pts));
  f.node.setAttribute('stroke-width',(f.width*(.64+.36*(1-fraction))).toFixed(2));
  f.node.setAttribute('opacity',(envelope*(.52+.48*intensity(f.s,f.side,t))).toFixed(3));
 }
}
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
let manual=false,visible=true,frame=null,last=null,t=2.8,lastDraw=-1;
const running=()=>!manual&&!media.matches&&!document.hidden&&visible;
function tick(now){frame=null;if(!running()){last=null;return;}if(last!==null)t+=Math.min((now-last)/1000,.09);last=now;if(t-lastDraw>.04){draw(t);lastDraw=t}frame=window.requestAnimationFrame(tick)}
function sync(){button.disabled=media.matches;button.textContent=media.matches?'Motion off (system)':manual?'Play animation':'Pause animation';button.setAttribute('aria-pressed',String(manual||media.matches));if(running()&&frame===null){last=null;frame=window.requestAnimationFrame(tick)}}
button.hidden=false;button.addEventListener('click',()=>{manual=!manual;sync()});
if(media.addEventListener)media.addEventListener('change',sync);
if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(svg);
document.addEventListener('visibilitychange',sync);draw(t);sync();
})();
