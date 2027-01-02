// 공용: 좌표 변환, 연도, 국경 자료 풀기, 상태
{const D=Math.PI/180,B=HB.borders,C=HB.content;
Object.assign(HB,{D,
 mx:lon=>(lon+180)/360,my:lat=>{const s=Math.min(85,Math.max(-85,lat))*D;return (1-Math.log(Math.tan(s)+1/Math.cos(s))/Math.PI)/2},
 ilat:y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))/D,ilon:x=>x*360-180,
 // 연도: 0년이 없으므로 내부 눈금 t를 쓴다 (t=0 은 기원전 1년)
 t2y:t=>t<=0?t-1:t,y2t:y=>y<0?y+1:y,T0:-3399,T1:2024,
 fy:y=>y<0?`기원전 ${-y}년`:`${y}년`,fys:y=>y<0?`기원전 ${-y}`:`${y}`,
 span:(a,b)=>`${HB.fy(a)}부터 ${b>=2024?'지금까지':HB.fy(b)+'까지'}`,
 clamp:(v,a,b)=>v<a?a:v>b?b:v,ease:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
 esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 $:id=>document.getElementById(id)});
// 아래 연도 줄의 높이 (내리면 0, 전체 화면이면 0)
HB.low=false;try{HB.low=localStorage.getItem('history-board-low')==='1'}catch{}HB.ft=HB.low?0:112;HB.foot=()=>HB.clean?0:HB.ft;
HB.S={mode:'globe',t:117,flat:{x:.7,y:.4,k:3000},globe:{lon:68,lat:30,z:1},
 lay:{relief:true,water:true,geo:true,fill:46,line:true,name:true,cap:true,civ:true,tribe:true,flag:true,ev:true,grid:false},skin:'atlas',sel:null,hov:null};
HB.PAL=['#cf3f3a','#2f62b5','#f0c81c','#7a3fa0','#f07a17','#1f8f5f','#d23f8c','#6a7de0','#7c1f3a','#9bc72a','#e0607a','#3aa6d8','#17a08c','#54409c'];
HB.CH=['#ff9c8f','#9cc4ff','#ffe38a','#d9b0ff','#ffc58a','#9fe8bf','#ffb3da','#b9c4ff','#e6bfa3','#d8f08c','#ff9fb8','#a5e4ff','#ecd4a6','#c4b8ff','#7fb2ff','#ff8a75','#a9b8ae'];
// 국경 풀기
const {s,t,arcs,inl,rec}=B;const AL=arcs.map(a=>{const o=new Float32Array(a.length);let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o[i]=x*s[0]+t[0];o[i+1]=y*s[1]+t[1]}return o});B.arcs=null;
const abb=AL.map(a=>{let b=[999,999,-999,-999];for(let i=0;i<a.length;i+=2){if(a[i]<b[0])b[0]=a[i];if(a[i]>b[2])b[2]=a[i];if(a[i+1]<b[1])b[1]=a[i+1];if(a[i+1]>b[3])b[3]=a[i+1]}return b});
const U=1000;HB.U=U;
// 화면에 없는 캔버스
HB.mkC=(w,h,o)=>{const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});return [c,c.getContext('2d',o)]};
// 확대 단계별로 선을 줄여 둔다 (화면에서 반 픽셀보다 작은 굴곡은 버린다)
const simp=(a,tol)=>{const n=a.length/2;if(n<3||!tol)return a;const kp=new Uint8Array(n);kp[0]=kp[n-1]=1;const st=[0,n-1],T=tol*tol;let c=2;while(st.length){const j=st.pop(),i=st.pop();let m=T,mi=-1;const ax=a[i*2],ay=a[i*2+1],dx=a[j*2]-ax,dy=a[j*2+1]-ay,L=dx*dx+dy*dy;for(let k=i+1;k<j;k++){const px=a[k*2]-ax,py=a[k*2+1]-ay;let t=L?(px*dx+py*dy)/L:0;t=t<0?0:t>1?1:t;const ex=px-t*dx,ey=py-t*dy,d=ex*ex+ey*ey;if(d>m){m=d;mi=k}}if(mi>=0){kp[mi]=1;c++;st.push(i,mi,mi,j)}}const o=new Float32Array(c*2);for(let k=0,q=0;k<n;k++)if(kp[k]){o[q++]=a[k*2];o[q++]=a[k*2+1]}return o};
const TOL=[.156,.062,.022,0],ET=.03;HB.lod=k=>k<3300?0:k<8300?1:k<23000?2:3;
const AM=[[],[],[],[]],AV=[],AE=[],AR=[];const toM=a=>{const o=new Float32Array(a.length);for(let k=0;k<a.length;k+=2){o[k]=HB.mx(a[k])*U;o[k+1]=HB.my(a[k+1])*U}return o},toV=a=>{const n=a.length/2,o=new Float32Array(n*3);for(let k=0;k<n;k++){const l=a[k*2]*D,p=a[k*2+1]*D,c=Math.cos(p);o[k*3]=c*Math.sin(l);o[k*3+1]=c*Math.cos(l);o[k*3+2]=Math.sin(p)}return o};
HB.arcM=(i,l=3)=>AM[l][i]||(AM[l][i]=l===3?toM(AL[i]):simp(HB.arcM(i,3),TOL[l]));const arcE=i=>AE[i]||(AE[i]=simp(AL[i],ET));
HB.arcV=i=>AV[i]||(AV[i]=toV(arcE(i)));
// 해안과 겹치지 않는 국경 토막
HB.arcR=i=>{if(AR[i])return AR[i];const f=inl[i];if(!f)return AR[i]=[];if(f===1)return AR[i]=[HB.arcV(i)];const o=[];for(let k=0;k<f.length;k+=2)o.push(toV(simp(AL[i].slice(f[k]*2,f[k+1]*2+2),ET)));return AR[i]=o};
HB.arcL=i=>AL[i];HB.inl=inl;const nc=new Set(B.nc);
// 지금 그을 국경 [토막 번호, 점선인지]. 같은 상위 나라끼리는 점선, 바닷가에 붙은 토막은 두 나라가 맞댔을 때만
HB.edges=l=>{const seen=new Map(),o=[];for(const q of l){const g=HB.grp(q);for(const a of q.arcs)if(inl[a]){const s=seen.get(a);seen.set(a,s===undefined?g:s===g?-2:-1)}}for(const [a,s] of seen)if(s<0||!nc.has(a))o.push([a,s===-2]);return o};
// 섬: 기록에는 섬 목록의 번호만 있다. 섬 모양은 해안선 자료(HB.base.land)의 것을 그대로 쓴다
const dec=a=>{const o=new Float32Array(a.length);let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o[i]=x/1000;o[i+1]=y/1000}return o};
const LR=[],LI=[],LB=[];for(const p of HB.base.land){LI.push([LR.length,LR.length+p.length]);for(const r of p)LR.push(dec(r));const a=LR[LI[LI.length-1][0]],b=[999,999,-999,-999];for(let k=0;k<a.length;k+=2){if(a[k]<b[0])b[0]=a[k];if(a[k]>b[2])b[2]=a[k];if(a[k+1]<b[1])b[1]=a[k+1];if(a[k+1]>b[3])b[3]=a[k+1]}LB.push(b)}
const ISL=[null,...B.isl.map(l=>{let v=0;return l.map(d=>v+=d)})],islBox=(b,n)=>{if(!n)return b;const o=[...b];for(const i of ISL[n]){const q=LB[i];if(q[0]<o[0])o[0]=q[0];if(q[1]<o[1])o[1]=q[1];if(q[2]>o[2])o[2]=q[2];if(q[3]>o[3])o[3]=q[3]}return o};
for(const r of rec)if(typeof r[4]==='number')r[4]=rec[r[4]][4];
HB.recs=rec.map((r,id)=>{const b=[999,999,-999,-999];const arcSet=new Set();for(const p of r[4])for(const g of p)for(const a of g){const k=a<0?~a:a;arcSet.add(k);const q=abb[k];if(q[0]<b[0])b[0]=q[0];if(q[1]<b[1])b[1]=q[1];if(q[2]>b[2])b[2]=q[2];if(q[3]>b[3])b[3]=q[3]}return {id,i:r[0],a:r[1],b:r[2],s:r[3],ps:r[4],lx:r[5],ly:r[6],lr:r[7],bb:b,bx:islBox(b,r[8]),isl:ISL[r[8]]||null,arcs:[...arcSet]}});B.rec=null;
C.pol.forEach((p,i)=>{p.i=i;p.recs=[]});for(const r of HB.recs){const p=C.pol[r.i];p.recs.push(r);if(p.ph)r.ph=p.ph.find(h=>h[0]<=r.a&&h[1]>=r.a);if(p.sb)r.sb=p.sb.find(h=>h[0]<=r.a&&h[1]>=r.a)}
// 시기에 따라 바뀌는 이름과 색, 그해의 국기
HB.nm=r=>r.ph?r.ph[2]:C.pol[r.i].n;// 다른 나라에 속한 시기(r.sb: 시작, 끝, 이름 아래 글, 색, 상위 나라, 관계)에는 상위 나라의 색을 쓴다
HB.palOf=r=>r.sb&&r.sb[3]!=null?r.sb[3]:r.ph&&r.ph[4]!=null?r.ph[4]:C.pol[r.i].pal;HB.grp=r=>r.sb&&r.sb[4]>=0?r.sb[4]:r.i;
HB.flags=null;HB.flagAt=(p,y)=>{const f=p.fl&&p.fl.find(f=>f[0]<=y&&f[1]>=y);return f&&HB.flags&&HB.flags[f[2]]?f[2]:null};HB.flagUrl=id=>'data:image/webp;base64,'+HB.flags[id][0];const FI={};HB.flagImg=id=>{if(HB.flags[id][4])return null;const o=FI[id];if(o)return o.b;const c=FI[id]={b:null},im=new Image();im.src=HB.flagUrl(id);im.decode().then(()=>createImageBitmap(im)).then(b=>{c.b=b;HB.dirty('lab')}).catch(()=>{});return null};HB.flagsReady=()=>{if(HB.dirty)HB.dirty('lab');if(HB.S.sel&&HB.cardDraw)HB.cardDraw()};
for(const p of C.pol)p.recs.sort((a,b)=>a.a-b.a);
const trace=(P,ring,get)=>{let first=true;for(const a of ring){const c=get(a<0?~a:a);if(a<0)for(let k=c.length-2;k>=0;k-=2){if(first){P.moveTo(c[k],c[k+1]);first=false}else P.lineTo(c[k],c[k+1])}else for(let k=0;k<c.length;k+=2){if(first){P.moveTo(c[k],c[k+1]);first=false}else P.lineTo(c[k],c[k+1])}}};
HB.pathM=(r,l=3)=>{const m=r.pm||(r.pm=[]);if(m[l])return m[l];const P=new Path2D(),get=a=>HB.arcM(a,l);for(const p of r.ps)for(const g of p)trace(P,g,get);if(r.isl)landL.add(P.i=new Path2D(),r.isl,l);return m[l]=P};
const LM=[[],[],[],[]],lineP=(i,l)=>{if(LM[l][i])return LM[l][i];const f=inl[i],o=[];if(f===1)o.push(HB.arcM(i,l));else if(f){const a=HB.arcM(i,3);for(let k=0;k<f.length;k+=2)o.push(simp(a.slice(f[k]*2,f[k+1]*2+2),TOL[l]))}return LM[l][i]=o};
// ── 조각 그림용 도형: 상자 b=[x0,y0,x1,y1] 안에 드는 만큼만 잘라 낸다. 화면 밖까지 이어진 긴 선을 그래픽카드가 다 칠하면 한 번에 0.3초씩 멈추기 때문이다
// l: 0~3 은 평면도의 확대 단계(지도 단위 U), 4 는 지구본에 입히는 그림(경도와 위도)
let bA=new Float32Array(1<<17),bB=new Float32Array(1<<17);const room=n=>{if(bA.length<n){const o=new Float32Array(n*2);o.set(bA);bA=o}if(bB.length<n)bB=new Float32Array(n*2)};
const boxG=(b,l)=>l===4?b:[HB.mx(b[0])*U,HB.my(b[3])*U,HB.mx(b[2])*U,HB.my(b[1])*U],off=(q,b)=>q[2]<b[0]||q[0]>b[2]||q[3]<b[1]||q[1]>b[3],within=(q,b)=>q[0]>=b[0]&&q[2]<=b[2]&&q[1]>=b[1]&&q[3]<=b[3];
const half=(n,ax,v,sg)=>{room(n*2+8);let m=0,px=bA[n-2],py=bA[n-1],pi=((ax?py:px)-v)*sg>=0;for(let i=0;i<n;i+=2){const x=bA[i],y=bA[i+1],q=((ax?y:x)-v)*sg>=0;if(q!==pi){const t=ax?(v-py)/(y-py):(v-px)/(x-px);bB[m++]=ax?px+t*(x-px):v;bB[m++]=ax?v:py+t*(y-py)}if(q){bB[m++]=x;bB[m++]=y}px=x;py=y;pi=q}const c=bA;bA=bB;bB=c;return m};
// 크게 확대하면 선의 모서리를 둥글린다. 자료의 점 사이가 벌어져 각져 보이기 때문이다. 토막이 만나는 자리는 점이 두 번 들어 있어 그대로 두고, 그래서 이웃 나라 사이에 틈이 생기지 않는다
let DM=0,SK=0;HB.soft=k=>{DM=k*U>55000?Math.min(.045,16/k):0;SK=1.2/k};
const bend=(P,ax,ay,bx,by,cx,cy)=>{const ux=ax-bx,uy=ay-by,vx=cx-bx,vy=cy-by,l=Math.hypot(ux,uy),m=Math.hypot(vx,vy),d=Math.min(l/2,DM),e=Math.min(m/2,DM);if(!l||!m||d<SK&&e<SK){if(P)P.lineTo(bx,by);return 0}const x0=bx+ux/l*d,y0=by+uy/l*d,x1=bx+vx/m*e,y1=by+vy/m*e;if(P){P.lineTo(x0,y0);P.quadraticCurveTo(bx,by,x1,y1);return 0}return (d+e-Math.hypot(x1-x0,y1-y0))*2/3};
const loop=(P,a,n)=>{const X=(a[0]+a[2])/2,Y=(a[1]+a[3])/2;P.moveTo(X,Y);for(let k=2;k<n;k+=2){const j=k+2<n?k+2:0;bend(P,a[k-2],a[k-1],a[k],a[k+1],a[j],a[j+1])}bend(P,a[n-2],a[n-1],a[0],a[1],a[2],a[3]);P.lineTo(X,Y)};
// 경도 180도에서 잘린 단면(러시아, 브랑겔섬, 피지, 남극)은 바닷가도 국경도 아니다. 단면을 지도 밖으로 밀어내 거기에 선이나 진한 띠가 생기지 않게 한다
let SE=[0,U];const edgeQ=l=>{SE=l===4?[-180,180]:[0,U]},SQ=1e-3,onSeam=q=>q[0]<=SE[0]+SQ||q[2]>=SE[1]-SQ,seam=(n,b)=>{const w=b[2]-b[0],sd=x=>x<=SE[0]+SQ?-1:x>=SE[1]-SQ?1:0;room(n*3+8);let m=0;for(let i=0;i<n;i+=2){const x=bA[i],y=bA[i+1],s=sd(x);if(!s){bB[m++]=x;bB[m++]=y;continue}const p=sd(bA[(i||n)-2])===s,e=sd(bA[i+2<n?i+2:0])===s;if(!p){bB[m++]=x;bB[m++]=y}if(p||e){bB[m++]=x+s*w;bB[m++]=y}if(!e&&p){bB[m++]=x;bB[m++]=y}}const c=bA;bA=bB;bB=c;return m};
const cutA=(P,n,q,b)=>{if(q[0]<b[0])n=half(n,0,b[0],1);if(n&&q[2]>b[2])n=half(n,0,b[2],-1);if(n&&q[1]<b[1])n=half(n,1,b[1],1);if(n&&q[3]>b[3])n=half(n,1,b[3],-1);if(n<6)return;if(onSeam(q))n=seam(n,b);if(DM){loop(P,bA,n);P.n=1;return}P.moveTo(bA[0],bA[1]);for(let k=2;k<n;k+=2)P.lineTo(bA[k],bA[k+1]);P.lineTo(bA[0],bA[1]);P.n=1};
const putR=(P,a,q,b)=>{if(within(q,b)&&!onSeam(q)){if(DM&&a.length>5)loop(P,a,a.length);else{lineTo(P,a);P.lineTo(a[0],a[1])}P.n=1}else{room(a.length);bA.set(a);cutA(P,a.length,q,b)}};
// 나라 하나의 도형. 섬은 P.i 에 따로 담는다
HB.polC=(r,l,b)=>{edgeQ(l);const R=r.rg||(r.rg=r.ps.flat().map(g=>{const q=[999,999,-999,-999];for(const a of g){const c=abb[a<0?~a:a];if(c[0]<q[0])q[0]=c[0];if(c[1]<q[1])q[1]=c[1];if(c[2]>q[2])q[2]=c[2];if(c[3]>q[3])q[3]=c[3]}return {g,m:boxG(q,0),e:q}}));const P=new Path2D();
 for(const o of R){const q=l===4?o.e:o.m;if(off(q,b))continue;let n=0;for(const a of o.g){const i=a<0?~a:a,c=l===4?arcE(i):HB.arcM(i,l),m=c.length;room(n+m);if(a<0)for(let k=m-2;k>=0;k-=2){bA[n++]=c[k];bA[n++]=c[k+1]}else{bA.set(c,n);n+=m}}cutA(P,n,q,b)}
 if(r.isl)landL.isl(P.i=new Path2D(),r.isl,l,b);return P};
HB.boxM=r=>r.mb||(r.mb=boxG(r.bx,0));HB.off=off;
// 국경선: 상자에 걸친 선분만 P 에 더한다. dash 면 점선 무늬가 조각 사이에서 어긋나지 않게 시작점까지의 길이도 준다
const abM=[];HB.lineC=(P,i,l,b,dash)=>{const q=abM[i]||(abM[i]=boxG(abb[i],0));if(off(q,b))return;const all=within(q,b);for(const a of lineP(i,l)){if(all&&!dash&&!DM){lineTo(P,a);continue}runs(P,a,b,dash)}};
const runs=(P,a,b,dash)=>{let on=false,d=0,R=P;for(let k=2;k<a.length;k+=2){const x=a[k-2],y=a[k-1],X=a[k],Y=a[k+1];if(X<b[0]&&x<b[0]||X>b[2]&&x>b[2]||Y<b[1]&&y<b[1]||Y>b[3]&&y>b[3])on=false;else{if(!on){if(dash)P.push([R=new Path2D(),d]);R.moveTo(x,y);on=true}if(DM&&k+2<a.length)bend(R,x,y,X,Y,a[k+2],a[k+3]);else R.lineTo(X,Y)}if(dash){d+=Math.hypot(X-x,Y-y);if(DM&&k+2<a.length)d-=bend(null,x,y,X,Y,a[k+2],a[k+3])}}};
// 바탕 (해안선, 강, 호수)
const ll=HB.base;const rings=l=>{const o=[];for(const p of l)for(const r of p)o.push(dec(r));return o},lineTo=(P,a)=>{P.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)P.lineTo(a[k],a[k+1])};
// closePath 는 큰 경로에서 아주 느려서 시작점으로 잇는다
const ringP=(P,a,min)=>{if(min){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<a.length;k+=2){if(a[k]<x0)x0=a[k];if(a[k]>x1)x1=a[k];if(a[k+1]<y0)y0=a[k+1];if(a[k+1]>y1)y1=a[k+1]}if(x1-x0<min&&y1-y0<min)return}lineTo(P,a);P.lineTo(a[0],a[1])};
const bbOf=a=>{const o=[1e9,1e9,-1e9,-1e9];for(let k=0;k<a.length;k+=2){const x=a[k],y=a[k+1];if(x<o[0])o[0]=x;if(x>o[2])o[2]=x;if(y<o[1])o[1]=y;if(y>o[3])o[3]=y}return o};
const layer=R=>{const M=R.map(toM),bE=R.map(bbOf),bM=M.map(bbOf),c=[],q=[[],[],[],[],[]],ring=(k,l)=>q[l][k]||(q[l][k]=l===4?simp(R[k],ET):simp(M[k],TOL[l]));const one=(P,k,l,b)=>{const v=(l===4?bE:bM)[k];if(off(v,b))return;const t=(l===4?ET:TOL[l])*2;if(v[2]-v[0]<t&&v[3]-v[1]<t)return;putR(P,ring(k,l),v,b)};const f=l=>{if(c[l])return c[l];const P=new Path2D();for(let k=0;k<M.length;k++)ringP(P,ring(k,l),TOL[l]*2);return c[l]=P};f.add=(P,isl,l)=>{for(const i of isl)for(let k=LI[i][0];k<LI[i][1];k++)ringP(P,ring(k,l),TOL[l]*2)};f.cut=(l,b)=>{edgeQ(l);const P=new Path2D();for(let k=0;k<M.length;k++)one(P,k,l,b);return P};f.isl=(P,isl,l,b)=>{edgeQ(l);for(const i of isl)for(let k=LI[i][0];k<LI[i][1];k++)one(P,k,l,b)};return f};
// 지구본에서 테두리를 그을 섬 (아주 작은 것은 뺀다)
const IV=[];HB.islV=i=>{if(IV[i]!==undefined)return IV[i];const b=LB[i];return IV[i]=b[2]-b[0]<.25&&b[3]-b[1]<.25?null:toV(simp(LR[LI[i][0]],ET))};
const KR=rings(ll.lakes),landL=layer(LR);HB.landM=landL;HB.lakeM=layer(KR);HB.landC=landL.cut;HB.lakeC=HB.lakeM.cut;HB.landE=new Path2D();for(const a of LR)ringP(HB.landE,simp(a,ET),ET*2);HB.lakeE=new Path2D();for(const a of KR)ringP(HB.lakeE,simp(a,ET),ET*2);
const RV=ll.rivers.map(([rk,l])=>[rk,dec(l)]);HB.rivV=RV.filter(r=>r[0]<=4).map(([rk,a])=>[rk,toV(simp(a,ET))]);const RM=RV.map(([rk,a])=>[rk,toM(a)]),RC=[];RB=RM.map(r=>bbOf(r[1]));HB.rivC=(l,b)=>{const c=RC[l]||(RC[l]=[]),o={};for(let k=0;k<RM.length;k++){if(off(RB[k],b))continue;const a=c[k]||(c[k]=simp(RM[k][1],TOL[l])),P=o[RM[k][0]]||(o[RM[k][0]]=new Path2D());if(within(RB[k],b)&&!DM)lineTo(P,a);else runs(P,a,b)}return Object.entries(o)};
// 운하: [개통한 해, 선, 호수]
const CN=(ll.can||[]).map(([y,l,k])=>({y,l:l.map(dec),k:k.map(dec)}));HB.canV=CN.map(c=>[c.y,c.l.map(toV)]);HB.canN=()=>CN.filter(c=>c.y<=HB.y).length;
HB.canM=()=>CN.filter(c=>c.y<=HB.y).map(c=>{if(!c.P){c.P=new Path2D();c.K=new Path2D();for(const a of c.l)lineTo(c.P,toM(a));for(const a of c.k)ringP(c.K,toM(a))}return c});
// 옛 호수(아랄해): 그해의 물가 모양. 없는 해에는 오늘날 호수만 보인다
const OL=(ll.old||[]).map(([a,b,R])=>({a,b,R:R.map(dec)}));HB.old=()=>{const o=OL.find(o=>o.a<=HB.y&&o.b>=HB.y);if(o&&!o.M){o.M=new Path2D();o.E=new Path2D();o.e=bbOf(o.R.flatMap(r=>[...bbOf(r)]));o.m=boxG(o.e,0);for(const r of o.R){ringP(o.M,toM(r));ringP(o.E,r)}}return o};HB.oldK=()=>{const o=OL.findIndex(o=>o.a<=HB.y&&o.b>=HB.y);return o};
HB.base=null;
// 지금 연도에 있는 나라 (넓은 나라부터)
HB.activeAt=y=>HB.recs.filter(r=>r.a<=y&&r.b>=y).sort((a,b)=>b.s-a.s);
HB.setT=(t,quiet)=>{t=HB.clamp(Math.round(t),HB.T0,HB.T1);if(t===HB.S.t&&HB.act)return;HB.S.t=t;HB.y=HB.t2y(t);HB.act=HB.activeAt(HB.y);HB.actKey=HB.act.map(r=>r.id).join();HB.civ=C.civ.filter(c=>c.a<=HB.y&&c.b>=HB.y);
 const w=HB.y<-600?25:HB.y<500?6:HB.y<1500?3:HB.y<1800?1:0;HB.evs=C.ev.filter(e=>Math.abs(HB.y2t(e.y)-t)<=w).sort((a,b)=>Math.abs(a.y-HB.y)-Math.abs(b.y-HB.y)||b.i-a.i);
 HB.dirty('year')};
// 본국 이름으로 칠하지만 멀리 떨어진 땅(하와이 등): of 나라 번호들, a~b, n 이름, x,y 자리, r 반지름(도), t 이름 아래 글, d 설명
const PT=C.part||[];HB.partAt=(r,lon,lat)=>{const k=Math.cos(lat*Math.PI/180);return PT.find(g=>g.a<=HB.y&&g.b>=HB.y&&g.of.includes(r.i)&&Math.hypot((((g.x-lon)%360+540)%360-180)*k,g.y-lat)<=g.r)||null};HB.parts=()=>PT.filter(g=>g.a<=HB.y&&g.b>=HB.y);
HB.recOf=i=>HB.act.find(r=>r.i===i);
// 어느 나라 땅인가
const inL=(r,x,y)=>{for(const i of r.isl){const b=LB[i];if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;let c=false;for(let k=LI[i][0];k<LI[i][1];k++){const q=LR[k],n=q.length;for(let j=0,h=n-2;j<n;h=j,j+=2)if((q[h+1]>y)!==(q[j+1]>y)&&x<(q[j]-q[h])*(y-q[h+1])/(q[j+1]-q[h+1])+q[h])c=!c}if(c)return true}return false};
const inRec=(r,x,y)=>{if(r.isl&&inL(r,x,y))return true;let c=false;for(const p of r.ps)for(const g of p)for(const a of g){const i=a<0?~a:a,z=abb[i];if(y<z[1]||y>z[3]||x>z[2])continue;const q=AL[i];for(let k=2;k<q.length;k+=2){const x1=q[k-2],y1=q[k-1],x2=q[k],y2=q[k+1];if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)c=!c}}return c};
HB.inRec=inRec;HB.at=(lon,lat)=>{for(let k=HB.act.length-1;k>=0;k--){const r=HB.act[k],b=r.bx;if(lon<b[0]||lon>b[2]||lat<b[1]||lat>b[3])continue;if(inRec(r,lon,lat))return r}return null};
// 그 해의 수도
HB.capAt=(p,y)=>{if(!p.c)return null;const has=c=>c[0]!=null||c[1]!=null;const d=p.c.find(c=>has(c)&&(c[0]??-9999)<=y&&(c[1]??9999)>=y);if(d)return d;const u=p.c.find(c=>!has(c));if(u)return u;
 // 적힌 때가 아니면 30년 안의 가장 가까운 도읍만. 더 멀면 모르는 것이니 적지 않는다
 const g=c=>c[0]!=null&&y<c[0]?c[0]-y:y-(c[1]??y);let b=null;for(const c of p.c)if(!b||g(c)<=g(b))b=c;return b&&g(b)<=30?b:null};
HB.era=y=>{const w=y<-3000?'문명의 새벽':y<-800?'고대 문명':y<476?'고대':y<1453?'중세':y<1789?'근세':y<1945?'근대':'현대';
 const k=y<-1500?'신석기 시대':y<-400?'청동기 시대':y<-108?'고조선':y<300?'원삼국 시대':y<676?'삼국 시대':y<918?(y<698?'통일신라':y<892?'남북국 시대':'후삼국 시대'):y<936?'후삼국 시대':y<1392?(y>1269&&y<1357?'고려(원 간섭기)':'고려'):y<1897?'조선':y<1910?'대한제국':y<1945?'일제 강점기':'현대';return `세계사 ${w}, 한국사 ${k}`};
}
