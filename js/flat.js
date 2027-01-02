// 평면도 (캔버스): 지형 타일, 나라 색, 강, 국경
// 지도를 512픽셀 조각으로 나눠 그려 두고 옮긴다. 움직이는 동안에는 새로 드러나는 조각만, 연도가 바뀌면 나라가 바뀐 조각만 다시 그린다
{const S=HB.S,U=HB.U,cv=HB.$('map'),x=cv.getContext('2d',{alpha:false});
const SEA='#4c8d9b',TOP=1024,LH=10752,TS=512,PAD=36;const mkC=HB.mkC;
// 7단계부터는 있는 조각만(data/detail.js) 부르고, 너무 많이 쌓이면 오래 안 쓴 것부터 버린다
const FN={};for(const k in HB.fine||{})FN[k]=new Set(HB.fine[k]);let nu=0;const CAP=110;
HB.need=k=>{let t=HB.tiles[k];if(!t){t=HB.tiles[k]={};const s=document.createElement('script');s.src='data/terrain/'+k+'.js';s.onload=()=>s.remove();s.onerror=()=>{t.bad=1;s.remove();HB.tileN++;HB.dirty('map')};document.body.append(s);if(+k.split('_')[0]>6){t.f=1;const l=Object.entries(HB.tiles).filter(e=>e[1].f&&e[1].im);if(l.length>CAP)for(const [q,o] of l.sort((a,b)=>a[1].u-b[1].u).slice(0,l.length-CAP+20)){o.im.close&&o.im.close();delete HB.tiles[q]}}}t.u=++nu;return t.im};
// L: 지금 배율의 조각들, O: 바로 앞 배율(새 조각이 다 될 때까지 밑에 깐다), N: 확대를 멈춘 뒤 만드는 중인 조각들, Z: 세계 전체를 작게 그려 둔 밑그림
let L=null,O=null,N=null,Z=null,ep=0,ek='',opt='',ck='',use=0,lx=0,ly=0,lk=0,kt=0;HB.tileN=0;
// 배율이 그대로면 화면 픽셀에 딱 맞춰 그림이 흐려지지 않게 한다
HB.fv=()=>{const f=S.flat,r=devicePixelRatio||1,a=innerWidth/2-f.x*f.k,b=(innerHeight-HB.foot())/2-f.y*f.k,z=L&&L.k===f.k;return {w:innerWidth,h:innerHeight,k:f.k,ox:z?Math.round(a*r)/r:a,oy:z?Math.round(b*r)/r:b}};
HB.fp=(lon,lat)=>{const v=HB.v;let X=HB.mx(lon)*v.k+v.ox;const c=v.w/2;if(X-c>v.k/2)X-=v.k;else if(c-X>v.k/2)X+=v.k;return [X,HB.my(lat)*v.k+v.oy,1]};
HB.fu=(X,Y)=>{const v=HB.v;let l=HB.ilon((X-v.ox)/v.k);l=((l+540)%360+360)%360-180;return [l,HB.ilat((Y-v.oy)/v.k)]};
HB.vis=r=>{const v=HB.v,a=(HB.mx(r.bx[0]))*v.k+v.ox,b=(HB.mx(r.bx[2]))*v.k+v.ox,t=HB.my(r.bx[3])*v.k+v.oy,d=HB.my(r.bx[1])*v.k+v.oy;if(d<0||t>v.h)return false;for(const n of [-1,0,1])if(b+n*v.k>0&&a+n*v.k<v.w)return true;return false};
// 보이는 범위(지도 단위). 테두리를 화면 안쪽만 그을 때 쓴다
HB.viewBox=(n,pad=60)=>{const v=HB.v,s=v.k/U,o=v.ox+n*v.k;return [(-pad-o)/s,(-pad-v.oy)/s,(v.w+pad-o)/s,(v.h+pad-v.oy)/s]};
// 나라 색 칠하기 (지구본에 입히는 그림도 같이 쓴다). k: 단위당 픽셀, bw: 안쪽 띠 굵기
HB.paintPol=(...a)=>{for(const _ of paintG(...a));};
const paintG=function*(q,list,path,land,k,bw){const chalk=S.skin==='chalk',f=S.lay.fill/100*(chalk?.62:1),pal=chalk?HB.CH:HB.PAL;if(!(f>0))return;
 for(const r of list){yield;const P=path(r),col=pal[HB.palOf(r)];
  // 섬(P.i)은 따로 칠한다. 육지 도형과 겹친 곳이 서로 지우지 않게 한다
  for(const p of P.i?[P,P.i]:[P]){if(!p.n)continue;q.globalCompositeOperation='destination-out';q.globalAlpha=1;q.fill(p,'evenodd');q.globalCompositeOperation='source-over';q.globalAlpha=f;q.fillStyle=col;q.fill(p,'evenodd');
   q.save();q.clip(p,'evenodd');q.globalAlpha=Math.min(.95,f*1.05+.1);q.strokeStyle=col;q.lineWidth=bw*2/k;q.lineJoin='round';q.stroke(p);q.restore()}}
 q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.fillStyle='#000';q.fill(land,'evenodd');q.globalCompositeOperation='source-over'};
// 지형 그림. 아직 못 받은 것은 ms에 적는다. x가 없으면 부르기만 한다
const relief=(x,lv,K,ox,oy,ms)=>{const W=256<<lv,q=2**(lv-6),H=LH*q,s=K/W,Y=oy+TOP*q*s,fn=lv>6?FN[lv]:null,nx=Math.ceil(W/1024),ny=Math.ceil(H/1024);if(lv>6&&!fn)return;const a0=Math.max(0,Math.floor(-Y/s/1024)),a1=Math.min(ny,Math.floor((TS-Y)/s/1024)+1),b0=Math.max(0,Math.floor(-ox/s/1024)),b1=Math.min(nx,Math.floor((TS-ox)/s/1024)+1);for(let ty=a0;ty<a1;ty++){const y0=Math.round(Y+ty*1024*s),y1=Math.round(Y+Math.min(H,(ty+1)*1024)*s);if(y1<0||y0>TS)continue;for(let tx=b0;tx<b1;tx++){if(fn&&!fn.has(tx+ty*2048))continue;const x0=Math.round(ox+tx*1024*s),x1=Math.round(ox+Math.min(W,(tx+1)*1024)*s);if(x1<0||x0>TS)continue;const key=`${lv}_${tx}_${ty}`,im=HB.need(key);if(im){if(x)x.drawImage(im,x0,y0,x1-x0,y1-y0)}else if(!HB.tiles[key].bad)ms.push(key)}}};
const [nz,nq]=mkC(256,256);{const d=nq.createImageData(256,256);for(let i=0;i<65536;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=255;d.data[i*4+3]=Math.random()*13}nq.putImageData(d,0,0)}let noise=null;
// ── 조각 하나 그리기
const A=[...mkC(TS,TS,{alpha:false}),...mkC(TS,TS)],B=[...mkC(TS,TS,{alpha:false}),...mkC(TS,TS)];// A: 바로 그릴 때, B: 나눠 그릴 때
const lvs=K=>{const lv=HB.clamp(Math.ceil(Math.log2(K*.72/256)),3,10);return (lv<7?[...new Set([3,lv-1,lv])]:[3,6,7,8,9,10].filter(v=>v<=lv)).filter(v=>v>2)};
// 조각에 쓸 지형을 미리 부른다. 다 와 있으면 true
const ask=(G,i,j)=>{if(S.skin!=='atlas'||!S.lay.relief)return true;const m=[];copies(G,i,j,(o,oy)=>{for(const v of lvs(G.K))relief(null,v,G.K,o,oy,m)});return !m.length};
const copies=(G,i,j,f)=>{const s=G.K/U,oy=-j*TS;for(const n of [-1,0,1]){const o=n*G.K-i*TS;if(o>TS+PAD||o+G.K<-PAD)continue;f(o,oy,[(-PAD-o)/s,(-PAD-oy)/s,(TS+PAD-o)/s,(TS+PAD-oy)/s],n)}};
const inBox=b=>HB.act.filter(r=>!HB.off(HB.boxM(r),b));
const sigOf=(G,i,j)=>{let s=opt;copies(G,i,j,(o,oy,b)=>{s+='/';for(const r of inBox(b))s+=r.id+':'+HB.palOf(r)+','});return s};
const draw=function*(G,i,j,[tc,x,pc,px]){const K=G.K,r=G.r,k=K/U,l=HB.lod(K),atlas=S.skin==='atlas',chalk=S.skin==='chalk',rel=atlas&&S.lay.relief,wat=atlas?'#5fa3ad':chalk?'#1b3a32':'#e6eff1',edge=atlas?'rgba(24,86,102,.55)':chalk?'rgba(225,240,232,.5)':'#7a8c91';const miss=[];let any=false;
 const tr=(c,o,oy)=>c.setTransform(k,0,0,k,o,oy);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.setLineDash([]);x.fillStyle=rel?SEA:atlas?'#86bcc0':chalk?'#1b3a32':'#e6eff1';x.fillRect(0,0,TS,TS);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 px.setTransform(1,0,0,1,0,0);px.globalCompositeOperation='source-over';px.globalAlpha=1;px.clearRect(0,0,TS,TS);
 // 지도 한 벌의 양 끝(경도 180도)을 화면 픽셀에 딱 맞춰 자른다. 그래야 이웃한 벌과 맞닿은 자리에 틈이 비치지 않는다
 const ends=(c,o)=>{c.setTransform(1,0,0,1,0,0);c.beginPath();const a=Math.round(o);c.rect(a,-PAD,Math.round(o+K)-a,TS+PAD*2);c.clip()};
 const C=[];copies(G,i,j,(o,oy,b)=>C.push([o,oy,b,HB.landC(l,b)]));
 if(rel)for(const v of lvs(K)){yield;for(const [o,oy] of C)relief(x,v,K,o,oy,miss)}
 for(const [o,oy,b,land] of C){tr(x,o,oy);if(!land.n)continue;if(!rel){x.save();ends(x,o);tr(x,o,oy);x.fillStyle=atlas?'#e8e0c8':chalk?'#284b41':'#ffffff';x.fill(land,'evenodd');x.restore()}else if(b[3]>U*.79){x.save();x.beginPath();x.rect(0,U*.79,U,U*.21);x.clip();x.fillStyle='#eef3f5';x.fill(land,'evenodd');x.restore()}
  // 나라 색
  any=true;tr(px,o,oy);px.save();ends(px,o);tr(px,o,oy);yield*paintG(px,inBox(b),q=>HB.polC(q,l,b),land,k,HB.clamp(9*Math.min(1.5,Math.max(.62,Math.log2(K/r/900)/3.4))*r,2.5,20));px.restore()}
 yield;if(any){x.setTransform(1,0,0,1,0,0);x.drawImage(pc,0,0)}
 for(const [o,oy,b,land] of C){tr(x,o,oy);x.lineJoin='round';
  if(S.lay.water){const lake=HB.lakeC(l,b),z=Math.log2(K/r/1000);if(lake.n){x.fillStyle=wat;x.fill(lake,'evenodd');x.strokeStyle=edge;x.lineWidth=.7*r/k;x.stroke(lake)}
   x.lineCap='round';yield;for(const [rk,P] of HB.rivC(l,b)){const q=+rk;if(q>2.6+z*1.15&&q<7||q>=7&&z<4.2)continue;const w=HB.clamp((z*.62+1.9-Math.min(q,6)*.33),.55,5);if(atlas){x.strokeStyle='rgba(18,78,98,.34)';x.lineWidth=(w+1.5)*r/k;x.stroke(P)}x.strokeStyle=atlas?'#4b9db4':chalk?'rgba(150,205,225,.75)':'#5d9fb8';x.lineWidth=w*r/k;x.stroke(P)}
   const od=HB.old();if(od&&!HB.off(od.m,b)){x.fillStyle=wat;x.fill(od.M,'evenodd');x.strokeStyle=edge;x.lineWidth=.7*r/k;x.stroke(od.M)}
   if(z>1)for(const c of HB.canM()){const w=HB.clamp(z*.62,1.1,4);if(z>3){x.fillStyle=wat;x.fill(c.K,'evenodd');x.strokeStyle=edge;x.lineWidth=.7*r/k;x.stroke(c.K)}if(atlas){x.strokeStyle='rgba(12,60,84,.6)';x.lineWidth=(w+1.6)*r/k;x.stroke(c.P)}x.strokeStyle=atlas?'#57b4d0':chalk?'rgba(150,205,225,.95)':'#3f86a4';x.lineWidth=w*r/k;x.stroke(c.P)}}
  yield;if(land.n){x.strokeStyle=atlas?'rgba(20,70,84,.6)':chalk?'rgba(236,244,238,.85)':'#39474b';x.lineWidth=(atlas?.9:1.3)*r/k;x.save();ends(x,o);tr(x,o,oy);x.stroke(land);x.restore()}
  yield;if(S.lay.line){x.lineCap='round';const P=new Path2D(),Q=[],w=HB.clamp(Math.log2(K/r/700)*.42,.7,2.1);for(const [a,d] of HB.edges(inBox(b)))d?HB.lineC(Q,a,l,b,true):chalk?HB.lineC(Q.c||(Q.c=[]),a,l,b,true):HB.lineC(P,a,l,b);
   if(atlas){x.strokeStyle='rgba(44,20,8,.4)';x.lineWidth=(w+1.5)*r/k;x.stroke(P)}x.strokeStyle=atlas?'#fff':chalk?'rgba(255,255,255,.8)':'#5b6a6e';x.lineWidth=w*r/k;x.stroke(P);
   const ds=(l,d)=>{x.setLineDash(d);for(const [p,n] of l){x.lineDashOffset=n;x.stroke(p)}};if(Q.c)ds(Q.c,[7*r/k,5*r/k]);if(Q.length){x.lineCap='butt';x.lineWidth=w*.85*r/k;ds(Q,[w*2.4*r/k,w*2.6*r/k])}x.setLineDash([]);x.lineDashOffset=0}}
 if(chalk){x.setTransform(1,0,0,1,0,0);x.fillStyle=noise||(noise=x.createPattern(nz,'repeat'));x.fillRect(0,0,TS,TS)}
 return miss};
// ── 조각 묶음
const layer=(k,r)=>({k,r,K:k*r,T:new Map()}),drop=G=>{if(G)for(const t of G.T.values())t.im.close&&t.im.close();if(G)G.T.clear()};
const here=k=>{const q=HB.tiles[k];return !q||q.im||q.bad};let mv=false;/* 움직이는 중에는 지형이 다 왔을 때만 다시 그린다 */
// soft: 나라 색만 맞으면 지형이 아직 거칠어도 된다
const get=(G,i,j,soft)=>{const t=G.T.get(i+j*4096);if(!t)return null;t.u=++use;if(t.ep!==ep){if(sigOf(G,i,j)!==t.sig)return null;t.ep=ep}return !soft&&t.m.length&&(mv?t.m.every(here):t.m.some(here))?null:t};
// 조각 하나를 조금씩 그린다. ms 를 다 쓰면 멈추고, 다 그렸으면 true
let pj=null;const run=(o,ms)=>{const t=performance.now();let d;HB.soft(o.G.K/U);try{do d=o.g.next();while(!d.done&&performance.now()-t<ms)}finally{HB.soft(0)}if(!d.done) return false;
 const {G,id}=o,p=G.T.get(id),tc=o.c[0];if(p&&p.im.close)p.im.close();let im;if(tc.transferToImageBitmap)im=tc.transferToImageBitmap();else{im=p?p.im:Object.assign(document.createElement('canvas'),{width:TS,height:TS});im.getContext('2d',{alpha:false}).drawImage(tc,0,0)}G.T.set(id,{im,ep:o.ep,sig:o.sig,m:d.value,u:++use});HB.made=(HB.made||0)+1;return true};
const job=(G,i,j,c)=>({G,id:i+j*4096,ep,sig:sigOf(G,i,j),c,g:draw(G,i,j,c)});
const make=(G,i,j)=>{if(pj&&pj.G===G&&pj.ep===ep&&pj.id===i+j*4096){run(pj,1e9);pj=null}else run(job(G,i,j,A),1e9)};
// 화면(양옆으로 a~b 조각 더)에 걸친 조각 [i, j, 놓을 자리]
const area=(G,v,l=0,t=0,rt=0,b=0)=>{const r=G.r,q=v.k*r/G.K,W=v.w*r,H=v.h*r,oy=v.oy*r,z=q*TS,o=[],m=Math.ceil(G.K/TS)-1,f=q===1?Math.round:n=>n,j0=Math.max(0,Math.floor(-oy/z)-t),j1=Math.min(m,Math.ceil((H-oy)/z)-1+b);for(const n of [-1,0,1]){const ox=f((v.ox+n*v.k)*r);const i0=Math.max(0,Math.floor(-ox/z)-l),i1=Math.min(m,Math.ceil((W-ox)/z)-1+rt);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)o.push([i,j,Math.round(ox+i*z),Math.round(oy+j*z),Math.round(ox+(i+1)*z),Math.round(oy+(j+1)*z)])}return o};
const lack=(G,v,...m)=>area(G,v,...m).filter(a=>!get(G,a[0],a[1])),bare=(G,v)=>area(G,v).filter(a=>!get(G,a[0],a[1],1));
// 움직이는 중에 화면에 새로 들어온 조각을 바로 채운다
const quick=(G,v)=>{const l=bare(G,v),t0=performance.now();let c=0;for(const [i,j] of l){if(c>2||c&&performance.now()-t0>5)break;if(!get(G,i,j,1)){make(G,i,j);c++}}return Math.max(0,l.length-c)};
// 가는 쪽 조각과 지형이 새로 온 조각을 한 프레임에 몇 ms씩 나눠 그린다
const ahead=(G,v,dx,dy)=>{if(pj&&(pj.G!==G||pj.ep!==ep))pj=null;if(!pj){const e=n=>[dx>0?n:0,dy>0?n:0,dx<0?n:0,dy<0?n:0];let l=[];if(dx||dy){for(const [i,j] of area(G,v,...e(2)))ask(G,i,j);l=lack(G,v,...e(1))}if(!l.length)l=lack(G,v);const q=l.find(a=>ask(G,a[0],a[1]))||l[0];if(!q)return;pj=job(G,q[0],q[1],B)}if(run(pj,3))pj=null};
const fill=(G,v,n,...m)=>{const cx=v.w*G.r/2,cy=v.h*G.r/2,l=lack(G,v,...m).sort((a,b)=>Math.hypot(a[2]-cx,a[3]-cy)-Math.hypot(b[2]-cx,b[3]-cy));let c=0;for(const [i,j] of l){if(c>=n)break;if(!get(G,i,j)){make(G,i,j);c++}}return Math.max(0,l.length-c)};
const trim=(G,v)=>{const cap=area(G,v).length*2.4+24;if(G.T.size<=cap)return;const l=[...G.T.entries()].sort((a,b)=>a[1].u-b[1].u);for(const [id,t] of l.slice(0,G.T.size-Math.floor(cap*.85))){t.im.close&&t.im.close();G.T.delete(id)}};
const put=(G,v)=>{for(const [i,j,a,b,c,d] of area(G,v)){const t=G.T.get(i+j*4096);if(t)x.drawImage(t.im,a,b,c-a,d-b)}};
const compose=(v,full)=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.imageSmoothingEnabled=true;if(!full){x.fillStyle=S.skin==='atlas'?S.lay.relief?SEA:'#86bcc0':S.skin==='chalk'?'#1b3a32':'#e6eff1';x.fillRect(0,0,cv.width,cv.height);if(Z)put(Z,v);if(O)put(O,v)}x.imageSmoothingEnabled=L.K!==v.k*L.r;put(L,v)};
const swap=G=>{if(O&&O!==G)drop(O);O=L;L=G;if(N&&N!==G)drop(N);N=null};
// fast: 움직이는 중, view: 자리나 배율이 바뀜, now: 기다리지 않고 다 그린다(그림 저장)
HB.flatDraw=(fast,view,now)=>{const r=devicePixelRatio||1;let v=HB.v=HB.fv();const W=Math.round(v.w*r),H=Math.round(v.h*r);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;ck=''}
 opt=[S.skin,S.lay.fill,S.lay.relief,S.lay.water,S.lay.line,HB.canN(),HB.oldK()].join();const key=opt+'|'+HB.actKey;if(key!==ek){ek=key;ep++}
 mv=!!fast&&!now;const pos=()=>[HB.tileN,v.ox,v.oy,v.k].join(),K=v.k*r,n=performance.now();if(L&&L.r!==r){drop(L);drop(O);drop(N);drop(Z);L=O=N=Z=null}
 if(v.k!==lk){lk=v.k;kt=n}const dx=v.ox-lx,dy=v.oy-ly;lx=v.ox;ly=v.oy;clearTimeout(it);
 if(!L){L=layer(v.k,r);v=HB.v=HB.fv()}
 if(fast&&view&&!now){HB.fxq=null;ck='';
  if(L.K!==K){const q=K/L.K;if(q>1.9||q<.6){swap(layer(v.k*(q<1?.82:1.2),r))}
   // 확대는 끝났는데 계속 옮기는 중: 지금 배율의 조각을 조금씩 만들어 바꾼다
   else if(n-kt>120){if(!N||N.K!==K){drop(N);N=layer(v.k,r)}if(!fill(N,v,2))swap(N)}}
  const md=HB.made,left=quick(L,v);if(!left){if(O&&L.K===K){drop(O);O=null}
   if(L.K===K&&HB.made===md)ahead(L,v,dx,dy)}
  trim(L,v);compose(v,!left);return}
 if(ck===ek+pos())return;const was=HB.fxq&&ck&&ck.endsWith(pos());
 if(L.K!==K){if(!N||N.K!==K){drop(N);N=layer(v.k,r)}
  // 확대를 멈춘 뒤에는 몇 프레임에 나눠 만들고, 다 되면 한꺼번에 바꾼다
  if(!now&&!was&&!lack(L,v).length&&fill(N,v,3)){compose(v,true);HB.dirty('map');return}
  swap(N);v=HB.v=HB.fv()}
 // 멈춘 뒤 지형만 거친 조각은 한 프레임에 하나씩 고친다
 if(!now&&!was&&!bare(L,v).length&&fill(L,v,1)>0){compose(v,true);HB.dirty('map');return}
 if(was)HB.snap(cv);HB.fxq=null;ck=ek+pos();fill(L,v,1e9);compose(v,true);drop(O);O=null;trim(L,v);it=setTimeout(idle,220)};
// 쉬는 동안: 화면 둘레 한 줄과 세계 전체 밑그림을 미리 그려 둔다
let it=0;const idle=()=>{if(S.mode!=='flat'||HB.busy&&HB.busy()||document.hidden||!L){it=setTimeout(idle,400);return}const v=HB.v;if(L.k===v.k&&fill(L,v,1,1,1,1,1)>0){it=setTimeout(idle,24);return}
 if(!Z||Z.r!==L.r){drop(Z);Z=layer(Math.min(1536,innerWidth)/L.r,L.r)}if(Z.K*1.4<L.K){const w={w:Z.k,h:Z.k*.8,k:Z.k,ox:0,oy:0};if(fill(Z,w,1)>0){it=setTimeout(idle,24);return}}if(HB.labWarm())it=setTimeout(idle,24)};
}
