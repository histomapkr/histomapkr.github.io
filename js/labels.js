// 이름표 층: 국경(지구본), 강조, 나라 이름, 수도, 문화, 사건, 산맥과 강 이름
{const S=HB.S,C=HB.content,cv=HB.$('lab'),mx0=cv.getContext('2d'),D=HB.D;HB.hits=[];let x=mx0,M=0;/* M: 화면 밖으로 더 그리는 폭 */
const SANS='Plex,"Noto Sans KR",sans-serif',SERIF=SANS;
let boxes=[];const hitBox=b=>boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]);
const free=(b,force)=>{if(!force&&hitBox(b))return false;boxes.push(b);return true};
const themes={atlas:{ink:'#1c1512',halo:null,M:['#3f1a05',null],P:['#4b2008',null],D:['#5a300a',null],B:['#163f20',null],R:['#07374b',null],S:['#e9f7f7','rgba(16,70,84,.5)'],I:['#163f20',null],T:['#07374b',null]},
 chalk:{ink:'#ffffff',halo:'rgba(18,44,37,.85)',M:['#f1c79c','rgba(18,44,37,.8)'],P:['#f1c79c','rgba(18,44,37,.8)'],D:['#f3dba0','rgba(18,44,37,.8)'],B:['#b7e2b4','rgba(18,44,37,.8)'],R:['#a9dbee','rgba(18,44,37,.8)'],S:['#9fc9d6','rgba(18,44,37,.6)'],I:['#b7e2b4','rgba(18,44,37,.8)'],T:['#a9dbee','rgba(18,44,37,.8)']},
 blank:{ink:'#16262a',halo:null,M:['#7a3d14',null],P:['#7a3d14',null],D:['#8a5a12',null],B:['#2c6a3a',null],R:['#1d6d8d',null],S:['#3a7084',null],I:['#2c6a3a',null],T:['#1d6d8d',null]}};
// 글자에 하얀 테두리를 두르지 않는다(2026-12-26 사용자). 대신 파랑, 보라, 자주처럼 어두운 땅에서는 흰 글자를 쓴다
const DK=new Set([1,3,8,13]),isDk=q=>S.skin==='atlas'&&S.lay.relief&&S.lay.fill>=30&&!!q&&DK.has(HB.palOf(q)),LT='#fffdf6',LH='rgba(24,16,40,.42)';
let dkK='';const dkM=new Map(),dkAt=(lo,la)=>{if(S.skin!=='atlas')return false;const k=HB.actKey;if(dkK!==k){dkK=k;dkM.clear()}const i=lo+','+la;let v=dkM.get(i);if(v===undefined)dkM.set(i,v=HB.at(lo,la));return isDk(v)};
const LG={M:'#ffe6cf',P:'#ffe6cf',D:'#ffe9c4',B:'#dff3d6',R:'#cdeffa',I:'#dff3d6',T:'#cdeffa'};
// 움직이는 동안에는 글자를 그림으로 만들어 두고 붙인다 (크기와 각도가 계속 바뀌어 글자를 새로 그리면 느리다)
let FS=false,F='',LS=0;const setF=f=>{F=f;if(!FS)x.font=f},setL=v=>{LS=v;if(!FS)x.letterSpacing=v+'px'};const fpM=new Map(),fp=f=>{let o=fpM.get(f);if(!o){const m=/([\d.]+)px/.exec(f);if(fpM.size>600)fpM.clear();fpM.set(f,o={fs:+m[1],a:f.slice(0,m.index),b:f.slice(m.index+m[0].length)})}return o};
const L09=Math.log(1.09),spr=new Map();const sprite=(s,fill,halo,hw)=>{const f=fp(F),n=Math.round(Math.log(f.fs)/L09),b=Math.pow(1.09,n),z=f.fs/b,q0=Math.round(LS/f.fs*20),k=s+'|'+n+'|'+q0+'|'+f.a+fill+halo;let o=spr.get(k);if(!o){if(spr.size>1500)spr.clear();const ls=q0/20*b;hw=hw/z;const r=(devicePixelRatio||1)*1.15,c=document.createElement('canvas'),q=c.getContext('2d'),g=f.a+b+'px'+f.b;q.font=g;q.letterSpacing=ls+'px';const w=q.measureText(s).width;c.width=Math.ceil((w+hw*2+8)*r);c.height=Math.ceil((b*1.6+hw*2)*r);q.scale(r,r);q.font=g;q.letterSpacing=ls+'px';q.textBaseline='middle';q.lineJoin='round';q.strokeStyle=halo;q.lineWidth=hw;const h=c.height/r/2;if(halo)q.strokeText(s,hw+4,h);q.fillStyle=fill;q.fillText(s,hw+4,h);o={c,w,W:c.width/r,H:h*2,p:hw+4,h};spr.set(k,o)}o.z=z;return o};
const text=(s,X,Y,fill,halo,hw)=>{if(FS){const o=sprite(s,fill,halo,hw),z=o.z,al=x.textAlign;x.drawImage(o.c,X-(o.p+(al==='center'?o.w/2:al==='right'?o.w:0))*z,Y-o.h*z,o.W*z,o.H*z);return}if(halo){x.lineJoin='round';x.strokeStyle=halo;x.lineWidth=hw;x.strokeText(s,X,Y)}x.fillStyle=fill;x.fillText(s,X,Y)};
// 글 너비는 한 크기로 한 번만 재고 크기에 맞춰 곱한다
const mem=new Map();const width=(f,s)=>{const o=fp(f),k=o.a+s;let w=mem.get(k);if(w===undefined){x.font=o.a+'100px'+o.b;w=x.measureText(s).width/100;mem.set(k,w)}return w*o.fs};
document.fonts&&document.fonts.ready.then(()=>mem.clear());
HB.pt=(lon,lat)=>S.mode==='globe'?HB.gp(lon,lat):HB.fp(lon,lat);
HB.deg=lat=>S.mode==='globe'?HB.gg.R*D:HB.v.k/360/Math.cos(lat*D);
HB.keff=()=>S.mode==='globe'?HB.gg.R*6.283:HB.v.k;
const ringPath=(r)=>{const P=new Path2D();if(S.mode==='globe'){for(const a of r.arcs){const v=HB.arcV(a);HB.gline(P,v,0,v.length/3-1)}if(r.isl)for(const i of r.isl){const v=HB.islV(i);if(v)HB.gline(P,v,0,v.length/3-1)}return P}return P};
const outline=(r,sel,fast)=>{x.save();x.lineJoin='round';if(S.mode==='globe'){const P=ringPath(r);x.strokeStyle=sel?'rgba(228,71,43,.95)':'rgba(13,36,41,.85)';x.lineWidth=sel?3:2;x.stroke(P)}
 else{const v=HB.v,u=HB.U,dpr=devicePixelRatio||1,k=v.k/u;for(const n of [-1,0,1]){const o=v.ox+n*v.k;if(o>v.w||o+v.k<0)continue;x.save();x.setTransform(k*dpr,0,0,k*dpr,(o+M)*dpr,(v.oy+M)*dpr);x.beginPath();x.rect(.02,-u,u-.04,u*3);x.clip();const l=HB.lod(v.k*dpr),b=HB.viewBox(n,60+M);HB.soft(k*dpr);x.clip(HB.landC(l,b),'evenodd');const P=HB.polC(r,l,b);HB.soft(0);if(!sel){x.fillStyle='rgba(255,255,255,.16)';x.fill(P,'evenodd');if(P.i)x.fill(P.i,'evenodd')}x.strokeStyle=sel?'rgba(228,71,43,.95)':S.skin==='chalk'?'rgba(255,255,255,.8)':'rgba(13,36,41,.85)';x.lineWidth=(sel?3.2:2)*1.8/k;x.stroke(P);if(P.i)x.stroke(P.i);x.restore()}}x.restore()};
const RK={1:900,2:4300,3:9500};
// 이름표 자리가 화면 밖이면 보이는 땅 안에서 가장 넓은 곳을 찾는다
const alt=new Map();const altPos=(q,W,bot,fast)=>{const o=alt.get(q.id);if(fast||o&&o.k===HB.v.k&&o.ox===HB.v.ox&&o.oy===HB.v.oy)return o&&o.p;const v=HB.v,x0=Math.max(150,HB.mx(q.bb[0])*v.k+v.ox),x1=Math.min(W-40,HB.mx(q.bb[2])*v.k+v.ox),y0=Math.max(90,HB.my(q.bb[3])*v.k+v.oy),y1=Math.min(bot-30,HB.my(q.bb[1])*v.k+v.oy);const set=p=>{if(alt.size>400)alt.clear();alt.set(q.id,{k:v.k,ox:v.ox,oy:v.oy,p});return p};if(x1-x0<60||y1-y0<30)return set(null);const nx=14,ny=9,sx=(x1-x0)/nx,sy=(y1-y0)/ny,g=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=HB.fu(x0+(i+.5)*sx,y0+(j+.5)*sy);g.push(HB.inRec(q,u[0],u[1])&&HB.at(u[0],u[1])===q)}let b=null,bd=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(!g[j*nx+i])continue;let m=Math.min((i+.7)*sx*.7,(nx-i-.3)*sx*.7,(j+.7)*sy,(ny-j-.3)*sy);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(!g[y*nx+x])m=Math.min(m,Math.hypot((x-i)*sx*.7,(y-j)*sy));if(m>bd){bd=m;b=[i,j]}}if(!b||bd<16)return set(null);const u=HB.fu(x0+(b[0]+.5)*sx,y0+(b[1]+.5)*sy);return set([u[0],u[1],bd])};
// 평면도를 옮기는 동안에는 화면보다 넓게 한 번 놓은 이름표를 그림째 옮긴다. 매 프레임 새로 놓으면 느리고 이름이 깜박인다
// 새로 놓는 일은 한 번에 20~50ms가 걸려서, 가장자리에 닿기 전에 뒤쪽 그림(bc)에 몇 ms씩 나눠 놓고 다 되면 바꿔 끼운다
const MG=300,SL=2.5;let pn=null,st=null,lc=null,lq=null,bc=null,bq=null,job=null,sh=[0,0],px0=0,py0=0;HB.hs=[0,0];
const size=()=>{const r=devicePixelRatio||1,cw=Math.round(innerWidth*r),ch=Math.round(innerHeight*r);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}return [r,cw,ch]};
// 가리키는 나라(hov)는 따로 본다. 끌기 시작하면 강조가 풀리는데, 그때마다 새로 그리면 멈칫한다
const keyOf=(r,cw,ch)=>[HB.v.k,r,cw,ch,HB.actKey,HB.y,S.skin,S.sel&&(S.sel.k+(S.sel.i??S.sel.o.x)),JSON.stringify(S.lay),HB.foot(),!!HB.clean,HB.flags?1:0].join();
// m: 더 그리는 폭, (px,py): 가는 쪽으로 미리 옮겨 둔 만큼
const start=(key,m,px,py)=>{const [r,cw,ch]=size(),v=HB.v,lw=cw+Math.round(2*MG*r),lh=ch+Math.round(2*MG*r);if(!bc||bc.width!==lw||bc.height!==lh)[bc,bq]=HB.mkC(lw,lh);job={key,hov:S.hov,m,ox:v.ox,oy:v.oy,ax:-px,ay:-py,v:{...v,ox:v.ox+px,oy:v.oy+py},sh:[px,py],boxes:[],hits:[],g:lay(false)}};
// 하던 일을 ms 만큼 더 한다. 다 끝나면 true
const work=ms=>{const j=job,o=[x,M,boxes,HB.hits,HB.v,sh,FS],t=performance.now();let d=false;x=bq;M=j.m;boxes=j.boxes;HB.hits=j.hits;HB.v=j.v;sh=j.sh;FS=false;try{do d=j.g.next().done;while(!d&&performance.now()-t<ms)}catch(e){job=null;throw e}finally{j.boxes=boxes;j.hits=HB.hits;[x,M,boxes,HB.hits,HB.v,sh,FS]=o}
 return d};
const swap=()=>{const j=job;job=null;[lc,bc]=[bc,lc];[lq,bq]=[bq,lq];pn={key:j.key,hov:j.hov,ox:j.ox,oy:j.oy,ax:j.ax,ay:j.ay,hits:j.hits}};
const gap=p=>{const v=HB.v;let dx=v.ox-p.ox,dy=v.oy-p.oy;if(dx>v.k/2)dx-=v.k;else if(dx<-v.k/2)dx+=v.k;return [dx+p.ax,dy+p.ay]},far=g=>Math.abs(g[0])>MG||Math.abs(g[1])>MG;
const wide=(ax,ay)=>{const [r,cw,ch]=size(),v=HB.v,key=keyOf(r,cw,ch),vx=v.ox-px0,vy=v.oy-py0;px0=v.ox;py0=v.oy;const W=Math.min(cw,ch)/r,out=p=>Math.abs(p[0])>W||Math.abs(p[1])>W;if(job&&(job.key!==key||job.hov!==S.hov||job.m!==MG||out(gap(job))))job=null;
 // 마우스로 끌 때는 방금 움직인 쪽을 가는 쪽으로 본다
 if(!ax&&!ay){const l=Math.hypot(vx,vy);if(l>1.5&&l<400){ax=vx/l;ay=vy/l}}
 let g=pn&&pn.key===key?gap(pn):null;const go=()=>start(key,MG,Math.round(ax*MG*.85*r)/r,Math.round(ay*MG*.85*r)/r);
 if(!g&&st&&st.key===key&&!far(gap(st))){if(!lc||lc.width!==cw+Math.round(2*MG*r)||lc.height!==ch+Math.round(2*MG*r))[lc,lq]=HB.mkC(cw+Math.round(2*MG*r),ch+Math.round(2*MG*r));lq.setTransform(1,0,0,1,0,0);lq.clearRect(0,0,lc.width,lc.height);lq.drawImage(cv,Math.round(MG*r),Math.round(MG*r));pn=st;g=gap(pn);if(!job)go()}
 if(!g||out(g)){if(!job)go();work(1e9);swap();return gap(pn)}
 // 너무 빨리 옮겨 그림이 모자라면 가장자리 이름을 잠깐 비워 두고 서둘러 만든다
 if(far(g)){if(!job)go();if(work(6)){swap();g=gap(pn)}return g}
 // 가는 쪽으로 남은 폭이 줄면 다음 그림을 시작한다
 if(!job&&(pn.hov!==S.hov||g[0]*Math.sign(vx)>70&&Math.abs(vx)>.2||g[1]*Math.sign(vy)>70&&Math.abs(vy)>.2))go();
 if(job&&work(SL)){swap();g=gap(pn)}return g};
const show=(g,r,cw,ch)=>{st=null;HB.hs=g;HB.hits=pn.hits;mx0.setTransform(1,0,0,1,0,0);mx0.clearRect(0,0,cw,ch);mx0.drawImage(lc,Math.round((g[0]-MG)*r),Math.round((g[1]-MG)*r))};
const all=fast=>{for(const _ of lay(fast));};
HB.labDraw=(fast,pan,now)=>{const [r,cw,ch]=size();
 // 옮기는 중에 가리키는 나라만 바뀌거나 국기가 도착한 때에도 나눠 그린다
 if(fast&&!pan&&!now&&S.mode==='flat'&&HB.v){const p=pn||st;pan=!!p&&p.key===keyOf(r,cw,ch)&&!far(gap(p))}
 if(pan&&S.mode==='flat'&&HB.v){show(wide(...HB.lead||[0,0]),r,cw,ch);return}
 // 멈춘 뒤: 옮기던 그림을 그대로 두고 제자리 이름표를 나눠 만든 다음 바꾼다
 if(!fast&&!now&&pn&&S.mode==='flat'&&HB.v){const key=keyOf(r,cw,ch),g=pn.key===key?gap(pn):null;if(g&&!far(g)){if(job&&(job.key!==key||job.hov!==S.hov||job.m||job.ox!==HB.v.ox||job.oy!==HB.v.oy))job=null;if(!job)start(key,0,0,0);
  if(!work(SL)){show(g,r,cw,ch);HB.dirty('lab');return}const j=job;job=null;pn=null;HB.hs=[0,0];HB.hits=j.hits;mx0.setTransform(1,0,0,1,0,0);mx0.clearRect(0,0,cw,ch);mx0.drawImage(bc,0,0);st={key,hov:S.hov,ox:HB.v.ox,oy:HB.v.oy,ax:0,ay:0,hits:HB.hits};return}}
 job=null;pn=null;HB.hs=[0,0];x=mx0;M=0;all(fast);st=!fast&&S.mode==='flat'&&HB.v?{key:keyOf(r,cw,ch),hov:S.hov,ox:HB.v.ox,oy:HB.v.oy,ax:0,ay:0,hits:HB.hits}:null};
// 쉬는 동안 다음에 움직일 때 쓸 이름표를 미리 만들어 둔다 (움직이기 시작할 때 멈칫하지 않게). 덜 끝났으면 true
HB.labWarm=()=>{const h=HB.hits;if(S.mode==='flat'){const [r,cw,ch]=size(),key=keyOf(r,cw,ch),g=pn&&pn.key===key?gap(pn):null;if(g&&!g[0]&&!g[1]&&pn.hov===S.hov)return false;if(job&&(job.key!==key||job.hov!==S.hov||job.m!==MG||job.ox!==HB.v.ox||job.oy!==HB.v.oy))job=null;if(!job)start(key,MG,0,0);if(!work(4))return true;swap();return false}
 job=null;const [,cw,ch]=size();if(!lc||lc.width<cw||lc.height<ch)[lc,lq]=HB.mkC(cw,ch);x=lq;all(true);x=mx0;FS=false;HB.hits=h;return false};
const lay=function*(fast){const r=devicePixelRatio||1,W=innerWidth,H=innerHeight;
 x.setTransform(1,0,0,1,0,0);if(x!==mx0)x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(r,0,0,r,M*r,M*r);x.clearRect(-M,-M,W+M*2,H+M*2);boxes=[];HB.hits=[];const G=S.mode==='globe';if(!G&&!HB.v)return;if(G)HB.ggeo();FS=!!fast;const T=themes[S.skin],K=HB.keff(),lay=S.lay;const bot=H-HB.foot();
 const on=p=>p[2]>.16&&p[0]>-60-M&&p[0]<W+60+M&&p[1]>-30-M&&p[1]<bot-9+M;
 if(!G&&lay.grid){const v=HB.v;x.strokeStyle=S.skin==='blank'?'rgba(20,60,70,.18)':'rgba(255,255,255,.24)';x.lineWidth=1;x.beginPath();const st=v.k>40000?5:v.k>9000?10:15;for(let a=-180;a<180;a+=st){const X=HB.fp(a,0)[0];x.moveTo(X,-M);x.lineTo(X,H+M)}for(let a=-75;a<=80;a+=st){const Y=HB.fp(0,a)[1];x.moveTo(-M,Y);x.lineTo(W+M,Y)}x.stroke()}
 const sel=S.sel&&S.sel.k==='pol'?HB.recOf(S.sel.i):null;if(S.hov!=null&&(!sel||sel.id!==S.hov)){const q=HB.recs[S.hov];if(q&&HB.act.includes(q))outline(q,false,fast)}if(sel)outline(sel,true,fast);
 // 화면 고정 요소 자리는 비워 둔다
 let fx0=[]; {const fix=(a,b,c,d)=>boxes.push([a+sh[0],b+sh[1],c+sh[0],d+sh[1]]);if(!HB.clean){if(HB.low)fix(0,H-62,112,H);{const a=HB.$('year').getBoundingClientRect(),b=HB.$('mode').getBoundingClientRect();fix(0,0,Math.max(300,a.right),a.bottom+4);fix(b.left-6,b.top-4,b.right+6,b.bottom+4);fx0=[[0,0,a.right,a.bottom],[b.left,b.top,b.right,b.bottom]].map(o=>[o[0]+sh[0],o[1]+sh[1],o[2]+sh[0],o[3]+sh[1]])}if(W>760){if(!G){const t=HB.$('tools').getBoundingClientRect();fix(0,t.top-2,t.width+20,t.bottom+2)}const c=S.sel&&HB.$('card').firstElementChild;if(c)fix(W-368,72,W,80+c.offsetHeight)}}else if(S.lay.year!==false)fix(0,0,300,128);}
 yield;
 // 고대 문화
 const TL=[];if(lay.civ||lay.tribe)for(const c of HB.civ){if(!lay[c.k?'tribe':'civ'])continue;yield;const p=HB.pt(c.x,c.y);if(!on(p))continue;const R=Math.max(13,c.r*HB.deg(c.y)*.92);if(R>900)continue;const s=S.sel&&S.sel.o===c,h=HB.hovO===c;x.save();x.beginPath();x.ellipse(p[0],p[1],R,G?R*Math.max(.55,p[2]):R*.86,0,0,7);x.fillStyle=c.k?S.skin==='chalk'?'rgba(170,240,190,.12)':'rgba(70,150,90,.2)':S.skin==='chalk'?'rgba(255,226,150,.13)':'rgba(255,214,120,.24)';x.fill();x.setLineDash([5,4]);x.strokeStyle=s?'#e4472b':c.k?S.skin==='chalk'?'#a9efbd':'#1d5b33':S.skin==='chalk'?'#ffe296':'#7d4a10';x.lineWidth=h||s?2.4:1.5;x.stroke();x.restore();
  const fs=HB.clamp(R*.24,13,c.k?16:19),f=`600 ${Math.round(fs)}px ${SERIF}`,w=width(f,c.n),hh={x:p[0],y:p[1],r:Math.min(R,70),k:'civ',o:c};HB.hits.push(hh);if(c.k){TL.push([c,p,fs,f,w,s,hh]);continue}if(K>1900&&free([p[0]-w/2-3,p[1]-fs*.7,p[0]+w/2+3,p[1]+fs*.7],s)){setF(f);x.textAlign='center';x.textBaseline='middle';text(c.n,p[0],p[1],S.skin==='chalk'?'#ffe9b0':dkAt(c.x,c.y)?'#ffe9c4':'#4a2703',S.skin==='chalk'?T.halo:null,3.4)}}
 // 나라 이름
 // 제후국이 셋 넘는 나라(신성 로마 제국)는 이름을 크게, 그 제후국은 작게 적어 안에 있는 나라로 보이게 한다
 const ups=new Map();for(const q of HB.act)if(q.sb&&q.sb[5]==='제후국')ups.set(q.sb[4],(ups.get(q.sb[4])||0)+1);const inUp=q=>q.sb&&q.sb[5]==='제후국'&&ups.get(q.sb[4])>2;
 const caps=[];if(lay.name||lay.cap)for(const q of HB.act){yield;let p=HB.pt(q.lx,q.ly);const pol=C.pol[q.i];const isS=sel&&sel.id===q.id;let rp=q.lr*HB.deg(q.ly)*(G?Math.max(.25,p[2]):1);
  // 땅은 아주 작아도 섬들이 넓게 퍼진 나라(몰디브, 투발루 등)는 퍼진 범위를 보고 이름을 적는다
  if(rp<13){const b=q.bb,w=b[2]-b[0],e=Math.max(b[3]-b[1],w<180?w*Math.cos(q.ly*Math.PI/180):0)*HB.deg(q.ly)*(G?Math.max(.25,p[2]):1);rp=Math.max(rp,Math.min(13,e*.045))}if(!G&&lay.name&&rp>60&&(p[0]<130-M||p[0]>W-30+M||p[1]<20-M||p[1]>bot-20+M)&&HB.vis(q)){const u=altPos(q,W,bot,fast);if(u){p=HB.pt(u[0],u[1]);rp=u[2]}}
  if(lay.cap)caps.push([q,pol,rp,isS]);if(!lay.name||!on(p))continue;const big=ups.get(q.i)>2,sub=inUp(q);if(big)rp*=1.9;let fs=HB.clamp(rp*(sub?.3:.46),11.5,sub?16:G?26:34);let nm=HB.nm(q);const pi=nm.indexOf(' (');const many=(pi>0?pi:nm.length)>9;if(many)fs*=.86;fs=Math.max(11.5,Math.round(fs*2)/2);
  if(rp<5.5&&!isS)continue;const f=`600 ${fs}px ${SANS}`;let L=[nm],w=width(f,nm);if(w>rp*2.7&&pi>0){const a=nm.slice(0,pi),b=nm.slice(pi+1),wa=width(f,a),wb=width(f,b);if(isS||Math.max(wa,wb)<rp*3.3){L=[a,b];w=Math.max(wa,wb)}else{nm=a;L=[a];w=wa}}if(w>rp*2.7&&L.length<2&&nm.includes(' ')){const m=nm.length/2;let b=-1;for(let i=0;i<nm.length;i++)if(nm[i]===' '&&(b<0||Math.abs(i-m)<Math.abs(b-m)))b=i;L=[nm.slice(0,b),nm.slice(b+1)];w=Math.max(width(f,L[0]),width(f,L[1]))}
  if(w>rp*6.2&&!isS&&K<30000)continue;const sp=fs>17&&L.length<2&&nm.length<7&&!nm.includes('(')?HB.clamp((rp*1.5-w)/nm.length,0,fs*.55):0;let tw=w+sp*(L[0].length-1),h=fs*1.16*L.length;const lh=fs*1.16;
  // 다른 나라에 속한 시기에는 이름 아래에 작게 적는다
  let tw0=tw;let st=q.sb&&q.sb[2]||null;const sf=`600 12.5px ${SANS}`,sw=st?width(sf,st):0;if(st&&!isS&&(rp<24||sw>rp*3))st=null;if(st){h+=16;tw=Math.max(tw,sw)}
  // 수도 자리에 이름이 겹치면 이름을 위나 아래로 비킨다
  if(lay.cap&&rp>(G?15:11)){const c=HB.capAt(pol,HB.y);if(c&&c[3]!=null){const o=HB.pt(c[3],c[4]);if(Math.abs(o[0]-p[0])<tw/2+(o[0]<p[0]?width(`600 13px ${SANS}`,c[2])+4:12)&&Math.abs(o[1]-p[1])<h/2+10)p=[p[0],o[1]+(o[1]<=p[1]?1:-1)*(h/2+13),p[2]]}}
  let fg=lay.flag&&(rp>15&&!sub||isS)?HB.flagAt(pol,HB.y):null,fm=fg&&HB.flagImg(fg),fh=0,fw=0,sh=0;if(fm){fh=HB.clamp(fs*(L.length>1?1.5:1.05),13,30);fw=fh*fm.width/fm.height;if(fw>fh*1.7){fw=fh*1.7;fh=fw*fm.height/fm.width}sh=(fw+6)/2}
  // 자리가 겹치면 조금 비키고, 그래도 안 되면 국기, 괄호 설명 순서로 뺀다
  if(!isS){const put=e=>{for(const [i,j] of [[0,0],[0,.55],[0,-.55],[.22,0],[-.22,0],[0,1.05],[0,-1.05],[.3,.6],[-.3,.6],[.3,-.6],[-.3,-.6]]){const dx=i*tw,dy=j*h;if(Math.abs(dx)>rp*.6||Math.abs(dy)>rp*.6)continue;const X=p[0]+dx,Y=p[1]+dy;if(e&&(X-tw/2-sh<6||X+tw/2+sh>W-6||Y+h/2>bot-4))continue;if(!hitBox([X-tw/2-2-sh,Y-h/2,X+tw/2+2+sh,Y+h/2])){p=[X,Y,p[2]];return true}}return false};
   if((M||G||!put(1))&&!put()){const s0=sh;sh=0;if(put())fm=null;else if(pi>0&&(L.length>1||L[0].length>pi)){L=[nm.slice(0,pi)];tw=tw0=width(f,L[0]);h=lh;st=null;sh=s0;if(!put()){sh=0;fm=null;if(!put())continue}}else continue}}
  if(!free([p[0]-tw/2-2-sh,p[1]-h/2,p[0]+tw/2+2+sh,p[1]+h/2],isS))continue;if(fm){const X=p[0]-tw0/2-sh,Y=p[1]-fh/2-(st?8:0);x.globalAlpha=G?HB.clamp((p[2]-.16)*4,0,1):1;x.drawImage(fm,X,Y,fw,fh);x.strokeStyle='rgba(20,16,12,.55)';x.lineWidth=1;x.strokeRect(X,Y,fw,fh);p=[p[0]+sh,p[1],p[2]]}const dk=isDk(q),ink=isS&&S.skin!=='chalk'?(dk?'#ffd84a':'#a3200a'):dk?LT:T.ink,ih=dk?LH:T.halo;setF(f);setL(sp);x.textAlign='center';x.textBaseline='middle';x.globalAlpha=G?HB.clamp((p[2]-.16)*4,0,1):1;L.forEach((s,i)=>text(s,p[0]+sp/2,p[1]-(st?8:0)+(i-(L.length-1)/2)*lh,ink,ih,HB.clamp(fs*.2,3,5)));setL(0);if(st){setF(sf);text(st,p[0]-(fm?sh:0),p[1]+h/2-8,ink,ih,3)}x.globalAlpha=1}
 // 본토와 떨어진 땅의 이름 (하와이, 알래스카 등): 제 이름 아래에 속한 나라를 작게 적는다
 if(lay.name)for(const g of HB.parts()){const p=HB.pt(g.x,g.y);if(!on(p))continue;const rp=g.r*HB.deg(g.y)*(G?Math.max(.25,p[2]):1);if(rp<12)continue;yield;const q=HB.at(g.x,g.y)||g.of.map(i=>HB.recOf(i)).find(Boolean);if(!q||!g.of.includes(q.i))continue;const fs=HB.clamp(Math.round(rp*.6)/2,13,20),f=`600 ${fs}px ${SANS}`,w=width(f,g.n),sf=`600 12.5px ${SANS}`,sw=width(sf,g.t),two=rp>19,tw=two?Math.max(w,sw):w,h=fs*1.16+(two?16:0);
  let P=null;for(const [i,j] of [[0,0],[0,.7],[0,-.7],[.6,0],[-.6,0],[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6],[0,1.2],[0,-1.2]]){const X=p[0]+i*tw,Y=p[1]+j*h;if(!hitBox([X-tw/2-3,Y-h/2,X+tw/2+3,Y+h/2])){P=[X,Y];break}}if(!P)continue;const b=[P[0]-tw/2-3,P[1]-h/2,P[0]+tw/2+3,P[1]+h/2];boxes.push(b);HB.hits.push({x:P[0],y:P[1],r:12,k:'part',o:g,rec:q,box:b});
  /* 작은 섬은 글자가 바다 위에 놓인다 */const u=S.mode==='globe'?HB.gu(P[0],P[1]):HB.fu(P[0],P[1]),sea=!u||!HB.at(u[0],u[1]),dk=sea?S.skin==='atlas':isDk(q),ink=dk?LT:T.ink,ih=dk?LH:T.halo;x.textAlign='center';x.textBaseline='middle';x.globalAlpha=G?HB.clamp((p[2]-.16)*4,0,1):1;setF(f);text(g.n,P[0],P[1]-(two?8:0),ink,ih,3);if(two){setF(sf);text(g.t,P[0],P[1]+h/2-8,ink,ih,3)}x.globalAlpha=1}
 // 수도
 for(const [q,pol,rp,isS] of caps){if(rp<(G?15:11)&&!isS)continue;yield;const c=HB.capAt(pol,HB.y);if(!c||c[3]==null)continue;const b=q.bb;if(!pol.cs&&(c[3]<b[0]-1||c[3]>b[2]+1||c[4]<b[1]-1||c[4]>b[3]+1))continue;const p=HB.pt(c[3],c[4]);if(!on(p)||HB.hits.some(h=>h.k==='cap'&&Math.abs(h.x-p[0])<7&&Math.abs(h.y-p[1])<7)||fx0.some(b=>p[0]>b[0]-5&&p[0]<b[2]+5&&p[1]>b[1]-5&&p[1]<b[3]+5))continue;const f=`600 13px ${SANS}`,w=width(f,c[2]);let sx=p[0]+8,al='left',bx=[p[0]+6,p[1]-8,p[0]+12+w,p[1]+8];if(hitBox(bx)){bx=[p[0]-12-w,p[1]-8,p[0]-6,p[1]+8];sx=p[0]-8;al='right';if(hitBox(bx)){bx=[p[0]-w/2,p[1]+6,p[0]+w/2,p[1]+21];sx=p[0];al='center'}}
  const ok=free(bx,isS);if(!ok&&rp<34)continue;x.globalAlpha=G?HB.clamp((p[2]-.16)*4,0,1):1;x.beginPath();x.arc(p[0],p[1],4.6,0,7);x.fillStyle=S.skin==='chalk'?'#1b3a32':'#fff';x.fill();x.strokeStyle=S.skin==='chalk'?'#fff':'#1c1512';x.lineWidth=1.5;x.stroke();x.beginPath();x.arc(p[0],p[1],2,0,7);x.fillStyle=S.skin==='chalk'?'#fff':'#b52d14';x.fill();boxes.push([p[0]-5,p[1]-5,p[0]+5,p[1]+5]);HB.hits.push({x:p[0],y:p[1],r:9,k:'cap',o:c,pol});
  if(ok){setF(f);x.textAlign=al;x.textBaseline='middle';const dk=isDk(q);text(c[2],sx,al==='center'?p[1]+14:p[1],dk?LT:T.ink,dk?LH:T.halo,3)}x.globalAlpha=1}
 // 부족과 초기 나라 이름 (나라 이름 다음에 놓는다)
 for(const [c,p,fs,f,w,s,hh] of TL)if((K>2500||s)&&free([p[0]-w/2-3,p[1]-fs*.7,p[0]+w/2+3,p[1]+fs*.7],s)){hh.box=[p[0]-w/2-3,p[1]-fs*.7,p[0]+w/2+3,p[1]+fs*.7];setF(f);x.textAlign='center';x.textBaseline='middle';x.globalAlpha=G?HB.clamp((p[2]-.16)*4,0,1):1;text(c.n,p[0],p[1],S.skin==='chalk'?'#c9f7d6':dkAt(c.x,c.y)?'#dff3d6':'#0f361d',S.skin==='chalk'?T.halo:null,3.4);x.globalAlpha=1}
 // 사건
 if(lay.ev)for(const e of HB.evs.slice(0,G?7:14)){yield;const p=HB.pt(e.x,e.la);if(!on(p))continue;const s=S.sel&&S.sel.o===e,h=HB.hovO===e;const f=`600 13.5px ${SANS}`,w=width(f,e.t);let Y=p[1]-22;const mk=y=>[p[0]-w/2-9,y-12,p[0]+w/2+9,y+12];let b=mk(Y);if(hitBox(b)){for(const y of [p[1]-44,p[1]+24,p[1]+46,p[1]-66])if(!hitBox(mk(y))){Y=y;b=mk(y);break}}const ok=free(b,s)||e.i;x.strokeStyle='#e4472b';x.lineWidth=1.6;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0],Y);x.stroke();x.beginPath();x.arc(p[0],p[1],h||s?6:4.5,0,7);x.fillStyle='#e4472b';x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();HB.hits.unshift({x:p[0],y:p[1],r:11,k:'ev',o:e,box:ok?b:null});
  if(ok){x.beginPath();x.roundRect(b[0],b[1],b[2]-b[0],24,5);x.fillStyle=h||s?'#c23418':'#e4472b';x.fill();setF(f);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';text(e.t,p[0],Y+.5,'#fff',null,0)}}
 // 지형 이름
 if(lay.geo)for(const g of C.geo){const [k,n,a,b,c,d,rk]=g;if(K<RK[rk]||g[7]!=null&&(HB.y<g[7]||HB.y>g[8]))continue;if(G&&rk>1&&K<5200)continue;yield;const tk=k==='K'?'M':k==='L'||k==='W'?'R':k,ln=c!=null&&c===c&&!'KTILW'.includes(k),th=k!=='S'&&dkAt(ln?(a+c)/2:a,ln?(b+d)/2:b)?[LG[tk],LH]:T[tk];
  if(c!==c||c===null||c===undefined||(k==='K'||k==='T'||k==='I'||k==='L'||k==='W')){const p=HB.pt(a,b);if(!on(p))continue;const f=`${k==='K'?600:400} ${rk===1?14:13}px ${k==='K'?SANS:SERIF}`,w=width(f,n);const dy=k==='K'?13:0;/* 운하 이름은 선 오른쪽에 */if(k==='W')p[0]+=w/2+13;if(k==='K'&&hitBox([p[0]-7,p[1]-8,p[0]+7,p[1]+5]))continue;if(!free([p[0]-w/2-1,p[1]-7+dy,p[0]+w/2+1,p[1]+8+dy]))continue;setF(f);x.textAlign='center';x.textBaseline='middle';x.globalAlpha=G?HB.clamp((p[2]-.16)*4,0,1):1;if(k==='K'){x.beginPath();x.moveTo(p[0],p[1]-6);x.lineTo(p[0]+5.5,p[1]+3.5);x.lineTo(p[0]-5.5,p[1]+3.5);x.closePath();x.fillStyle=th[0];if(th[1]){x.strokeStyle=th[1];x.lineWidth=2.5;x.stroke()}x.fill()}text(n,p[0],p[1]+dy,th[0],th[1],3);x.globalAlpha=1;HB.hits.push({x:p[0],y:p[1],r:10,k:'geo',o:g});continue}
  const p=HB.pt(a,b),q=HB.pt(c,d);if(p[2]<.2||q[2]<.2)continue;let dx=q[0]-p[0],dy=q[1]-p[1];const Ln=Math.hypot(dx,dy);if(!G&&Ln>HB.v.k*.6)continue;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(mx<-80-M||mx>W+80+M||my<-M||my>bot+M)continue;
  const big=k==='S'||k==='D'||k==='B'||k==='P';let fs=HB.clamp(Ln/n.length*(k==='R'?.4:.62),12.5,k==='S'?30:k==='R'?16:23);const f=`${k==='S'||k==='R'?400:600} ${Math.round(fs*2)/2}px ${SERIF}`;const w=width(f,n);if(Ln<w*(k==='S'?.42:.58))continue;const sp=HB.clamp((Ln*.86-w)/Math.max(1,n.length-1),0,fs*(k==='R'?.5:1.5));const tw=w+sp*(n.length-1);let an=Math.atan2(dy,dx);if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;
  const ca=Math.abs(Math.cos(an)),sa=Math.abs(Math.sin(an)),bw=(tw*ca+fs*sa)/2,bh=(tw*sa+fs*ca)/2;
  // 기운 글자는 조각 상자로 겹침을 본다
  const m=Math.max(1,Math.round(tw/(fs*2.2))),bs=[];let bad=false;for(let i=0;i<m;i++){const t=((i+.5)/m-.5)*tw,X=mx+Math.cos(an)*t+(k==='R'?8*Math.sin(an):0),Y=my+Math.sin(an)*t-(k==='R'?8*Math.cos(an):0),e=fs*.66;const o=[X-e,Y-e*.9,X+e,Y+e*.9];if(hitBox(o)){bad=true;break}bs.push(o)}if(bad)continue;boxes.push(...bs);
  setF(f);x.textAlign='center';x.textBaseline='middle';HB.hits.push({x:mx,y:my,r:Math.min(22,fs),k:'geo',o:g});
  // 가파른 이름은 글자를 눕히지 않고 선을 따라 한 자씩 세운다
  if(k!=='R'&&Math.abs(an)>.5&&n.length<9){const ch=[...n.replace(/ /g,'')],st=Math.max(fs*1.12,Math.min(Ln*.8/Math.max(1,ch.length-1),fs*2.6)),up=dy<0?-1:1,ux=dx/Ln*up,uy=dy/Ln*up;x.globalAlpha=(G?HB.clamp((Math.min(p[2],q[2])-.16)*4,0,1):1)*(k==='S'?.92:1);ch.forEach((c,i)=>{const t=(i-(ch.length-1)/2)*st;text(c,mx+ux*t,my+uy*t,th[0],th[1],k==='S'?2.4:3)});x.globalAlpha=1;continue}
  x.save();x.translate(mx,my);x.rotate(an);if(k==='S'||k==='R')x.transform(1,0,-.2,1,0,0);setF(f);setL(sp);x.textAlign='center';x.textBaseline='middle';x.globalAlpha=(G?HB.clamp((Math.min(p[2],q[2])-.16)*4,0,1):1)*(k==='S'?.92:1);text(n,sp/2,k==='R'?-8:0,th[0],th[1],k==='S'?2.4:3);x.restore();setL(0)}
};
HB.hitAt=(X,Y)=>{X-=HB.hs[0];Y-=HB.hs[1];for(const h of HB.hits){if(h.box&&X>h.box[0]&&X<h.box[2]&&Y>h.box[1]&&Y<h.box[3])return h}let b=null,bd=1e9;for(const h of HB.hits){if(h.k==='civ')continue;const d=Math.hypot(h.x-X,h.y-Y);if(d<h.r&&d<bd){bd=d;b=h}}return b||HB.hits.find(h=>h.k==='civ'&&Math.hypot(h.x-X,h.y-Y)<h.r)||null};
}
