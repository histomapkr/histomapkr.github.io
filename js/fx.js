// 국경이 바뀌는 순간: 새 땅이 번져 나가는 전환
{const S=HB.S,C=HB.content,old=HB.$('old'),ox=old.getContext('2d');const calm=matchMedia('(prefers-reduced-motion:reduce)');
// 옛 그림을 위에 남겨 두고, 바뀐 나라의 수도에서부터 동그랗게 지운다
let mo=null,run=0;const MS=850;HB.fxq=null;
const cenOf=r=>{const c=HB.capAt(C.pol[r.i],HB.y);return c&&c[3]!=null&&HB.inRec(r,c[3],c[4])?[c[3],c[4]]:[r.lx,r.ly]};
HB.morphPlan=(a,b)=>{const A=new Set(a.map(r=>r.id)),B=new Set(b.map(r=>r.id)),nw=b.filter(r=>!A.has(r.id)),go=a.filter(r=>!B.has(r.id)&&!b.some(q=>q.i===r.i));return [...nw,...go].sort((p,q)=>q.s-p.s).slice(0,40).map(r=>({r,c:cenOf(r)}))};
const stopM=()=>{if(!mo)return;mo=null;old.style.display='none';if(HB.gmix){HB.gmix=null;HB.globeFree()}};HB.morphStop=stopM;
// 평면도: 지도를 새로 그리기 바로 전에 부른다
HB.snap=src=>{const p=HB.fxq;HB.fxq=null;if(!p||!p.length||calm.matches||S.mode!=='flat')return;if(old.width!==src.width||old.height!==src.height){old.width=src.width;old.height=src.height}ox.setTransform(1,0,0,1,0,0);ox.globalAlpha=1;if(mo&&mo.k==='flat')ox.globalCompositeOperation='destination-over';else{ox.globalCompositeOperation='source-over'}ox.drawImage(src,0,0);old.style.display='block';const v=HB.v,r=devicePixelRatio||1;
 const l=p.map(({r:q,c})=>{const o=HB.fp(c[0],c[1]),b=q.bx;let m=30;for(const lo of [b[0],b[2]])for(const la of [b[1],b[3]]){const X=(HB.mx(lo)-HB.mx(c[0]))*v.k+o[0],Y=HB.my(la)*v.k+v.oy;m=Math.max(m,Math.hypot(X-o[0],Y-o[1]))}return [o[0]*r,o[1]*r,Math.min(m,v.w*1.6)*r+40]}).filter(o=>o[0]>-o[2]&&o[1]>-o[2]&&o[0]<old.width+o[2]&&o[1]<old.height+o[2]);mo={k:'flat',s:performance.now(),l};go()};
// 지구본: 옛 색 그림(텍스처)과 새 그림을 셰이더에서 섞는다
HB.gmorph=()=>{const p=HB.fxq;HB.fxq=null;if(!p||!p.length||calm.matches||S.mode!=='globe')return false;const D=HB.D,v=(a,b)=>[Math.cos(b*D)*Math.sin(a*D),Math.cos(b*D)*Math.cos(a*D),Math.sin(b*D)];const l=p.slice(0,14).map(({r,c})=>{const o=v(...c),b=r.bx;let m=.05;for(const lo of [b[0],(b[0]+b[2])/2,b[2]])for(const la of [b[1],b[3]]){const q=v(lo,la);m=Math.max(m,Math.acos(HB.clamp(o[0]*q[0]+o[1]*q[1]+o[2]*q[2],-1,1)))}return [...o,Math.min(m,1.6)+.06]});mo={k:'globe',s:performance.now(),l};HB.gmix={l,q:0};go();return true};
const go=()=>{if(!run)run=requestAnimationFrame(tick)};
const tick=n=>{run=0;let on=false;if(mo){const q=Math.min(1,(n-mo.s)/MS),e=1-Math.pow(1-q,2.2);if(mo.k==='flat'){ox.setTransform(1,0,0,1,0,0);ox.globalCompositeOperation='destination-out';for(const [X,Y,R] of mo.l){const w=Math.max(1,R*e),g=ox.createRadialGradient(X,Y,Math.max(0,w-34),X,Y,w);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');ox.fillStyle=g;ox.beginPath();ox.arc(X,Y,w,0,7);ox.fill()}ox.globalCompositeOperation='source-over';old.style.opacity=q>.75?(1-q)*4:1}else{HB.gmix.q=e;HB.gmix.a=q>.75?(1-q)*4:1;HB.globeDraw()}
  if(q>=1)stopM();else on=true}
 if(on)go()};
// 연도가 바뀔 때: 전환 계획
const st=HB.setT;HB.setT=(t,q)=>{const a=HB.act,t0=S.t,k0=HB.actKey;st(t,q);if(!a||!HB.ready)return;const dt=S.t-t0,slow=!HB.drag||HB.playing;if(k0!==HB.actKey){HB.fxq=slow&&Math.abs(dt)<=60?HB.morphPlan(a,HB.act):null;if(!HB.fxq)stopM()}};
}
