// An intentionally simple synthetic intensity field, educational demonstration only.
(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const nx = 84, ny = 62;
  const left = 60, top = 20, w = 430, h = 255;
  const xmin = -3, xmax = 3, background = 0.18, sigma = 0.66;
  const field = (t, x) => background + 0.82 * Math.exp(-0.5 * ((t - 0.52) / 0.22) ** 2) * Math.exp(-0.5 * (x / sigma) ** 2);
  const colour = (a) => {
    const stops = [[0,20,37,46],[.27,42,66,75],[.51,125,70,43],[.78,225,136,61],[1,255,231,171]];
    const value = Math.min(1,Math.max(0,a));
    let i=0;
    while (i < stops.length-2 && value > stops[i+1][0]) i++;
    const s=stops[i], e=stops[i+1], f=(value-s[0])/(e[0]-s[0]);
    return 'rgb('+s.slice(1).map((c,j)=>Math.round(c+f*(e[j+1]-c))).join(',')+')';
  };
  const xcoord = (t) => left + w*t;
  const ycoord = (x) => top + h*(xmax-x)/(xmax-xmin);
  const pixels=document.getElementById('pixels');
  const cutoff=document.getElementById('cutoff');
  const output=document.getElementById('cutoff-value');
  const widthValue=document.getElementById('width-value');
  const topEdge=document.getElementById('edge-top'), bottomEdge=document.getElementById('edge-bottom');
  const fragment=document.createDocumentFragment();
  for(let i=0;i<nx;i++) {
    const time=(i+.5)/nx;
    for(let j=0;j<ny;j++){
      const x=xmax-(xmax-xmin)*(j+.5)/ny;
      const rect=document.createElementNS(ns,'rect');
      rect.setAttribute('x',left+i*w/nx);
      rect.setAttribute('y',top+j*h/ny);
      rect.setAttribute('width',w/nx+.15);
      rect.setAttribute('height',h/ny+.15);
      rect.setAttribute('fill',colour(field(time,x)));
      fragment.appendChild(rect);
    }
  }
  pixels.appendChild(fragment);
  // Estimate edge location by interpolating the threshold crossing in the sampled field.
  function boundary(time, threshold){
    const centre=field(time,0);
    if(centre < threshold) return null;
    const dx=(xmax-xmin)/ny;
    let x0=0, a=centre;
    for(let i=1;i<=ny/2;i++){
      const x=i*dx, b=field(time,x);
      if(b<threshold) return x0+(x-x0)*(a-threshold)/(a-b);
      x0=x;a=b;
    }
    return xmax;
  }
  function update(){
    const threshold=Number(cutoff.value);
    output.textContent=threshold.toFixed(2);
    let max=0;
    const a=[],b=[];
    let open=false;
    for(let i=0;i<=nx;i++){
      const t=i/nx;
      const bound=boundary(t,threshold);
      if(bound===null){open=false;continue;}
      max=Math.max(max,2*bound);
      const command=open?'L':'M';
      a.push(command+xcoord(t).toFixed(2)+' '+ycoord(bound).toFixed(2));
      b.push(command+xcoord(t).toFixed(2)+' '+ycoord(-bound).toFixed(2));
      open=true;
    }
    topEdge.setAttribute('d',a.join(' '));
    bottomEdge.setAttribute('d',b.join(' '));
    widthValue.textContent=max.toFixed(2);
  }
  cutoff.addEventListener('input',update);
  document.getElementById('reset').addEventListener('click',()=>{cutoff.value='0.45'; update(); cutoff.focus();});
  update();
})();
