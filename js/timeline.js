// 연도 줄자: 위는 1년 단위 줄자, 아래는 전체 시대 막대
{const S=HB.S,C=HB.content,cv=HB.$('tape'),x=cv.getContext('2d');let W=0,H=0,ppy=6;const PAD=22;
const ST=[[-3399,0],[-499,.19],[500,.41],[1500,.67],[2024,1]];
const f2=t=>{for(let i=1;i<ST.length;i++)if(t<=ST[i][0]){const [a,p]=ST[i-1],[b,q]=ST[i];return p+(q-p)*(t-a)/(b-a)}return 1};
const g2=u=>{u=HB.clamp(u,0,1);for(let i=1;i<ST.length;i++)if(u<=ST[i][1]){const [a,p]=ST[i-1],[b,q]=ST[i];return a+(b-a)*(u-p)/(q-p)}return 2024};
const ox=t=>PAD+f2(t)*(W-PAD*2);const ERA=[[-3399,-799,'고대 문명','#d9b98c'],[-799,476,'고대','#c98f5a'],[476,1453,'중세','#7fa283'],[1453,1789,'근세','#4c8d9b'],[1789,1945,'근대','#2f6c7e'],[1945,2024,'현대','#12343b']];
const EV=C.ev.map(e=>({e,t:HB.y2t(e.y)}));HB.vt=S.t;// 부드럽게 따라가는 눈금
// 사건 이름 자리: 두 줄에 중요한 것부터 놓는다. 사건은 파랑, 지금 연도만 빨강. 지도를 끌어도 이름이 깜박이지 않게 배율마다 한 번만 정한다
const TH=74,AX=41,R1=14,R2=30,BL='#2467d1',BL2='#6b98dc',FONT=i=>(i?600:400)+' 13px Plex';let lay=null;
const layout=now=>{const k=ppy+'|'+now+'|'+(document.fonts.check(FONT(1))&&document.fonts.check(FONT(0)));if(lay&&lay.k===k)return lay;const up=[],lo=[],m=new Map(),l=[...EV].sort((p,q)=>(q.t===now)-(p.t===now)||q.e.i-p.e.i||p.t-q.t);l.forEach((o,n)=>{x.font=FONT(o.e.i);const A=o.t*ppy,B=A+x.measureText(o.e.t).width+16,q=l[n+1];
 // 아랫줄 이름은 윗줄로 가는 세로 막대가 지나지 않는 곳에, 윗줄 막대는 아랫줄 이름을 지나지 않는 곳에 놓는다. 바로 뒤에 비슷한 사건이 있으면 윗줄로 올려 둘 다 보이게 한다
 const L=()=>!lo.some(u=>A<u[1]&&B>u[0])&&!up.some(u=>u[0]>A&&u[0]<B)&&(lo.push([A,B]),m.set(o,2)),U=()=>!up.some(u=>A<u[1]&&B>u[0])&&!lo.some(u=>A>u[0]&&A<u[1])&&(up.push([A,B]),m.set(o,1));
 q&&o.t!==now&&q.e.i===o.e.i&&q.t>o.t&&q.t*ppy<B?U()||L():L()||U()});return lay={k,m}};
HB.tapeDraw=()=>{if(HB.low)return;const r=devicePixelRatio||1,b=cv.getBoundingClientRect();if(!b.width)return;W=b.width;H=b.height;if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
 const c=W/2,t0=HB.vt,px=t=>c+(t-t0)*ppy;x.textBaseline='alphabetic';
 // 줄자: 위는 사건 이름, 가운데는 눈금, 아래는 연도
 x.fillStyle='#f3f7f6';x.fillRect(0,0,W,TH);const a=Math.max(HB.T0,Math.floor(t0-c/ppy)),z=Math.min(HB.T1,Math.ceil(t0+c/ppy));
 x.fillStyle='#a9bfc2';x.fillRect(px(a),AX-.5,(z-a)*ppy,1);x.fillStyle='#12343b';x.beginPath();for(let t=a;t<=z;t++){const y=HB.t2y(t);if(ppy<4&&y%5)continue;const m=y%100===0?15:y%50===0?12:y%10===0?9:y%5===0?6:4;x.rect(Math.round(px(t)*2)/2-.5,AX,1,m)}x.fill();
 x.font='600 13px Plex';x.textAlign='center';const st=ppy>=5?10:ppy>=2.4?20:50;for(let t=a;t<=z;t++){const y=HB.t2y(t);if(y%st||Math.abs(y)*ppy<66)continue;x.fillStyle=y%100===0?'#12343b':'#55737a';x.fillText(y<0?(y%50===0&&st*ppy>=58?'기원전 '+-y:'-'+-y):y,px(t),TH-5)}
 {const X=px(.5);if(X>-50&&X<W+50){x.fillStyle='#8a5a1e';x.fillRect(X-1,AX,2,TH-AX);x.textAlign='right';x.fillText('기원전',X-6,TH-5);x.textAlign='left';x.fillText('기원후',X+6,TH-5)}}
 // 바늘(지금 연도)
 x.fillStyle='#e4472b';x.fillRect(c-1.25,0,2.5,AX+15);
 HB.tHits=[];if(S.lay.ev){const {m}=layout(HB.drag?null:S.t),far=260/ppy,vis=EV.filter(o=>o.t>=a-far&&o.t<=z+8/ppy),on=o=>Math.abs(o.t-t0)<.5;x.textAlign='left';
  // 이름을 못 단 사건은 눈금 위 짧은 막대로 남긴다
  for(const i of [0,1])for(const o of vis)if(!m.has(o)&&!!o.e.i==!!i){const X=px(o.t);x.fillStyle=i?BL:BL2;x.fillRect(X-1.25,AX-7,2.5,7);HB.tHits.push([X-4,X+4,AX-8,AX+8,o])}
  for(const row of [1,2])for(const o of vis)if(m.get(o)===row){const X=px(o.t),B=row===1?R1:R2;x.font=FONT(o.e.i);const w=x.measureText(o.e.t).width;if(X+w+10<0)continue;x.fillStyle='#f3f7f6';x.fillRect(X,B-12,w+9,16);x.fillStyle=on(o)?'#e4472b':o.e.i?BL:BL2;x.fillRect(X-1,B-11,2,AX-B+11);x.fillStyle=on(o)?'#c22f15':o.e.i?'#12343b':'#3f5f66';x.fillText(o.e.t,X+5,B);HB.tHits.unshift([X-3,X+w+9,B-13,B+4,o])}}
 x.fillStyle='#e4472b';x.beginPath();x.arc(c,AX,5.5,0,7);x.fill();x.textAlign='center';
 // 전체 막대
 const Y=TH+11,hh=20;for(const [p,q,n,col] of ERA){const A=ox(p),B=ox(q);x.fillStyle=col;x.fillRect(A,Y,B-A-1,hh);x.fillStyle='#fff';x.font='600 13px Plex';if(B-A>44)x.fillText(n,(A+B)/2,Y+15)}
 if(S.sel&&S.sel.k==='pol'){const p=C.pol[S.sel.i];x.fillStyle='#e4472b';x.fillRect(ox(HB.y2t(p.a)),Y+hh+1,Math.max(3,ox(HB.y2t(p.b))-ox(HB.y2t(p.a))),3)}
 const X=ox(t0);x.fillStyle='#fff';x.beginPath();x.roundRect(X-6,Y-5,12,hh+10,4);x.fill();x.strokeStyle='#e4472b';x.lineWidth=2.5;x.stroke();
 cv.setAttribute('aria-valuetext',HB.fy(HB.y));cv.setAttribute('aria-valuenow',HB.y)};
const hitE=(X,Y)=>{const l=(HB.tHits||[]).filter(h=>X>h[0]&&X<h[1]&&Y>h[2]&&Y<h[3]);return !l.length?null:(l[0][1]-l[0][0]>9?l[0]:l.reduce((a,b)=>Math.abs(b[0]+4-X)<=Math.abs(a[0]+4-X)?b:a))[4]};
// 커서를 올리면 그해 사건을 모두 보여 준다
const evTip=o=>({key:'y'+o.t,html:()=>`<b>${HB.fy(o.e.y)}</b>`+EV.filter(q=>q.t===o.t).map(q=>`<p>${q===o?'<strong>':''}${q.e.t.replace(/</g,'&lt;')}${q===o?'</strong>':''}</p>`).join('')});cv.addEventListener('pointerleave',()=>HB.tip(null,0,0));
let dr=null,vel=0,raf=0;const stopF=()=>{cancelAnimationFrame(raf);vel=0};
cv.addEventListener('pointerdown',e=>{if(e.button)return;HB.tip(null,0,0);HB.stop();stopF();cv.setPointerCapture(e.pointerId);const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;dr={x:X,t:HB.vt,full:Y>76,mv:0,lx:X,lt:performance.now()};if(dr.full){HB.vt=g2((X-PAD)/(W-PAD*2));HB.setT(HB.vt);HB.drag=true}});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;if(!dr){const o=hitE(X,Y);cv.style.cursor=o?'var(--cH)':'var(--cW)';HB.tip(o&&e.pointerType!=='touch'?evTip(o):null,e.clientX,e.clientY);return}dr.mv+=Math.abs(X-dr.lx);HB.drag=true;if(dr.full)HB.vt=g2((X-PAD)/(W-PAD*2));else{HB.vt=HB.clamp(dr.t-(X-dr.x)/ppy,HB.T0,HB.T1);const n=performance.now();vel=.7*vel+.3*(-(X-dr.lx)/ppy/Math.max(1,n-dr.lt));dr.lt=n}dr.lx=X;HB.setT(HB.vt);HB.dirty('tape')});
const up=e=>{if(!dr)return;const d=dr;dr=null;HB.drag=false;const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;if(!d.full&&d.mv<4){const o=hitE(X,Y);if(o){HB.toEvent(o.e);return}HB.toT(Math.round(HB.vt+(X-W/2)/ppy));return}
 if(!d.full&&Math.abs(vel)>.02&&performance.now()-d.lt<60){let l=performance.now();const f=n=>{const q=n-l;l=n;HB.vt=HB.clamp(HB.vt+vel*q,HB.T0,HB.T1);vel*=Math.pow(.994,q);HB.drag=true;HB.setT(HB.vt);HB.dirty('tape');if(Math.abs(vel)>.004)raf=requestAnimationFrame(f);else{HB.drag=false;HB.vt=S.t;HB.dirty('year')}};raf=requestAnimationFrame(f);return}
 HB.vt=S.t;HB.dirty('year')};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// 옆으로 쓸기(터치패드, 기울임 휠)는 끌 때와 같은 쪽으로, 쓴 만큼 움직인다. 딸깍거리는 휠은 1년씩, Shift와 함께면 10년씩
let wt=0;cv.addEventListener('wheel',e=>{e.preventDefault();HB.tip(null,0,0);HB.stop();stopF();const m=e.deltaMode===1?32:e.deltaMode===2?400:1,dx=e.deltaX*m,dy=e.deltaY*m;if(e.ctrlKey){ppy=HB.clamp(ppy*(dy<0?1.2:1/1.2),1.2,16);HB.dirty('tape');return}
 const side=!e.shiftKey&&Math.abs(dx)>Math.abs(dy),d=side?dx:dy||dx;if(!d)return;if(!side&&(e.shiftKey||Math.abs(d)>=60)){HB.vt=S.t+Math.sign(d)*(e.shiftKey?10:1);HB.setT(HB.vt);HB.vt=S.t;return}
 HB.drag=true;HB.vt=HB.clamp(HB.vt+d/ppy,HB.T0,HB.T1);HB.setT(HB.vt);HB.dirty('tape');clearTimeout(wt);wt=setTimeout(()=>{if(dr)return;HB.drag=false;HB.vt=S.t;HB.dirty('year')},130)},{passive:false});
// 연도로 부드럽게 옮기기
let an=0;HB.toT=(t,ms)=>{cancelAnimationFrame(an);stopF();t=HB.clamp(Math.round(t),HB.T0,HB.T1);const a=HB.vt,d=t-a;if(!d){HB.setT(t);return Promise.resolve()}if(Math.abs(t-S.t)<=40&&HB.ready){HB.drag=false;HB.setT(t);const s=performance.now();return new Promise(ok=>{const f=n=>{const q=Math.min(1,(n-s)/420);HB.vt=a+d*HB.ease(q);HB.dirty('tape');if(q<1)an=requestAnimationFrame(f);else{HB.vt=t;ok()}};an=requestAnimationFrame(f)})}ms=ms??HB.clamp(120+Math.sqrt(Math.abs(d))*26,140,900);const s=performance.now();return new Promise(ok=>{const f=n=>{const q=Math.min(1,(n-s)/ms);HB.vt=a+d*HB.ease(q);HB.drag=q<1;HB.setT(HB.vt);HB.dirty('tape');if(q<1)an=requestAnimationFrame(f);else{HB.vt=t;HB.drag=false;HB.setT(t);HB.dirty('year');ok()}};an=requestAnimationFrame(f)})};
// 재생
const SP=[1,5,10,25,50,100];let sp=2,pl=0;HB.playSp=()=>SP[sp];HB.playing=false;HB.stop=()=>{if(HB.playing){HB.playing=false;cancelAnimationFrame(pl);HB.drag=false;HB.vt=S.t;HB.dirty('year');HB.ctl()}cancelAnimationFrame(an);HB.drag=false};
HB.play=()=>{if(HB.playing)return HB.stop();if(S.t>=HB.T1)HB.setT(HB.T0),HB.vt=S.t;HB.playing=true;HB.ctl();let l=performance.now();const f=n=>{HB.vt=Math.min(HB.T1,HB.vt+SP[sp]*Math.min(200,n-l)/1000);l=n;HB.drag=true;HB.setT(HB.vt);HB.dirty('tape');if(HB.vt>=HB.T1)return HB.stop();pl=requestAnimationFrame(f)};pl=requestAnimationFrame(f)};
HB.speed=()=>{sp=(sp+1)%SP.length;HB.ctl()};HB.spLabel=()=>innerWidth>760?`1초에 ${SP[sp]}년`:`${SP[sp]}년/초`;
HB.nextEv=d=>{const l=d>0?EV.filter(o=>o.t>S.t):EV.filter(o=>o.t<S.t).reverse();if(l[0])HB.toEvent(l[0].e)};
}
