// 지구본 (WebGL2): 지형 그림 위에 그해의 나라 색을 입힌다
{const cv=HB.$('gl'),gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:true});const S=HB.S,D=HB.D;
const vs=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`,fs=`#version 300 es
precision highp float;uniform vec2 c;uniform float R;uniform vec2 o;uniform sampler2D T,P;uniform int skin;uniform float relief;uniform float H;uniform sampler2D Q;uniform int N;uniform float mq,ma;uniform vec4 C[14];uniform sampler2D W;uniform vec4 lb,lr;out vec4 O;
const float PI=3.14159265;
vec4 tx(sampler2D s,vec2 uv,vec2 dx,vec2 dy){return textureGrad(s,uv,dx,dy);}
void main(){vec2 f=vec2(gl_FragCoord.x,H-gl_FragCoord.y);vec2 q=(f-c)/R;q.y=-q.y;float r=length(q);float px=1./R;
 vec3 sky=skin==1?vec3(.62,.86,.78):vec3(.52,.86,.93);
 float glow=exp(-max(r-1.,0.)*9.)*.55*smoothstep(1.9,1.,r)*(.55+.45*dot(normalize(q+1e-5),normalize(vec2(-.6,.75))));glow=max(glow,0.);
 if(r>=1.+px){float sh=.0;O=vec4(sky*glow,glow*.9);return;}
 float z=sqrt(max(0.,1.-r*r));float sl=sin(o.y),cl=cos(o.y);
 float sp=q.y*cl+z*sl;float lat=asin(clamp(sp,-1.,1.));float dl=atan(q.x,z*cl-q.y*sl);float lon=o.x+dl;
 vec2 uv=vec2(fract(lon/(2.*PI)+.5),.5-lat/PI);
 vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);
 float lim=.02;dx=clamp(dx,-lim,lim);dy=clamp(dy,-lim,lim);
 vec4 t=tx(T,uv,dx,dy),p=tx(P,uv,dx,dy);
 if(N>0){vec3 w=vec3(cos(lat)*sin(lon),cos(lat)*cos(lon),sin(lat));float m=1.-ma;for(int i=0;i<N;i++){float R1=C[i].w*mq;m=max(m,1.-smoothstep(R1-.03,R1,acos(clamp(dot(w,C[i].xyz),-1.,1.))));}p=mix(tx(Q,uv,dx,dy),p,m);}
 vec3 n=vec3(q,z);vec3 L=normalize(vec3(-.52,.6,.72));float d=max(dot(n,L),0.);
 vec3 col=skin==0?mix(vec3(.50,.73,.74),t.rgb,relief):skin==1?vec3(.115,.235,.205):vec3(.93,.96,.965);
 col=col*(1.-p.a)+p.rgb;
 float li=skin==0?.60+.47*d:skin==1?.72+.36*d:.80+.22*d;col*=li;
 vec3 h=normalize(L+vec3(0,0,1));if(skin==0)col+=pow(max(dot(n,h),0.),42.)*.10;
 float rim=pow(1.-z,3.);col=mix(col,sky*(.35+.65*d),rim*(skin==2?.25:.55));
 // 선: 격자, 강, 국경의 어두운 테와 속
 vec4 w=texelFetch(W,ivec2(gl_FragCoord.xy),0);col=mix(col,vec3(1.),w.a*.22);col=mix(col,lr.rgb,w.b*lr.a);if(skin==0)col=mix(col,vec3(.17,.08,.03),w.g*.35);col=mix(col,lb.rgb,w.r*lb.a);
 float a=clamp((1.-r)/px*.5+.5,0.,1.);vec4 g=vec4(sky*glow,glow*.9);O=mix(g,vec4(col,1.),a);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);const vaF=gl.createVertexArray();gl.bindVertexArray(vaF);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
const u={};for(const k of ['c','R','o','T','P','Q','N','mq','ma','C','skin','relief','H','W','lb','lr'])u[k]=gl.getUniformLocation(pr,k);
const an=gl.getExtension('EXT_texture_filter_anisotropic'),MAX=gl.getParameter(gl.MAX_TEXTURE_SIZE);
const mk=unit=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
mk(0);const tP=mk(1);let tQ=null;gl.uniform1i(u.T,0);gl.uniform1i(u.P,1);gl.uniform1i(u.Q,2);gl.uniform1i(u.W,3);
// 나라 색 그림은 조각으로 나눠 두고, 연도가 바뀌면 나라가 바뀐 조각만 다시 그려 올린다. 바뀌기 전 그림은 Q 자리에 베껴 두고 섞다가 다 바뀌면 비운다
const PW=MAX<8192?4096:8192,PH=PW/2,GT=PW/8,sg=new Array(32).fill(''),[gc,gx]=HB.mkC(GT,GT),[ic,ix]=HB.mkC(GT,GT),fb=gl.createFramebuffer();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,PW,PH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
const keep=()=>{if(!tQ)tQ=mk(2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tQ);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tP,0);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,PW,PH,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.generateMipmap(gl.TEXTURE_2D)};
HB.globeFree=()=>{if(!tQ)return;gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.generateMipmap(gl.TEXTURE_2D)};
HB.globeReady=new Promise(ok=>{const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0);let src=im;if(MAX<8192){src=document.createElement('canvas');src.width=4096;src.height=2048;src.getContext('2d').drawImage(im,0,0,4096,2048)}gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);HB.globeSrc=null;ok()};im.src=HB.globeSrc});
// 조각 하나: 땅, 나라 색, 호수
const cell=(i,j)=>{const k=PW/360,x0=i*GT/k-180,y1=90-j*GT/k,g=GT/k,p=26/k,b=[x0-p,y1-g-p,x0+g+p,y1+p],l=HB.act.filter(r=>!HB.off(r.bx,b));return {k,x0,y1,b,l}};
const paint=c=>{const {k,x0,y1,b,l}=c,x=gx,q=ix,chalk=S.skin==='chalk',blank=S.skin==='blank',land=HB.landC(4,b),lake=HB.lakeC(4,b),tr=c=>c.setTransform(k,0,0,-k,-x0*k,y1*k);for(const c of [x,q]){c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,GT,GT);tr(c)}if(!land.n)return;
 if(S.skin!=='atlas'||!S.lay.relief){x.fillStyle=chalk?'#2a4f45':blank?'#ffffff':'#e8e0c8';x.fill(land,'evenodd')}
 HB.paintPol(q,l,r=>HB.polC(r,4,b),land,k,HB.clamp(6.5*k/22,2.5,20));x.setTransform(1,0,0,1,0,0);x.drawImage(ic,0,0);tr(x);if(S.lay.water){x.fillStyle=chalk?'#1d3c34':blank?'#e6eff1':'#6aaab0';if(lake.n)x.fill(lake,'evenodd');const o=HB.old();if(o&&!HB.off(o.e,b))x.fill(o.E,'evenodd')}};
HB.globePaint=()=>{const opt=[S.skin,S.lay.fill,S.lay.relief,S.lay.water,HB.oldK()].join(),todo=[];for(let j=0;j<4;j++)for(let i=0;i<8;i++){const c=cell(i,j),z=opt+'|'+c.l.map(r=>r.id+':'+HB.palOf(r)).join();if(z!==sg[j*8+i]){sg[j*8+i]=z;todo.push([i,j,c])}}HB.painted=todo.length;const m=HB.gmorph&&HB.gmorph();if(!todo.length)return;if(m)keep();
 gl.activeTexture(gl.TEXTURE1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);for(const [i,j,c] of todo){paint(c);gl.texSubImage2D(gl.TEXTURE_2D,0,i*GT,j*GT,gl.RGBA,gl.UNSIGNED_BYTE,gc)}gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D)};
// ── 선(국경, 강, 격자)은 그래픽카드가 구 위에 바로 긋는다. 캔버스로 그으면 확대했을 때 한 장에 50ms가 걸린다
const vl=`#version 300 es
in vec2 e;in vec3 a,b;uniform vec4 g;uniform vec4 s;uniform vec2 V;uniform float h;out vec2 q;out float L,Z;
vec3 pr(vec3 p){float x=p.x*s.w-p.y*s.z,c=p.y*s.w+p.x*s.z;return vec3(g.x+g.z*x,g.y-g.z*(s.y*p.z-s.x*c),s.x*p.z+s.y*c);}
void main(){vec3 A=pr(a),B=pr(b);if(A.z<.06||B.z<.06){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 d=B.xy-A.xy;L=length(d);d=L>1e-4?d/L:vec2(1.,0.);float w=h+1.;q=vec2(e.x*(L+2.*w)-w,e.y*w);vec2 p=A.xy+d*q.x+vec2(-d.y,d.x)*q.y;Z=mix(A.z,B.z,e.x);gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);}`,fl=`#version 300 es
precision highp float;in vec2 q;in float L,Z;uniform float h,h2;uniform vec4 ch;out vec4 O;void main(){float d=length(vec2(q.x-clamp(q.x,0.,L),q.y)),f=smoothstep(.06,.16,Z);float c=clamp(h-d+.5,0.,1.)*f;O=ch*c;if(h2>0.)O.r=clamp(h2-d+.5,0.,1.)*f;}`;
const pl=gl.createProgram();gl.attachShader(pl,sh(gl.VERTEX_SHADER,vl));gl.attachShader(pl,sh(gl.FRAGMENT_SHADER,fl));gl.linkProgram(pl);const ul={};for(const k of ['g','s','V','h','h2','ch'])ul[k]=gl.getUniformLocation(pl,k);
const eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,eb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,-1,1,-1,0,1,1,1]),gl.STATIC_DRAW);
const set=()=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);const at=(n,z,buf,st,o,dv)=>{const i=gl.getAttribLocation(pl,n);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,z,gl.FLOAT,false,st,o);gl.vertexAttribDivisor(i,dv)};at('e',2,eb,0,0,0);at('a',3,b,24,0,1);at('b',3,b,24,12,1);gl.bindVertexArray(vaF);return {v,b,n:0}};
let sb=new Float32Array(1<<18);const load=(o,l)=>{let n=0;for(const v of l)n+=Math.max(0,v.length-3)*2;if(sb.length<n)sb=new Float32Array(n*2);let k=0;for(const v of l)for(let i=0;i+5<v.length;i+=3){sb[k++]=v[i];sb[k++]=v[i+1];sb[k++]=v[i+2];sb[k++]=v[i+3];sb[k++]=v[i+4];sb[k++]=v[i+5]}gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferData(gl.ARRAY_BUFFER,sb.subarray(0,k),gl.DYNAMIC_DRAW);o.n=k/6;return o};
let LB=null,LR=null,LC=null,LG=null,bk='',cn=-1,tW=null,fw=null;const grid=()=>{const o=[],ln=f=>{const v=new Float32Array(73*3);for(let i=0;i<=72;i++){const [lo,la]=f(i/72),c=Math.cos(la*D);v[i*3]=c*Math.sin(lo*D);v[i*3+1]=c*Math.cos(lo*D);v[i*3+2]=Math.sin(la*D)}o.push(v)};for(let a=-180;a<180;a+=15)ln(q=>[a,-90+180*q]);for(let a=-75;a<=75;a+=15)ln(q=>[-180+360*q,a]);return o};
const lines=(W,H,r,g)=>{if(!tW){tW=gl.createTexture();fw=gl.createFramebuffer()}gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tW);if(tW.w!==W||tW.h!==H){tW.w=W;tW.h=H;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,fw);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tW,0)}
 gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fw);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(pl);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.uniform4f(ul.g,g.cx*r,g.cy*r,g.R*r,0);gl.uniform4f(ul.s,Math.sin(S.globe.lat*D),Math.cos(S.globe.lat*D),Math.sin(S.globe.lon*D),Math.cos(S.globe.lon*D));gl.uniform2f(ul.V,W,H);
 const go=(o,h,h2,c)=>{if(!o||!o.n)return;gl.bindVertexArray(o.v);gl.uniform1f(ul.h,h*r);gl.uniform1f(ul.h2,h2*r);gl.uniform4f(ul.ch,...c);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.n)};const K=g.R*6.283,z=Math.log2(K/2400);
 if(S.lay.grid)go(LG||(LG=load(set(),grid())),.5,0,[0,0,0,1]);
 if(S.lay.water){if(!LR)LR=[1,2,3,4].map(k=>load(set(),HB.rivV.filter(v=>v[0]===k).map(v=>v[1])));LR.forEach((o,i)=>{const k=i+1;if(k<=2.4+z*1.4)go(o,HB.clamp(1.9-k*.3+z*.5,.7,3)/2,0,[0,0,1,0])});if(z>.3){const n=HB.canN();if(n!==cn){cn=n;LC=load(LC||set(),HB.canV.filter(c=>c[0]<=HB.y).flatMap(c=>c[1]))}go(LC,HB.clamp(1+z*.5,1.2,3)/2,0,[0,0,1,0])}}
 if(S.lay.line){if(bk!==HB.actKey){bk=HB.actKey;LB=load(LB||set(),HB.edges(HB.act).flatMap(e=>HB.arcR(e[0])))}go(LB,1.3,.62,[0,1,0,0])}
 gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tW);gl.bindVertexArray(vaF);gl.useProgram(pr)};
const LCOL={atlas:[[1,1,1,1],[.302,.624,.714,1]],chalk:[[1,1,1,.75],[.588,.804,.882,.7]],blank:[[.357,.416,.431,1],[.302,.624,.714,1]]};
HB.globeGeom=()=>{const W=innerWidth,H=innerHeight-HB.foot();return {cx:W/2,cy:H/2+(HB.clean?0:18),R:Math.min(W,H)*(HB.clean?.44:.415)*S.globe.z}};
HB.globeDraw=()=>{const r=devicePixelRatio||1,W=Math.round(innerWidth*r),H=Math.round(innerHeight*r);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);const g=HB.globeGeom();lines(W,H,r,g);gl.uniform4f(u.lb,...LCOL[S.skin][0]);gl.uniform4f(u.lr,...LCOL[S.skin][1]);gl.uniform2f(u.c,g.cx*r,g.cy*r);gl.uniform1f(u.R,g.R*r);gl.uniform2f(u.o,S.globe.lon*D,S.globe.lat*D);gl.uniform1i(u.skin,S.skin==='atlas'?0:S.skin==='chalk'?1:2);gl.uniform1f(u.relief,S.lay.relief?1:0);gl.uniform1f(u.H,H);{const m=HB.gmix;gl.uniform1i(u.N,m?m.l.length:0);if(m){gl.uniform1f(u.mq,m.q);gl.uniform1f(u.ma,m.a??1);gl.uniform4fv(u.C,new Float32Array(m.l.flat()))}}gl.drawArrays(gl.TRIANGLES,0,3)};
HB.gp=(lon,lat)=>{const g=HB.gg,p=lat*D,l=(lon-S.globe.lon)*D,c=Math.cos(p),s=Math.sin(p),z=g.sl*s+g.cl*c*Math.cos(l);return [g.cx+g.R*c*Math.sin(l),g.cy-g.R*(g.cl*s-g.sl*c*Math.cos(l)),z]};
HB.gu=(x,y)=>{const g=HB.gg,X=(x-g.cx)/g.R,Y=-(y-g.cy)/g.R,r=X*X+Y*Y;if(r>=1)return null;const Z=Math.sqrt(1-r);return [((S.globe.lon+Math.atan2(X,Z*g.cl-Y*g.sl)/D+540)%360)-180,Math.asin(HB.clamp(Y*g.cl+Z*g.sl,-1,1))/D]};
HB.ggeo=()=>{const g=HB.globeGeom();g.sl=Math.sin(S.globe.lat*D);g.cl=Math.cos(S.globe.lat*D);g.s0=Math.sin(S.globe.lon*D);g.c0=Math.cos(S.globe.lon*D);HB.gg=g};
// 구 위의 선 (국경, 강)
HB.gline=(P,v,a,b)=>{const g=HB.gg;let on=false;for(let i=a*3,e=b*3;i<=e;i+=3){const A=v[i],B=v[i+1],C=v[i+2],sx=A*g.c0-B*g.s0,cz=B*g.c0+A*g.s0,z=g.sl*C+g.cl*cz;if(z<=.1||i>a*3&&B<0&&Math.abs(A)<2e-5&&Math.abs(v[i-3])<2e-5&&v[i-2]<0){on=false;if(z<=.1)continue}const X=g.cx+g.R*sx,Y=g.cy-g.R*(g.cl*C-g.sl*cz);if(on)P.lineTo(X,Y);else{P.moveTo(X,Y);on=true}}};
}
