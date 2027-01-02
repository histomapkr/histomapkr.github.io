// 효과음: 실제로 녹음한 짧은 소리(data/sfx.js). 크기(0~100)는 이 브라우저에 저장한다
{const S=HB.S,$=HB.$,KEY='history-board-volume',B={};let vol=50,on=true,was=50,ctx=null,out=null,last=0,lt=0,lp=null;try{const v=localStorage.getItem(KEY);vol=v!=null&&+v>=0&&+v<=100?+v:localStorage.getItem('history-board-sound')==='0'?0:50}catch{}on=vol>0;const lev=()=>.53*Math.pow(vol/50,1.35);
const VOL={btn:.5,tog:.5,tool:.55,tick:.17,page:.36,open:.4,close:.3,place:.6,shot:.4,swipe:.4,wipe:.45,chalk:.42,rub:.5};
HB.sfxAdd=o=>{const A=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!A)return;const c=new A(1,1,32000);for(const k in o)o[k].forEach((s,i)=>{const u=Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;c.decodeAudioData(u,b=>{(B[k]||(B[k]=[]))[i]=b},()=>{})})};
HB.sfxReady=()=>{HB.sfxAdd(HB.sfx);HB.sfx=null;setTimeout(ready,900)};
// 소리 장치를 여는 데 0.1초쯤 걸려서, 첫 키를 누를 때 멈칫하지 않게 켜진 뒤 미리 열어 둔다
const ready=()=>{if(ctx||!on)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ctx=new A({latencyHint:'interactive'})}catch{return}out=ctx.createGain();out.gain.value=lev();const m=ctx.createDynamicsCompressor();m.threshold.value=-8;m.ratio.value=12;m.attack.value=.003;m.release.value=.2;out.connect(m).connect(ctx.destination)};const wake=()=>{if(!on)return;ready();if(ctx&&ctx.state==='suspended')ctx.resume()};
for(const e of ['pointerdown','keydown'])addEventListener(e,wake,true);document.addEventListener('visibilitychange',()=>{if(ctx&&document.hidden)ctx.suspend()});
const src=(k,v,j)=>{const l=B[k]&&B[k].filter(Boolean);if(!on||!ctx||!l||!l.length)return null;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=l[Math.random()*l.length|0];s.playbackRate.value=1+(Math.random()*2-1)*j;g.gain.value=v;s.connect(g).connect(out);return {s,g}};
HB.snd=(k,v=1,j=.05)=>{const o=src(k,VOL[k]*v,j);if(k!=='tick')last=performance.now();if(o){o.s.start();HB.sndN=(HB.sndN||0)+1;HB.sndLast=k}};const snd=HB.snd;
// 단추: 따로 정한 소리가 없으면 딸깍
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.closest('#volPop'))return;const k=b.classList.contains('tog')?'tog':b.id==='bFind'||b.id==='bLayer'||b.id==='bHelp'||b.id==='bNote'||b.id==='bAsk'||b.id==='bScene'||b.id==='regions'||b.id==='bSound'?'open':'btn';setTimeout(()=>{if(performance.now()-last>60)snd(k)})},true);
addEventListener('input',e=>{if(e.target.type==='range'&&performance.now()-lt>60){lt=performance.now();snd('tick')}},true);
const wrap=(o,n,f)=>{const g=o[n];o[n]=(...a)=>{f(...a);return g(...a)}};
// 연도 눈금: 해가 바뀔 때마다 작게 똑딱 (재생 중에는 내지 않는다)
const st=HB.setT;HB.setT=(t,q)=>{const a=S.t;st(t,q);if(S.t===a||HB.playing)return;const n=performance.now();if(n-lt<48)return;lt=n;snd('tick',Math.min(1.3,.75+Math.abs(S.t-a)*.03),.1)};
wrap(HB,'select',o=>{if(o){if(!S.sel||S.sel.id!==o.id)snd('page')}else if(S.sel&&!HB.drag)snd('close')});
wrap(HB,'setMode',m=>{if(m!==S.mode)snd('page')});wrap(HB,'flyFlat',()=>{if(S.mode==='globe')snd('page')});wrap(HB,'tool',()=>snd('tool'));wrap(HB,'shot',()=>snd('shot'));wrap(HB,'setClean',()=>snd('tog'));wrap(HB,'play',()=>snd('btn'));
wrap(HB.scenes,'add',()=>snd('shot'));wrap(HB.scenes,'go',()=>snd('page'));wrap(HB.board,'clear',()=>snd('wipe'));wrap(HB.board,'undo',()=>snd('btn'));wrap(HB.board,'redo',()=>snd('btn'));
// 칠판: 긋는 빠르기에 따라 분필과 지우개 소리가 커졌다 작아진다
const stopL=()=>{if(!lp)return;const l=lp;lp=null;clearTimeout(l.tm);l.g.gain.setTargetAtTime(0,ctx.currentTime,.02);l.s.stop(ctx.currentTime+.14)};
let dt=null;const down=HB.board.down;HB.board.down=(X,Y,e)=>{const t=HB.isErase(e)?'erase':HB.O.tool,r=down(X,Y,e);if(!r)return r;dt=t;stopL();if(t==='num'||t==='stamp'||t==='text')snd('place');const k=['pen','hi','area'].includes(t)?'chalk':t==='erase'?'rub':null;if(k){const o=src(k,0,.06);if(o){o.s.loop=true;o.s.start(0,Math.random()*o.s.buffer.duration);lp={...o,v:VOL[k]*(t==='hi'?.6:1),X,Y,t:performance.now()}}}return r};
const mv=HB.board.move;HB.board.move=(X,Y,e)=>{if(lp){const n=performance.now(),d=Math.hypot(X-lp.X,Y-lp.Y);if(d>1.5){const v=Math.min(1,Math.pow(d/Math.max(4,n-lp.t)/1.5,.7));lp.g.gain.setTargetAtTime(lp.v*v,ctx.currentTime,.018);lp.X=X;lp.Y=Y;lp.t=n;const l=lp;clearTimeout(l.tm);l.tm=setTimeout(()=>l.g.gain.setTargetAtTime(0,ctx.currentTime,.03),70)}}return mv(X,Y,e)};
const up=HB.board.up;HB.board.up=()=>{if(['line','arrow','fat','rect','oval'].includes(dt))snd('swipe');dt=null;stopL();return up()};const rs=HB.board.reset;HB.board.reset=()=>{stopL();return rs()};
// ── 크기 조절 창
const V=$('volPop');V.innerHTML='<div class="rng"><button title="소리 끄고 켜기"></button><input type="range" min="0" max="100" step="1" aria-label="효과음 크기"><output></output></div>';const [vb,vi,vo]=[V.querySelector('button'),V.querySelector('input'),V.querySelector('output')];
const ui=()=>{const i=HB.icon(!vol?'mute':vol<50?'snd1':'snd');$('bSound').innerHTML=i;vb.innerHTML=i;vi.value=vol;vo.textContent=vol};ui();
HB.volume=v=>{if(v==null)return vol;vol=Math.max(0,Math.min(100,Math.round(v)));if(vol)was=vol;on=vol>0;if(on)wake();else stopL();if(out)out.gain.setTargetAtTime(lev(),ctx.currentTime,.02);try{localStorage.setItem(KEY,vol)}catch{}ui()};if(vol)was=vol;
vi.oninput=()=>HB.volume(+vi.value);vi.onchange=()=>snd('place');vb.onclick=()=>{HB.volume(vol?0:was||50);if(vol)snd('place')};
V.addEventListener('wheel',e=>{e.preventDefault();HB.volume(vol+(e.deltaY<0?5:-5));snd('tick',1.4)},{passive:false});
}
