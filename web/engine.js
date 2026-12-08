/* ============================================================
   MAYDAY — 1인칭 엔진 (three.js r128 · 터치/키보드 겸용)
   파일 : engine.js(엔진) → people.js(사람) → sky.js(창밖) → screens.js(화면) → scenes/*.js(장면) → main.js(시작)
   맵은 Blender 에서 만들고, 이름 규칙으로 엔진이 읽는다 (루나랜드와 같은 규칙) :
     COL_(사각 충돌) · COLC_(원기둥 충돌) · FLOOR_(밟는 바닥 높이) · LIGHT_(점광원, 속성 color·i·d)
     SPAWN(시작) · SPOT_<id>(사람 · 목적지 자리, 방향 포함) · IT_<id>(조사 대상)
   장면마다 맵 하나 — LEVEL.load(key) 로 바꿔 불러온다 (회의실 → 우주선 …)
   ============================================================ */
'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const IS_TOUCH=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window)||/[?&]touch/.test(location.search);      // ?touch : PC 에서 디벗(터치) 화면 점검
document.body.classList.toggle('touch',IS_TOUCH);

/* ---------------- 소리 (합성음 — 파일 없음) ---------------- */
const AUDIO={ctx:null,
  init(){ if(this.ctx){ if(this.ctx.state==='suspended') this.ctx.resume(); return; } try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} },
  tone(f,dur,type='sine',vol=.2,t0=0,slide=0){ const c=this.ctx; if(!c) return; const o=c.createOscillator(),g=c.createGain(), t=c.currentTime+t0;
    o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.05); },
  noise(dur,vol=.2,t0=0,freq=1200,type='lowpass'){ const c=this.ctx; if(!c) return; const n=c.sampleRate*dur|0, b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<n;i++) d[i]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type=type; f.frequency.value=freq; const g=c.createGain();
    const t=c.currentTime+t0; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(f).connect(g).connect(c.destination); s.start(t); },
  click(){ this.tone(1400,.03,'square',.05); },
  tick(){ this.tone(2400,.015,'square',.025); },
  beep(){ this.tone(880,.12,'sine',.12); this.tone(1320,.16,'sine',.1,.12); },
  // 무전 잡음 : 띠 거른 잡음이 끊기며 이어진다
  radio(sec){ const c=this.ctx; if(!c) return; const n=c.sampleRate*sec|0, b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); let g=1;
    for(let i=0;i<n;i++){ if(i%2400===0) g=Math.random()<.25?.15:.6+Math.random()*.4; d[i]=(Math.random()*2-1)*g; }
    const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1700; f.Q.value=.8; const v=c.createGain(); v.gain.value=.16;
    s.connect(f).connect(v).connect(c.destination); s.start(); },
  // 배경 웅웅거림 (건물 공조 · 선체) : level 0 ~ 1, 주파수 base
  humNode:null, hum(level,base=55){ const c=this.ctx; if(!c) return;
    if(!this.humNode){ const g=c.createGain(); g.gain.value=0; g.connect(c.destination); const os=[1,1.5,2.01].map((k,i)=>{ const o=c.createOscillator(), v=c.createGain(); o.frequency.value=base*k; v.gain.value=[.5,.2,.1][i]; o.connect(v).connect(g); o.start(); return o; }); this.humNode={g,os}; }
    this.humNode.os.forEach((o,i)=>o.frequency.setTargetAtTime(base*[1,1.5,2.01][i],c.currentTime,.5)); this.humNode.g.gain.setTargetAtTime(.045*level,c.currentTime,1); },
};
['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>AUDIO.init(),{capture:true,passive:true}));

/* ---------------- 렌더러 ---------------- */
const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!IS_TOUCH,powerPreference:'high-performance'});
// 태블릿(디벗) : 그래픽 메모리를 줄인다 — GLB 속 그림을 한 변 TEXCAP 까지만 (작은 그림은 키우지 않는다 · 예전엔 512 를 1024 로 키워 메모리를 4 배 썼다) · 확인용 ?lite
// 4.28 : GLB 그림은 전부 1024 이하라 TEXCAP 1024 로는 하나도 줄지 않았다(2부 그림 약 1.5 GB) → 태블릿은 512 (한 변 절반 = 메모리 1/4)
const LITE=IS_TOUCH||/[?&]lite/.test(location.search), TEXCAP=512;
if(LITE&&typeof createImageBitmap!=='undefined'){ const cib=createImageBitmap.bind(window);
  window.createImageBitmap=(src,...a)=>!(src instanceof Blob)||a.length>1?cib(src,...a):cib(src,a[0]).then(bm=>{ const s=TEXCAP/Math.max(bm.width,bm.height); if(s>=1) return bm;
    return cib(bm,{resizeWidth:Math.round(bm.width*s),resizeHeight:Math.round(bm.height*s),resizeQuality:'medium'}).finally(()=>bm.close()); }); }
renderer.setPixelRatio(Math.min(devicePixelRatio,LITE?1:2)); renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0;
// 디벗(갤럭시 탭 · Mali) GPU 안전장치 : 반사광 계산이 넘쳐 화면이 하얗게 덮이는 문제 (루나랜드 safeShaders 그대로)
(function safeShaders(){ const C=THREE.ShaderChunk, a='float D = D_GGX( alpha, dotNH );', r='return F * ( G * D );';
  if(!C.bsdfs.includes(a)||!C.bsdfs.includes(r)) return console.warn('safeShaders : three.js 셰이더가 바뀌었다');
  C.bsdfs=C.bsdfs.split(a).join('vec3 nxh_ = cross( normal, halfDir ); float k_ = alpha / max( dot( nxh_, nxh_ ) + pow2( dotNH * alpha ), 1e-8 ); float D = min( RECIPROCAL_PI * k_ * k_, 6e4 );')
    .split(r).join('return min( F * ( G * D ), vec3( 6e4 ) );');
  C.tonemapping_fragment='{ float s_ = gl_FragColor.r + gl_FragColor.g + gl_FragColor.b; if( !( s_ >= 0.0 && s_ < 1e6 ) ) gl_FragColor.rgb = vec3( 0.0 ); }'+String.fromCharCode(10)+C.tonemapping_fragment; })();
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x020304);
const camera=new THREE.PerspectiveCamera(70,1,0.05,2000); scene.add(camera);
function resize(){ renderer.setSize(innerWidth,innerHeight,false); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize',resize); resize();

/* ---------------- 상태 · 충돌 ---------------- */
const P={x:0,z:0,y:0,vy:0,eye:1.66,yaw:0,pitch:0,vx:0,vz:0,r:0.3,speed:2.2,free:false};
const FLOORS=[], COL=[], CIRC=[], INTER=[], TICK=[];
/* 5.7 : 매 프레임 일 목록에서 빼기 — 이미 빠진 것을 빼려 하면 indexOf −1 → splice(−1) 이 맨 끝(방금 넣은 기다리기)을 지웠다 → 미션이 영영 멈췄다 */
function untick(f){ const i=TICK.indexOf(f); if(i>=0) TICK.splice(i,1); }
const TICKERR=new WeakSet();
const WORLD=new THREE.Group(); scene.add(WORLD);
const S={phase:'title',flags:{},t:0,busy:false,run:false};
function floorAt(x,z){ let y=0; for(const f of FLOORS){ if(x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2) y=Math.max(y,f.y); } return y; }

/* ---------------- 몸 충돌 (복셀) ----------------
   맵에 보이는 메시를 가로 10 cm · 세로 5 cm 칸으로 채워 둔다 → 의자 · 탁자 · 벽 · 캡슐 어디에나 부딪힌다
   몸은 발(P.y) ~ 머리(P.y+BODY). 발 위 STEP 까지의 턱은 그냥 올라서고, 점프하면 더 높은 것도 올라선다 · ?nosolid 끄기
   ★ 칸 채우기는 일꾼(Web Worker)이 화면 뒤에서 한다 — 화면이 멈추지 않는다.
     맵 묶음마다 한 번만 계산해 두고(SOLID.extract → 칸 목록 캐시), 다시 들어가면 그 목록을 찍기만 한다.
     장면이 LEVEL.solids 에 넣은 것(캡슐 · 가구)만 매번 새로 계산한다 */
const BODY=1.75, STEP=.38, GRAV=13, JUMP=4.3;
const SOLID={g:null,c:.1,cy:.05,want:false,seq:0, holes:[],      // holes : [x1,z1,x2,z2,y1,y2] 몸이 지나갈 길 — 보이는 문틀보다 칸이 두툼해 막히는 곳만 비운다
  worker:null, jobs:new Map(), jid:0,
  // 일꾼 : 메시들(정점 · 삼각형 · 행렬)을 받아 막힌 칸 번호 (i,j,k)를 돌려준다 (세계 격자 : 원점 0, 칸 c · cy)
  run(meshes){ if(!this.worker){ const src=`onmessage=e=>{ const {id,meshes,c,cy}=e.data, seen=new Set(), out=[]; const s=c*.7;
      const A=[0,0,0],B=[0,0,0],C=[0,0,0];
      const tf=(m,p,i,o)=>{ const x=p[i*3],y=p[i*3+1],z=p[i*3+2]; o[0]=m[0]*x+m[4]*y+m[8]*z+m[12]; o[1]=m[1]*x+m[5]*y+m[9]*z+m[13]; o[2]=m[2]*x+m[6]*y+m[10]*z+m[14]; };
      const mark=(x,y,z)=>{ const i=Math.floor(x/c), j=Math.floor(y/cy), k=Math.floor(z/c), key=(i+4096)*16777216+(j+2048)*8192+(k+4096); if(!seen.has(key)){ seen.add(key); out.push(i,j,k); } };
      for(const {pos,idx,mat} of meshes){ const n=idx?idx.length:pos.length/3; for(const m of mat){
        for(let t=0;t+2<n;t+=3){ tf(m,pos,idx?idx[t]:t,A); tf(m,pos,idx?idx[t+1]:t+1,B); tf(m,pos,idx?idx[t+2]:t+2,C);
          const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2], vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
          const cx=uy*vz-uz*vy, cyy=uz*vx-ux*vz, cz=ux*vy-uy*vx; if(cx*cx+cyy*cyy+cz*cz<1e-8) continue;      // 넓이 0 삼각형 : 보이지 않는데 막는다
          const L=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(C[0]-B[0],C[1]-B[1],C[2]-B[2])), k=Math.max(1,Math.ceil(L/s));
          for(let u=0;u<=k;u++) for(let v=0;v<=k-u;v++){ const a=u/k,b=v/k; mark(A[0]+ux*a+vx*b,A[1]+uy*a+vy*b,A[2]+uz*a+vz*b); } } } }
      const r=new Int32Array(out); postMessage({id,cells:r},[r.buffer]); };`;
      this.worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'}))); this.worker.onmessage=e=>{ const j=this.jobs.get(e.data.id); this.jobs.delete(e.data.id); j&&j(e.data.cells); }; }
    return new Promise(res=>{ const id=++this.jid; this.jobs.set(id,res); this.worker.postMessage({id,meshes,c:this.c,cy:this.cy}); }); },
  // 물체들의 보이는 메시 → 일꾼에게 보낼 꾸러미 (같은 모양은 한 번만, 행렬만 여러 개)
  pack(objs){ const byGeo=new Map(); objs.forEach(obj=>{ obj.updateMatrixWorld(true); obj.traverseVisible(o=>{ if(!o.isMesh||o.material===PICK) return; const g=o.geometry, pa=g.attributes.position; if(!pa) return;
      let e=byGeo.get(g); if(!e){ const n=pa.count, pos=new Float32Array(n*3); for(let i=0;i<n;i++){ pos[i*3]=qv(pa,i,0); pos[i*3+1]=qv(pa,i,1); pos[i*3+2]=qv(pa,i,2); }
        e={pos,idx:g.index?Uint32Array.from(g.index.array):null,mat:[]}; byGeo.set(g,e); } e.mat.push(Array.from(o.matrixWorld.elements)); }); }); return [...byGeo.values()]; },
  // 맵 묶음의 칸 목록 (캐시) — LEVEL.build 가 부른다
  extract(objs){ if(/[?&]nosolid/.test(location.search)) return Promise.resolve(new Int32Array(0)); return this.run(this.pack(objs)); },
  // 지금 세계의 격자를 만든다 : 묶음들의 칸(캐시) + 장면이 넣은 것(새로 계산)
  async build(){ this.want=false; const my=++this.seq, t0=performance.now(); if(/[?&]nosolid/.test(location.search)){ this.g=null; return; }
    const stat=await Promise.all(LEVEL.solidTris.map(b=>b.tris)); const dyn=LEVEL.solids.filter(o=>!o.userData.static&&o.parent);
    const dynCells=dyn.length?await this.run(this.pack(dyn)):new Int32Array(0); if(my!==this.seq) return;
    // 몸 · 점프가 닿는 높이(4.2 m)까지만 · 한 칸 = 1 비트 (함선 전체 75 × 36 m 도 몇 MB)
    const JMAX=Math.floor(4.2/this.cy); let lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9];
    for(const a of [...stat,dynCells]) for(let t=0;t<a.length;t+=3){ if(a[t+1]>JMAX) continue; for(let d=0;d<3;d++){ const v=a[t+d]; if(v<lo[d]) lo[d]=v; if(v>hi[d]) hi[d]=v; } }
    if(lo[0]>hi[0]){ this.g=null; return; }
    const nx=hi[0]-lo[0]+3, ny=hi[1]-lo[1]+3, nz=hi[2]-lo[2]+3; if(nx*ny*nz>400e6) return console.warn('SOLID : 맵이 너무 커서 끈다');
    const g=new Uint32Array(Math.ceil(nx*ny*nz/32)), i0=lo[0]-1, j0=lo[1]-1, k0=lo[2]-1;
    for(const a of [...stat,dynCells]) for(let t=0;t<a.length;t+=3){ if(a[t+1]>JMAX) continue; const i=((a[t+1]-j0)*nz+(a[t+2]-k0))*nx+(a[t]-i0); g[i>>>5]|=1<<(i&31); }
    const cl=(v,n)=>Math.max(0,Math.min(n-1,v));
    for(const [x1,z1,x2,z2,y1,y2] of this.holes) for(let j=cl(Math.floor(y1/this.cy)-j0,ny);j<=cl(Math.floor(y2/this.cy)-j0,ny);j++) for(let k=cl(Math.floor(z1/this.c)-k0,nz);k<=cl(Math.floor(z2/this.c)-k0,nz);k++)
      for(let i=cl(Math.floor(x1/this.c)-i0,nx);i<=cl(Math.floor(x2/this.c)-i0,nx);i++){ const n=(j*nz+k)*nx+i; g[n>>>5]&=~(1<<(n&31)); }
    Object.assign(this,{g,nx,ny,nz,x0:i0*this.c,y0:j0*this.cy,z0:k0*this.c}); console.log('SOLID',Math.round(performance.now()-t0)+' ms',stat.length+' 묶음'); },
  // 둘레 r 안 · 높이 y1~y2 에 막힌 칸이 있나
  hit(x,z,y1,y2,r){ if(!this.g) return false; const c=this.c, rr=(r+c*.35)**2;
    const i1=Math.max(0,Math.floor((x-r-this.x0)/c)), i2=Math.min(this.nx-1,Math.floor((x+r-this.x0)/c)), k1=Math.max(0,Math.floor((z-r-this.z0)/c)), k2=Math.min(this.nz-1,Math.floor((z+r-this.z0)/c));
    const j1=Math.max(0,Math.floor((y1-this.y0)/this.cy)), j2=Math.min(this.ny-1,Math.floor((y2-this.y0)/this.cy));
    for(let k=k1;k<=k2;k++) for(let i=i1;i<=i2;i++){ const dx=this.x0+(i+.5)*c-x, dz=this.z0+(k+.5)*c-z; if(dx*dx+dz*dz>rr) continue;
      for(let j=j1;j<=j2;j++){ const n=(j*this.nz+k)*this.nx+i; if(this.g[n>>>5]>>>(n&31)&1) return true; } } return false; },
  // 발밑 : yMax 아래에서 가장 높은 막힌 칸의 윗면 (없으면 null)
  top(x,z,yMax,r){ if(!this.g) return null; for(let j=Math.min(this.ny-1,Math.floor((yMax-this.y0)/this.cy));j>=0;j--){ const y=this.y0+j*this.cy; if(this.hit(x,z,y+.001,y+.001,r)) return y+this.cy; } return null; },
};
function ground(x,z,y){ const t=SOLID.top(x,z,y+STEP,P.r*.6), f=floorAt(x,z); return t===null?f:Math.max(t,f); }
function blocked(x,z,r=P.r,h=BODY){ const y1=P.y+STEP, y2=P.y+h;
  for(const b of COL){ if(b.on&&!b.on()) continue; if(b.y2!==undefined&&(b.y2<y1||b.y1>y2)) continue; if(x+r>b.x1&&x-r<b.x2&&z+r>b.z1&&z-r<b.z2) return true; }
  for(const c of CIRC){ if(c.on&&!c.on()) continue; const dx=x-c.x,dz=z-c.z,rr=c.r+r; if(dx*dx+dz*dz<rr*rr) return true; }
  if(typeof PEOPLE!=='undefined') for(const p of PEOPLE.list){ if(p.solid===false) continue; const w=p.wrap.position, dx=x-w.x, dz=z-w.z, rr=(p.pose==='sit'?.34:.26)+r; if(dx*dx+dz*dz<rr*rr&&y1<w.y+1.8) return true; }
  return SOLID.hit(x,z,y1,y2,r); }
// 끼었을 때 (4.19) : 예전에는 어느 쪽으로든 그냥 움직였다 → 점프로 가구에 살짝 끼운 뒤 벽을 뚫고 배 밖으로 나갈 수 있었다
//   몸이 끼지 않는 만큼 가늘게 보고(r 의 85 % … 30 %) 그보다 깊이 들어가는 쪽으로는 못 간다 · 한가운데까지 박혔으면 마지막 빈자리(P.ok) 쪽으로만
function move(dx,dz){ let r=P.r, h=BODY; const L=Math.hypot(dx,dz); if(!L) return; const k2=k=>!blocked(P.x,P.z,P.r*k,1.1);
  if(!blocked(P.x,P.z)) P.ok={x:P.x,z:P.z};
  else { const k=[.85,.7,.5,.3].find(k=>!blocked(P.x,P.z,P.r*k)); if(k) r=P.r*k;
    else if(k2(1)||k2(.7)||k2(.4)){ h=1.1; r=P.r*(k2(1)?1:k2(.7)?.7:.4); }      // 머리만 낮은 천장에 걸렸다 : 허리까지만 본다
    else { const o=P.ok, d=o?Math.hypot(o.x-P.x,o.z-P.z):9; if(d>1.6){ P.x+=dx; P.z+=dz; } else if(d>.01){ const s=Math.min(d,L); P.x+=(o.x-P.x)/d*s; P.z+=(o.z-P.z)/d*s; } return; } }
  const n=r<P.r?Math.ceil(L/.04):1; dx/=n; dz/=n;
  for(let i=0;i<n;i++){ let ax=dx, az=dz;
    if(!blocked(P.x+ax,P.z,r,h)) P.x+=ax; else for(let k=0;k<4;k++){ ax*=.5; if(!blocked(P.x+ax,P.z,r,h)){ P.x+=ax; break; } }
    if(!blocked(P.x,P.z+az,r,h)) P.z+=az; else for(let k=0;k<4;k++){ az*=.5; if(!blocked(P.x,P.z+az,r,h)){ P.z+=az; break; } } } }
function addBox(x1,z1,x2,z2,on){ COL.push({x1:Math.min(x1,x2),z1:Math.min(z1,z2),x2:Math.max(x1,x2),z2:Math.max(z1,z2),on}); }

/* ---------------- 입력 : 키보드 · 마우스 끌기 · 터치(왼쪽 조이스틱 · 오른쪽 시점) ---------------- */
const keys={};
addEventListener('keydown',e=>{ keys[e.code]=true;
  if(TALK.on&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){ e.preventDefault(); TALK.next(); return; }
  if(S.phase!=='play') return;
  if(e.code==='Space'){ e.preventDefault(); if(!e.repeat) P.jump=true; }
  if(e.code==='KeyE'&&!S.busy) tryInteract(); if(e.code==='Escape'&&$('#doc').classList.contains('on')) closeDoc(); });
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; });      // 창을 벗어나면 누르던 키를 놓은 것으로 (돌아왔을 때 혼자 걷던 것 — 4.19)
const stick={id:null,cx:0,cy:0,dx:0,dy:0}, look={id:null,lx:0,ly:0,sx:0,sy:0,t0:0,moved:false};
const stickEl=$('#stick'), knob=$('#knob');
canvas.addEventListener('pointerdown',e=>{ if(TALK.on&&!P.look){ TALK.next(); return; } if((S.busy&&!P.look)||S.phase!=='play') return; canvas.setPointerCapture(e.pointerId);
  if(stick.id===null&&e.pointerType==='touch'&&e.clientX<innerWidth*.45&&P.free){ stick.id=e.pointerId; stick.cx=e.clientX; stick.cy=e.clientY;
    stickEl.style.left=(e.clientX-70)+'px'; stickEl.style.top=(e.clientY-70)+'px'; stickEl.style.bottom='auto'; stickEl.classList.add('live'); setStick(e.clientX,e.clientY); return; }
  if(look.id===null){ look.id=e.pointerId; look.lx=look.sx=e.clientX; look.ly=look.sy=e.clientY; look.t0=performance.now(); look.moved=false; } });
canvas.addEventListener('pointermove',e=>{ if(e.pointerId===stick.id){ setStick(e.clientX,e.clientY); return; }
  if(e.pointerId!==look.id) return; const dx=e.clientX-look.lx, dy=e.clientY-look.ly; look.lx=e.clientX; look.ly=e.clientY;
  if(Math.hypot(e.clientX-look.sx,e.clientY-look.sy)>8) look.moved=true; if(window.dragHook){ dragHook(dx,dy,e); return; } if(!P.free&&!P.look) return;
  const k=e.pointerType==='touch'?.0048:.0032; P.yaw-=dx*k; P.pitch=clamp(P.pitch-dy*k,-1.3,1.3); });
function endPointer(e){ if(e.pointerId===stick.id){ stick.id=null; stick.dx=stick.dy=0; knob.style.transform=''; stickEl.classList.remove('live'); stickEl.style.left=stickEl.style.top=stickEl.style.bottom=''; return; }
  if(e.pointerId===look.id){ look.id=null; if(!look.moved&&performance.now()-look.t0<400){ if(TALK.on) TALK.next(); else tapAt(e.clientX,e.clientY); } } }
canvas.addEventListener('pointerup',endPointer); canvas.addEventListener('pointercancel',endPointer);
function setStick(x,y){ let dx=x-stick.cx, dy=y-stick.cy; const m=Math.hypot(dx,dy), R=60; if(m>R){ dx=dx/m*R; dy=dy/m*R; } stick.dx=dx/R; stick.dy=dy/R; knob.style.transform=`translate(${dx}px,${dy}px)`; }
// 두 손가락 벌리기 · 휠 : 장면이 pinchHook(k) 를 두면 크게 작게 (함교 홀로그램)
const touches=new Map(); let pinchD=0;
canvas.addEventListener('pointerdown',e=>{ touches.set(e.pointerId,[e.clientX,e.clientY]); pinchD=0; },{capture:true});
canvas.addEventListener('pointermove',e=>{ if(!touches.has(e.pointerId)) return; touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size===2&&window.pinchHook){ const [a,b]=[...touches.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(pinchD) pinchHook(d/pinchD); pinchD=d; } },{capture:true});
['pointerup','pointercancel'].forEach(t=>canvas.addEventListener(t,e=>{ touches.delete(e.pointerId); pinchD=0; },{capture:true}));
canvas.addEventListener('wheel',e=>{ if(window.pinchHook){ e.preventDefault(); pinchHook(Math.exp(-e.deltaY*.0015)); } },{passive:false});
$('#run').addEventListener('pointerdown',e=>{ e.stopPropagation(); S.run=!S.run; e.currentTarget.classList.toggle('on',S.run); AUDIO.click(); });
$('#jump').addEventListener('pointerdown',e=>{ e.stopPropagation(); P.jump=true; });

/* ---------------- 조사 (레이캐스트) ---------------- */
const ray=new THREE.Raycaster(); ray.far=4; let hot=null;
const PICK=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});     // 보이지 않는 탭 판정용
PICK.visible=false;      // 4.28 : 투명해도 그리기는 했다(복도에서만 draw call 76 번) → 그리지 않는다 · 레이캐스트(탭 판정)는 재질의 visible 을 보지 않아 그대로 된다
function pick(nx,ny){ ray.setFromCamera(new THREE.Vector2(nx,ny),camera); ray.camera=camera; const list=INTER.filter(i=>i.mesh.visible!==false&&(!i.enabled||i.enabled()));
  const hits=ray.intersectObjects(list.map(i=>i.mesh),true);
  for(const h of hits){ let o=h.object; while(o){ const it=list.find(i=>i.mesh===o); if(it) return h.distance<=(it.range||2.6)?it:null; o=o.parent; } } return null; }
const faceOn=()=>typeof LARVA!=='undefined'&&!!LARVA.grab;      // 2부 : 애벌레가 얼굴에 붙은 동안 (연타가 옷장 · 문까지 누르지 않게)
function tapAt(cx,cy){ if(!P.free||S.busy||faceOn()) return; const it=pick(cx/innerWidth*2-1,-(cy/innerHeight)*2+1); if(it){ AUDIO.click(); it.fn(); } }
function tryInteract(){ if(!P.free||S.busy||faceOn()) return; const it=hot||pick(0,0); if(it){ AUDIO.click(); it.fn(); } }
$('#act').addEventListener('pointerdown',e=>{ e.stopPropagation(); tryInteract(); });
// 조사 대상 붙이기 : mesh(또는 IT_ 이름), 이름표, 동작
function interact(mesh,name,fn,o={}){ if(typeof mesh==='string') mesh=LEVEL.items[mesh]; if(!mesh) return null; const it={mesh,name,fn,range:o.range,enabled:o.enabled}; INTER.push(it); return it; }

/* ---------------- 화면 글 ---------------- */
let toastT=0; function toast(s,ms=2400){ const t=$('#toast'); t.textContent=s; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),ms); }
function goal(s){ $('#goaltext').textContent=s||''; $('#goal').classList.toggle('on',!!s); if(s) AUDIO.tick(); }
function stamp(where,when){ $('#where').textContent=where; $('#when').textContent=when||''; }
function cine(on){ document.body.classList.toggle('cine',on); }      // 연출 중 : HUD 숨김
function busy(){ S.busy=TALK.on||$('#doc').classList.contains('on'); document.body.classList.toggle('talking',TALK.on); if(S.busy){ stick.dx=stick.dy=0; } }
function doc(title,html,dt=''){ return new Promise(res=>{ const d=$('#doc'); d.querySelector('h2').textContent=title; d.querySelector('.body').innerHTML=html; d.querySelector('.dt').textContent=dt;
  d.classList.add('on'); busy(); d.querySelector('.close').onclick=()=>{ closeDoc(); res(); }; }); }
function closeDoc(){ $('#doc').classList.remove('on'); AUDIO.click(); busy(); }
const fadeEl=$('#fade');
// 화면이 어두운 채 1초 넘게 이어지면 '이동 중 …' (멈춘 게 아니라 넘어가는 중) · fade.next 로 다음 한 번의 글을 정한다 (예 : '동면 중') · 불러오기 막대(#loading)가 떠 있으면 숨긴다
//   멈춤(오류)은 따로 : 처리 못 한 오류가 나면 같은 자리에 빨간 글로 '오류 — 새로 고침'
const fadeMsg=(()=>{ const e=document.createElement('div'); e.id='fademsg'; document.body.appendChild(e); return e; })(); let fadeT=0;
function fade(on,ms=900){ fadeEl.style.transitionDuration=ms+'ms'; fadeEl.classList.toggle('on',on); clearTimeout(fadeT); if(!fadeMsg.classList.contains('err')) fadeMsg.classList.remove('on');
  if(on){ const t=fade.next||'이동 중'; fade.next=null; fadeT=setTimeout(()=>{ if(fadeEl.classList.contains('on')&&!fadeMsg.classList.contains('err')&&!$('#loading').classList.contains('on')){ fadeMsg.textContent=t; fadeMsg.classList.add('on'); } },ms+1000); }
  return sleep(ms); }
function stopped(e){ console.error(e); if(!fadeEl.classList.contains('on')||(e&&/NotAllowed|Abort/.test(e.name))) return;      // 어두운 화면에서 멈췄을 때만 (소리 재생 거절 같은 것은 빼고)
  fadeMsg.textContent='오류로 멈췄습니다 — 새로 고침(F5) 해 주세요'; fadeMsg.classList.add('on','err'); }
addEventListener('unhandledrejection',e=>stopped(e.reason)); addEventListener('error',e=>{ if(e.error) stopped(e.error); });
async function card(kick,title,sub,ms=3200){ const c=$('#card'); c.querySelector('.kick').textContent=kick; c.querySelector('.title').textContent=title; c.querySelector('.sub').textContent=sub||'';
  c.classList.add('on'); await sleep(ms); c.classList.remove('on'); await sleep(700); }

/* ---------------- 교신 자막 (대화) ----------------
   TALK.say([{who,t,ch,kind,npc}, …]) → Promise. kind : ''(사람) · 'me'(크리스 독백) · 'vega'(함선 AI) · 'radio'(무전)
   말하는 동안 npc.talking = true (people.js 가 턱 · 고개를 움직인다) */
const TALK={on:false,q:[],i:0,res:null,timer:0,full:'',
  say(lines){ return new Promise(res=>{ const pr=this.on?this.res:null; this.q=lines; this.i=0; this.res=res; if(pr) Promise.resolve().then(pr);      /* 5.7 : 대사 위에 대사가 겹치면 앞 대사를 기다리던 일(미션)이 영영 풀려나지 못했다 → 앞 것은 끝난 것으로 */ this.on=true; $('#talk').classList.add('on'); busy(); this.show(); }); },
  show(){ const L=this.q[this.i], el=$('#talk'); this.n++; this.full=L.t; el.className='on '+(L.kind||'');
    el.querySelector('.name').textContent=L.who||(L.kind==='me'?'크리스':''); el.querySelector('.ch').textContent=L.ch||(L.kind==='vega'?'VEGA':L.kind==='radio'?'무전':L.kind==='me'?'생각':'현장');
    const t=el.querySelector('.txt'); t.textContent=''; let k=0; clearInterval(this.timer); TALK.speaker(L.npc);
    if(L.fx) L.fx();
    this.timer=setInterval(()=>{ k++; t.textContent=L.t.slice(0,k); if(k%3===0&&L.kind==='vega') AUDIO.tick(); if(k>=L.t.length){ clearInterval(this.timer); el.classList.add('done'); TALK.speaker(null); this.arm(L); } },L.kind==='vega'?28:24); },
  // 저절로 넘어가는 줄(auto) : 글이 다 뜬 뒤 — 눌러서 다 띄웠을 때도 (예전엔 누르면 멈춰 섰다) · 그 줄일 때만(n) (앞 대화의 시계가 다음 대화를 넘기던 것 — 4.19)
  n:0, arm(L){ if(!L||!L.auto) return; const n=this.n, go=()=>{ if(!this.on||this.n!==n) return; const v=typeof VOICE!=='undefined'&&VOICE.el; if(v&&!v.ended&&!v.paused) return setTimeout(go,150); this.next(); }; setTimeout(go,L.auto); },
  next(){ const t=$('#talk .txt'); if(t.textContent.length<this.full.length){ clearInterval(this.timer); t.textContent=this.full; $('#talk').classList.add('done'); TALK.speaker(null); this.arm(this.q[this.i]); return; }
    this.i++; if(this.i<this.q.length) return this.show();
    this.on=false; $('#talk').classList.remove('on'); TALK.speaker(null); busy(); const r=this.res; this.res=null; r&&r(); },
  cur:null, speaker(npc){ if(this.cur) this.cur.talking=false; this.cur=npc||null; if(npc) npc.talking=true; },
};
$('#talk').addEventListener('pointerdown',e=>{ e.stopPropagation(); TALK.next(); });

/* ---------------- 카메라 연출 ---------------- */
let camAnim=null;
function yawTo(x,z){ const a=Math.atan2(-(x-P.x),-(z-P.z)); return P.yaw+Math.atan2(Math.sin(a-P.yaw),Math.cos(a-P.yaw)); }
function pitchTo(x,y,z){ return Math.atan2(y-(P.y+P.eye),Math.hypot(x-P.x,z-P.z)); }
// 고개는 늘 가까운 쪽으로 돈다 (목표 yaw 를 지금 yaw ±π 안으로 — 180° 넘게 반대로 돌던 것을 고침)
function camTo(to,dur){ if(to.yaw!==undefined){ to={...to}; to.yaw=P.yaw+Math.atan2(Math.sin(to.yaw-P.yaw),Math.cos(to.yaw-P.yaw)); } return new Promise(res=>{ camAnim={from:{x:P.x,z:P.z,y:P.y,yaw:P.yaw,pitch:P.pitch,eye:P.eye},to,t:0,dur,res}; }); }
function lookAt(x,y,z,dur=1.2){ return camTo({yaw:yawTo(x,z),pitch:pitchTo(x,y,z)},dur); }
function tickCam(dt){ if(!camAnim) return; camAnim.t+=dt; const k=Math.min(1,camAnim.t/camAnim.dur), e=k<.5?2*k*k:-1+(4-2*k)*k, f=camAnim.from, t=camAnim.to;
  for(const n of ['x','z','y','yaw','pitch','eye']) P[n]=lerp(f[n],t[n]??f[n],e); if(k>=1){ const r=camAnim.res; camAnim=null; r(); } }
function warp(x,z,yaw){ P.x=x; P.z=z; P.y=floorAt(x,z); P.vx=P.vz=0; if(yaw!==undefined) P.yaw=yaw; P.pitch=0; }

/* ---------------- GLB ---------------- */
const gltfLoader=new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder), GLB={};   // GLB 는 meshopt 로 줄여 둔다 (tools/pack.mjs)
async function loadGLB(key){ if(!GLB[key]) GLB[key]=fetch('web/assets/'+key+'.glb?v='+(window.V||'')).then(r=>{ if(!r.ok) throw new Error(key+'.glb '+r.status); return r.arrayBuffer(); });
  const buf=await GLB[key]; return new Promise((res,rej)=>gltfLoader.parse(buf,'',g=>{ g.scene.userData.animations=g.animations||[]; liteMaps(g.scene); res(g.scene); },rej)); }
/* 5.7 디벗 렉 : 1호를 미리 풀어 두면 그림이 534 MB (디벗 목표 300 MB) — 그중 색이 아닌 지도(요철 · 거칠기 · 금속 · 그늘 · 발광)가 330 MB
   태블릿은 이 지도들만 한 변 256 으로 줄인다 (메모리 1/4 · 색 그림은 512 그대로라 눈에 띄는 차이는 작다) */
const LITEMAP=['normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','bumpMap','clearcoatNormalMap'], LITESZ=256, LITEC=new WeakMap();
function liteMaps(root){ if(!LITE) return; const use=new Map();
  root.traverse(o=>{ if(!o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ for(const k in m){ const t=m[k]; if(!t||!t.isTexture||!t.image) continue; const u=use.get(t.image)||[]; u.push([t,LITEMAP.includes(k)]); use.set(t.image,u); } }); });
  use.forEach((u,im)=>{ if(!im.width||Math.max(im.width,im.height)<=LITESZ||u.some(x=>!x[1])) return;
    let c=LITEC.get(im); if(!c){ const s=LITESZ/Math.max(im.width,im.height); c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*s)); c.height=Math.max(1,Math.round(im.height*s)); c.getContext('2d').drawImage(im,0,0,c.width,c.height); LITEC.set(im,c); }
    u.forEach(([t])=>{ t.image=c; t.needsUpdate=true; }); }); }
// 받아만 두기 (풀지 않는다) : 회의 장면 동안 함선 파일을 내려받아 둔다
function prefetch(keys){ keys.forEach(key=>{ if(!GLB[key]) GLB[key]=fetch('web/assets/'+key+'.glb?v='+(window.V||'')).then(r=>{ if(!r.ok) throw new Error(key+'.glb '+r.status); return r.arrayBuffer(); }); GLB[key].catch(()=>delete GLB[key]); }); }
const texLoader=new THREE.TextureLoader();
// 태블릿 : 2048 보다 큰 하늘 · 행성 그림(예 : 밤 도시 4096)은 절반으로 줄여 올린다
function loadTex(file){ return new Promise((res,rej)=>texLoader.load('web/assets/'+file+'?v='+(window.V||''),t=>{ t.encoding=THREE.sRGBEncoding;
  const im=t.image; if(LITE&&im&&im.width>2048){ const k=2048/im.width, c=document.createElement('canvas'); c.width=2048; c.height=Math.round(im.height*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height); t.image=c; }
  res(t); },undefined,rej)); }

// 미리 데우기용 화면 밖 그림판 : 색 인코딩을 화면과 같게 (4.41) — 다르면 three 가 셰이더 열쇠를 달리 잡아, 데워 둔 셰이더를 화면에서 못 쓰고 처음부터 다시 만들었다
// 지금 장면의 빛 개수 (셰이더 열쇠) — 장면마다 적어 두고 다음에 미리 데울 때 그대로 쓴다
function lightSpec(save){ const c={}; scene.traverseVisible(o=>{ if(o.isLight) c[o.type]=(c[o.type]||0)+1; }); if(save) try{ localStorage.setItem('mayday.ls.'+save,JSON.stringify(c)); }catch(_){} return c; }
function savedSpec(k,def){ try{ return JSON.parse(localStorage.getItem('mayday.ls.'+k))||def; }catch(_){ return def; } }
function warmRT(w,h){ const rt=new THREE.WebGLRenderTarget(w,h); rt.texture.encoding=renderer.outputEncoding; return rt; }
/* ---------------- 맵 (장면) ----------------
   LEVEL.load(key) : 앞 맵을 비우고 web/assets/<key>.glb 를 읽어 이름 규칙대로 충돌 · 자리 · 조사 대상을 만든다
   재질 이름이 baked_ 로 시작하면 조명이 그림에 구워진 것 → 빛 계산 없이 그대로 보인다 (태블릿에서 가볍고 실사처럼)
   ★ 맵 하나는 한 번만 푼다 (LEVEL.build → 묶음 캐시) : 다시 들어갈 때는 붙이기만 한다 — 그림 · 모양이 이미 그래픽 메모리에 있어서 바로 뜬다
     LEVEL.preload(keys) : 컷신 동안 미리 풀어 둔다 (함선) */
const LEVEL={key:null,root:null,spawn:{x:0,z:0,yaw:0},spots:{},items:{},lights:[],cache:{},
  // solid : 보이는 메시로 몸 충돌을 만든다 (걸어 다니는 맵). 켜면 손으로 둔 COL_ · COLC_ 상자는 쓰지 않는다 (보이지 않는 벽이 생겨서)
  // prep(root) : 이름 규칙을 읽기 전에 맵을 손볼 때 (예 : 거꾸로 내보낸 의자 돌리기) — 묶음을 처음 만들 때 한 번만
  async load(key,o={}){ this.clear(); const r=await this.add(key,o); Object.assign(this,{key,root:r.root,spawn:r.spawn,spots:r.spots,items:r.items}); return r; },
  // build : 풀기 · 손보기 · 이름 규칙 읽기 · 배경 합치기까지 해서 묶음(group)으로 둔다. 세계에는 아직 붙이지 않는다
  build(key,{prep,ox=0,oz=0}={}){ const ck=key+'@'+ox+','+oz; if(this.cache[ck]) return this.cache[ck];
    return this.cache[ck]=(async()=>{ const root=await loadGLB(key), group=new THREE.Group(); group.name='LV_'+key; group.add(root); root.position.x=ox; root.position.z=oz; shareMats(root); if(prep) prep(root); root.updateMatrixWorld(true);
      const b={key,ox,oz,group,root,spawn:{x:ox,z:oz,yaw:0},spots:{},items:{},lights:[],cols:[],circs:[],floors:[]};
      const kill=[], bb=new THREE.Box3(), v=new THREE.Vector3(), q=new THREE.Quaternion(), e=new THREE.Euler();
      root.traverse(o=>{ const n=o.name||'';
        if(/^COLC_/.test(n)){ bb.setFromObject(o); b.circs.push({x:(bb.min.x+bb.max.x)/2,z:(bb.min.z+bb.max.z)/2,r:(bb.max.x-bb.min.x)/2}); kill.push(o); return; }
        if(/^COL_/.test(n)){ bb.setFromObject(o); b.cols.push([bb.min.x,bb.min.z,bb.max.x,bb.max.z]); kill.push(o); return; }
        if(/^FLOOR_/.test(n)){ bb.setFromObject(o); b.floors.push({x1:bb.min.x,x2:bb.max.x,z1:bb.min.z,z2:bb.max.z,y:bb.max.y}); kill.push(o); return; }
        if(/^LIGHT_/.test(n)){ const u=o.userData; o.getWorldPosition(v); b.lights.push({c:u.color||'#ffe2c0',i:u.i||1,d:u.d||10,p:v.clone()}); return; }
        if(n==='SPAWN'||/^SPOT_/.test(n)){ o.getWorldPosition(v); o.getWorldQuaternion(q); e.setFromQuaternion(q,'YXZ'); const p={x:v.x,y:v.y,z:v.z,yaw:e.y};
          if(n==='SPAWN') b.spawn=p; else b.spots[n.slice(5)]=p; return; }
        if(/^fog_volume/i.test(n)){ kill.push(o); return; }       // Blender 안개 부피 상자 : 웹에서는 회색 벽이 되고 길을 막는다
        if(/^IT_/.test(n)){ b.items[n.slice(3)]=o; dequant(o); }
        if(o.isMesh) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(/^baked_/i.test(m.name)) o.material=new THREE.MeshBasicMaterial({map:m.map,name:m.name}); });
      });
      kill.forEach(o=>o.parent&&o.parent.remove(o));
      delete GLB[key];                               // 풀어 둔 묶음이 있으니 내려받은 파일(메모리)은 놓는다
      b.merged=mergeStatic(root,group); [root,...b.merged].forEach(o=>o.userData.static=ck);
      b.tris=key==='launch'?Promise.resolve(new Int32Array(0)):SOLID.extract([root,...b.merged]);     // 몸 충돌 칸 목록 (일꾼이 화면 뒤에서) — 한 번만 · 발사대(수 km)는 걷지 않으니 빼다 (칸이 너무 많아 일꾼이 터진다)
      return b; })(); },
  preload(list){ return Promise.all(list.map(([k,o])=>this.build(k,o).catch(e=>console.warn('preload',k,e)))); },
  // add : 지금 세계를 지우지 않고 맵 하나를 더 올린다 (우주선 방들을 한 공간에) · ox = 세계에서 x 로 옮긴 만큼
  //   → 방 r = {key, ox, root, spawn, spots, items(세계 좌표), objs(그 방의 보이는 것들 — 숨기기 · 재질 바꾸기용), add(o)}
  async add(key,{solid=true,prep,ox=0,oz=0}={}){ const b=await this.build(key,{prep,ox,oz}); WORLD.add(b.group);
    const r={key,ox,oz,root:b.root,spawn:b.spawn,spots:b.spots,items:b.items,objs:[b.root,...b.merged],add(o){ WORLD.add(o); this.objs.push(o); return o; }};
    b.lights.forEach(d=>{ const l=new THREE.PointLight(new THREE.Color(d.c),d.i,d.d,1.6); l.position.copy(d.p); r.add(l); this.lights.push(l); });
    FLOORS.push(...b.floors); if(!solid){ b.cols.forEach(c=>addBox(...c)); CIRC.push(...b.circs); }
    if(solid){ this.solids.push(b.root,...b.merged); this.solidTris.push(b); SOLID.want=true; } return r; },
  solids:[], solidTris:[],
  clear(){ window.camHook=null; SOLID.g=null; SOLID.want=false; SOLID.holes=[]; this.solids=[]; this.solidTris=[]; LIGHTPOOL.stop(); if(SKYMASK.on) SKYMASK.set(false); WORLD.clear(); COL.length=CIRC.length=FLOORS.length=INTER.length=TICK.length=0; this.spots={}; this.items={}; this.lights=[]; hot=null;
    if(typeof PEOPLE!=='undefined') PEOPLE.clear(); if(typeof ALIEN!=='undefined') ALIEN.clear(); if(typeof SKY!=='undefined') SKY.clear(); },
  // 컷신 동안 : 묶음을 따로 만든 장면에 잠깐 올려 그림 · 모양 · 셰이더를 미리 준비한다 (함선과 같은 빛 구성 → 셰이더를 그대로 다시 쓴다)
  async warmBundles(keys){ const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0x000000,.3)); const d=new THREE.DirectionalLight(0xffffff,1); sc.add(d);
    // 4.41 : 함선 안과 빛 개수가 같아야 셰이더를 다시 쓴다 (예전엔 손전등 · 손 빛이 빠져 들어갈 때 셰이더 167 개를 처음부터 — 검은 화면 6~9 초)
    for(let i=0;i<LIGHTPOOL.n+1;i++){ const l=new THREE.PointLight(0xffffff,1,5,1.8); sc.add(l); } for(let i=0;i<(LITE?1:2);i++){ const s=new THREE.SpotLight(0xffffff,1,9,.6); sc.add(s,s.target); }
    const cam=new THREE.PerspectiveCamera(70,1,.05,2000), rt=warmRT(32,32);
    for(const ck of keys){ const b=await this.cache[ck]; if(!b||b.warm||b.group.parent) continue; b.warm=true; const off=[];
      sc.add(b.group); b.group.traverse(o=>{ if(o.isMesh&&o.frustumCulled){ o.frustumCulled=false; off.push(o); } });
      const prev=renderer.getRenderTarget(); renderer.setRenderTarget(rt); try{ renderer.compile(sc,cam); renderer.render(sc,cam); }catch(e){ console.warn(e); } renderer.setRenderTarget(prev);
      off.forEach(o=>o.frustumCulled=true); sc.remove(b.group); await new Promise(r=>{ let d=0; const f=()=>{ if(!d){ d=1; setTimeout(r,30); } }; requestAnimationFrame(f); setTimeout(f,120); }); }
    rt.dispose(); },
  // 다음 장면의 셰이더를 지금 데운다 (4.41) : 그 장면과 같은 개수의 빛(spec)을 둔 빈 장면에 재질만 같은 대역을 한 프레임에 하나씩
  //   → 다음 장면에 들어갈 때 셰이더를 처음부터 만들지 않는다 (PC 의 D3D 는 셰이더 하나에 0.15~0.2 초 — 소행성 지대 검은 화면 5.8 초였다)
  async prewarm(roots,spec){ const sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(70,1,.05,2000), rt=warmRT(16,16), mk={SpotLight:()=>new THREE.SpotLight(0xffffff,1,9,.6),PointLight:()=>new THREE.PointLight(0xffffff,1,5,1.8),HemisphereLight:()=>new THREE.HemisphereLight(0xffffff,0,.3),DirectionalLight:()=>new THREE.DirectionalLight(0xffffff,1)};
    for(const [k,n] of Object.entries(spec)) for(let i=0;i<n;i++){ const l=mk[k](); sc.add(l); if(l.target) sc.add(l.target); }
    const seen=new Set(), list=[]; roots.filter(Boolean).forEach(r=>r.traverse(o=>{ if(!o.material||!(o.isMesh||o.isPoints||o.isSprite)) return; for(const m of (Array.isArray(o.material)?o.material:[o.material])){ const k=m.uuid+(o.isInstancedMesh?'i':o.isSkinnedMesh?'s':''); if(seen.has(k)) continue; seen.add(k); list.push([o,m]); } }));
    for(const [o,m] of list){ let p; if(o.isInstancedMesh) p=new THREE.InstancedMesh(o.geometry,m,1); else if(o.isSkinnedMesh){ p=new THREE.SkinnedMesh(o.geometry,m); p.bind(o.skeleton,o.bindMatrix); } else if(o.isPoints) p=new THREE.Points(o.geometry,m); else if(o.isSprite) p=new THREE.Sprite(m); else p=new THREE.Mesh(o.geometry,m);
      p.frustumCulled=false; sc.add(p); const prev=renderer.getRenderTarget(); renderer.setRenderTarget(rt); try{ renderer.compile(sc,cam); }catch(e){} renderer.setRenderTarget(prev); sc.remove(p);
      await new Promise(r=>{ let d=0; const f=()=>{ if(!d){ d=1; setTimeout(r,20); } }; requestAnimationFrame(f); setTimeout(f,100); }); }
    rt.dispose(); return list.length; },
  // 그림 · 모양을 그래픽 메모리에 미리 올린다 (검은 화면 뒤에서) — 처음 보일 때 멈칫하지 않게
  //   4.45 : 숨긴 방 · 소품도 잠깐 켜서 함께 데운다 (예전엔 보이는 것만 → 함교 첫 입장 · 고개 돌릴 때 셰이더를 새로 만들어 0.2~0.4 초 멈칫). 빛은 그대로 (빛 개수가 바뀌면 셰이더가 달라진다)
  warm(){ const rt=warmRT(64,64), off=[], hid=[], lit=new Set(), dim=[]; scene.traverseVisible(o=>{ if(o.isLight) lit.add(o); });
    WORLD.traverse(o=>{ if(!o.visible&&!o.isLight){ o.visible=true; hid.push(o); } if(o.isMesh&&o.frustumCulled){ o.frustumCulled=false; off.push(o); } });
    WORLD.traverse(o=>{ if(o.isLight&&o.visible&&!lit.has(o)){ o.visible=false; dim.push(o); } });      /* 숨긴 방 안의 빛은 그대로 꺼 둔다 */
    const prev=renderer.getRenderTarget(); renderer.setRenderTarget(rt); try{ renderer.compile(scene,camera); renderer.render(scene,camera); }catch(e){ console.warn(e); }
    renderer.setRenderTarget(prev); off.forEach(o=>o.frustumCulled=true); hid.forEach(o=>o.visible=false); dim.forEach(o=>o.visible=true); rt.dispose(); },
};
/* 방마다 같은 선체 키트가 따로 들어 있다 → 같은 이름의 키트 재질은 하나만 쓴다 (그림을 그래픽 메모리에 한 번만 올린다) */
const MATS={}, SHARED_MAT=/^(wall_albedo|base_ram_albedo|base_door|podlaha_albedo|Text_hangar|M_)/;
function shareMats(root){ root.traverse(o=>{ if(!o.isMesh||Array.isArray(o.material)) return; const m=o.material, k=m.name+'|'+m.type; if(!SHARED_MAT.test(m.name)) return;
  if(MATS[k]&&MATS[k]!==m){ o.material=MATS[k]; ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap'].forEach(t=>{ if(m[t]&&m[t]!==MATS[k][t]) m[t].dispose(); }); } else MATS[k]=m; }); }
/* 빛 묶음 : 함선 안의 점광원은 수십 개 — 태블릿은 빛 하나하나를 모든 화면 점에서 계산한다.
   진짜 빛은 LIGHTPOOL.n 개만 두고, 맵 · 장면이 만든 빛(보이지 않게 바꾼다)의 색 · 세기 · 자리를 가까운 순으로 옮겨 담는다 (개수가 그대로라 셰이더를 다시 만들지 않는다) */
const LIGHTPOOL={on:false,n:LITE?4:10,      /* 5.7 : 디벗은 4 (손 빛 · 손전등까지 6) — 화면 점마다 빛 계산이 줄어든다 */
  pool:[],acc:0,vl:[],
  start(){ if(!this.pool.length) for(let i=0;i<this.n;i++){ const l=new THREE.PointLight(0xffffff,0,1,1.8); l.userData.pool=true; scene.add(l); this.pool.push(l); }
    this.camFill(); this.on=true; this.scan(); },
  camFill(){ if(!this.fill){ this.fill=new THREE.PointLight(0xfff1dc,0,1.3,2); this.fill.userData.pool=true; this.fill.position.set(0,-.1,-.45); camera.add(this.fill); } return this.fill; },      /* 손 빛 (GUN.fill) : 카메라에 늘 하나 */
  stop(){ this.on=false; this.pool.forEach(l=>l.intensity=0); this.vl=[]; },
  scan(){ WORLD.traverse(o=>{ if(o.isPointLight&&!o.userData.virt){ o.userData.virt=true; o.visible=false; this.vl.push(o); } }); this.vl=this.vl.filter(l=>{ for(let p=l;p;p=p.parent) if(p===WORLD) return true; return false; }); },
  // dark : 전력이 죽은 배 — 그때 있던 방 불빛(userData.dark)은 꺼 둔다 (총구 · 섬광처럼 나중에 생긴 빛은 그대로)
  tick(dt){ if(!this.on) return; this.acc+=dt; if(this.acc>.5){ this.acc=0; this.scan(); }
    const c=camera.position, w=new THREE.Vector3(), cand=[];
    for(const l of this.vl){ if(l.intensity<=0||(this.dark&&l.userData.dark)) continue; l.getWorldPosition(w); const d=w.distanceTo(c), reach=(l.distance||12)+2.5; if(d>reach) continue; cand.push([l.intensity*(1-d/reach)*(1+(l.distance||12)/8),l,w.clone()]); }
    cand.sort((a,b)=>b[0]-a[0]);      // 이 자리를 실제로 밝히는 정도가 큰 순 (큰 방의 큰 빛이 작은 문등에 밀리지 않게)
    this.pool.forEach((p,i)=>{ const e=cand[i]; if(!e){ p.intensity=lerp(p.intensity,0,.3); return; } const [,l,pos]=e; p.position.copy(pos); p.color.copy(l.color); p.distance=l.distance; p.decay=l.decay; p.intensity=l.intensity*(this.mod?this.mod(l):1); }); } };
/* 5.4 : 장면 도중에 새로 붙인 점광원(총구 · 점화 불빛 · 섬광 …)도 붙는 즉시 빛 묶음으로 — 다음 scan(0.5 초)까지 진짜 빛으로 남아 있으면
   빛 개수가 바뀌어 모든 재질의 셰이더를 다시 만든다(태블릿에서는 몇 초씩 화면이 멈춘다) */
{ const add=THREE.Object3D.prototype.add; THREE.Object3D.prototype.add=function(...a){ const r=add.apply(this,a); if(LIGHTPOOL.on) for(const o of a) if(o&&o.traverse) o.traverse(l=>{ if(!l.isPointLight||l.userData.pool) return; l.userData.virt=true; l.visible=false; if(!LIGHTPOOL.vl.includes(l)) LIGHTPOOL.vl.push(l); }); return r; }; }
/* 별은 창유리로만 : 창(wf_glass…) 모양으로 표시(스텐실)를 남기고, 하늘은 그 표시 안에만 그린다 → 벽 · 천장 틈으로는 우주가 보이지 않는다 */
const SKYMASK={meshes:[],on:false,
  set(on){ this.on=on; (SKY.mats?SKY.mats():[]).forEach(m=>{ m.stencilWrite=on; m.stencilRef=7; m.stencilFunc=on?THREE.EqualStencilFunc:THREE.AlwaysStencilFunc; m.stencilFail=m.stencilZFail=m.stencilZPass=THREE.KeepStencilOp; m.needsUpdate=true; });
    scene.background=new THREE.Color(on?0x07090c:0x020304); },
  build(){ this.meshes=[]; const mat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilRef:7,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,side:THREE.DoubleSide});
    WORLD.updateMatrixWorld(true); const found=[]; WORLD.traverse(o=>{ if(o.isMesh&&!o.userData.mask&&(/^wf_glass/.test(o.name)||(o.material&&o.material.name==='M_glass'))) found.push(o); });
    found.forEach(o=>{ const m=new THREE.Mesh(o.geometry,mat); m.userData.mask=true; o.matrixWorld.decompose(m.position,m.quaternion,m.scale); m.renderOrder=-10; m.frustumCulled=false; WORLD.add(m); this.meshes.push(m); });
    this.set(true); return found.length; } };
/* 불러오는 동안 : 검은 화면 아래에 가는 진행 줄 (0.6 초 넘게 걸릴 때만) */
const LOADING={el:null,t:0,show(label){ clearTimeout(this.t); this.t=setTimeout(()=>{ const e=$('#loading'); if(!e) return; e.querySelector('.lb').textContent=label||'선내 시스템 동기화'; e.classList.add('on'); },600); },
  set(k){ const e=$('#loading'); if(e) e.querySelector('i').style.width=Math.round(k*100)+'%'; },
  hide(){ clearTimeout(this.t); const e=$('#loading'); if(e) e.classList.remove('on'); } };
/* 배경 합치기 (루나랜드 mergeStatic) : 움직이지 않는 메시를 같은 재질끼리 하나로 — 그리기 횟수만 줄고 모양은 그대로. IT_ · 투명 · 뼈대 메시는 빼고 · ?nomerge 끄기 */
const NQ={Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535};
function qv(a,i,c){ let v=c===0?a.getX(i):c===1?a.getY(i):c===2?a.getZ(i):a.getW(i); if(a.normalized){ const k=NQ[(a.isInterleavedBufferAttribute?a.data.array:a.array).constructor.name]; if(k) v=Math.max(v/k,-1); } return v; }
// inside : 조사 대상(IT_) 물건 하나 안의 부품끼리만 합친다 (4.28 · 물건째 켜고 끄기 · 옮기기는 그대로 — 합친 것은 그 물건의 자식, 물건 기준 좌표)
//   부품 이름을 코드가 부르는 것(MERGE_KEEP) · 자식이 달린 것 · 그리는 순서를 정한 것(피 데칼)은 그대로 둔다
const MERGE_KEEP=/^(lid|grille|door|door_L|door_R|riser|tipI|muzzle2|pistol|gunframe|flashlight|rigR|wf_glass)$/;
function mergeStatic(root,parent=WORLD,{inside=false}={}){ const made=[]; if(/[?&]nomerge/.test(location.search)) return made; const groups=new Map(), v=new THREE.Vector3(), nv=new THREE.Vector3(), nm=new THREE.Matrix3();
  root.updateMatrixWorld(true); const inv=inside?new THREE.Matrix4().copy(parent.matrixWorld).invert():null, rel=new THREE.Matrix4();
  root.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.visible) return;
    if(inside){ if(o.children.length||o.renderOrder||MERGE_KEEP.test(o.name)) return; for(let p=o;p&&p!==root;p=p.parent) if(/^(IT_|ANIM_)/.test(p.name)||!p.visible) return; }
    else for(let p=o;p;p=p.parent) if(/^(IT_|ANIM_)/.test(p.name)) return;
    const g=o.geometry, m=o.material; if(!g.attributes.position||m.transparent||g.attributes.tangent||Object.keys(g.morphAttributes||{}).length) return;
    const key=m.uuid+'|'+Object.keys(g.attributes).sort().join(','); (groups.get(key)||groups.set(key,[]).get(key)).push(o); });
  groups.forEach(list=>{ if(list.length<2) return; const g0=list[0].geometry, names=Object.keys(g0.attributes); let vc=0, ic=0;
    list.forEach(o=>{ const g=o.geometry; vc+=g.attributes.position.count; ic+=g.index?g.index.count:g.attributes.position.count; });
    const out={}; names.forEach(n=>out[n]=new Float32Array(vc*g0.attributes[n].itemSize)); const idx=vc>65535?new Uint32Array(ic):new Uint16Array(ic); let vo=0, io=0;
    list.forEach(o=>{ const g=o.geometry, mw=inside?rel.multiplyMatrices(inv,o.matrixWorld):o.matrixWorld, flip=mw.determinant()<0, n=g.attributes.position.count; nm.getNormalMatrix(mw);
      names.forEach(nn=>{ const a=g.attributes[nn], sz=a.itemSize, d=out[nn];
        if(nn==='position') for(let i=0;i<n;i++){ v.set(qv(a,i,0),qv(a,i,1),qv(a,i,2)).applyMatrix4(mw); d[(vo+i)*3]=v.x; d[(vo+i)*3+1]=v.y; d[(vo+i)*3+2]=v.z; }
        else if(nn==='normal') for(let i=0;i<n;i++){ nv.set(qv(a,i,0),qv(a,i,1),qv(a,i,2)).applyMatrix3(nm).normalize(); d[(vo+i)*3]=nv.x; d[(vo+i)*3+1]=nv.y; d[(vo+i)*3+2]=nv.z; }
        else for(let i=0;i<n;i++) for(let c=0;c<sz;c++) d[(vo+i)*sz+c]=qv(a,i,c); });
      const tri=(a,b,c)=>{ idx[io++]=vo+a; idx[io++]=vo+(flip?c:b); idx[io++]=vo+(flip?b:c); };
      if(g.index){ const ia=g.index; for(let t=0;t+2<ia.count;t+=3) tri(ia.getX(t),ia.getX(t+1),ia.getX(t+2)); } else for(let t=0;t+2<n;t+=3) tri(t,t+1,t+2);
      vo+=n; o.parent.remove(o); });
    const geo=new THREE.BufferGeometry(); names.forEach(nn=>geo.setAttribute(nn,new THREE.BufferAttribute(out[nn],g0.attributes[nn].itemSize))); geo.setIndex(new THREE.BufferAttribute(idx,1)); geo.computeBoundingSphere();
    const m=new THREE.Mesh(geo,list[0].material); parent.add(m); made.push(m); }); return made; }
// 재질이 matName 인 메시에서 drop(삼각형 가운데 월드 좌표) 이 참인 삼각형을 지운다 (한 메시에 묶인 소품 일부만 빼기)
function cutTris(root,matName,drop){ root.updateMatrixWorld(true); const c=new THREE.Vector3(), v=new THREE.Vector3();
  root.traverse(o=>{ if(!o.isMesh||o.material.name!==matName||!o.geometry.index) return; const g=o.geometry, p=g.attributes.position, idx=g.index, keep=[];
    for(let t=0;t+2<idx.count;t+=3){ c.set(0,0,0); for(let k=0;k<3;k++){ const i=idx.getX(t+k); c.add(v.set(qv(p,i,0),qv(p,i,1),qv(p,i,2)).applyMatrix4(o.matrixWorld)); }
      if(!drop(c.divideScalar(3))) keep.push(idx.getX(t),idx.getX(t+1),idx.getX(t+2)); }
    g.setIndex(keep); }); }
// 압축(quantize)된 GLB 는 r128 레이캐스트가 빗나간다 → 조사 대상(IT_)만 좌표를 풀어 둔다 (루나랜드 dequant)
function dequant(o){ o.traverse(m=>{ const a=m.geometry&&m.geometry.attributes.position; if(!a||!a.normalized) return;
  const k=NQ[a.array.constructor.name]||1, f=new Float32Array(a.count*3); for(let i=0;i<a.count;i++){ f[i*3]=Math.max(a.getX(i)/k,-1); f[i*3+1]=Math.max(a.getY(i)/k,-1); f[i*3+2]=Math.max(a.getZ(i)/k,-1); }
  m.geometry.setAttribute('position',new THREE.BufferAttribute(f,3)); }); }
// 맵의 화면 자리(IT_ 얇은 상자) 앞에 평면을 세운다. toward = 화면이 바라볼 쪽의 점 → 평면 메시
function screenPlane(item,toward,mat){ const bb=new THREE.Box3().setFromObject(item), c=bb.getCenter(new THREE.Vector3()), s=bb.getSize(new THREE.Vector3());
  const alongX=s.x<s.z, m=new THREE.Mesh(new THREE.PlaneGeometry(alongX?s.z:s.x,s.y),mat), sg=alongX?Math.sign(toward.x-c.x):Math.sign(toward.z-c.z);
  m.position.copy(c); if(alongX){ m.position.x+=sg*(s.x/2+.005); m.rotation.y=sg*Math.PI/2; } else { m.position.z+=sg*(s.z/2+.005); m.rotation.y=sg>0?0:Math.PI; }
  item.visible=false; WORLD.add(m); return m; }

/* 눈에 보이는 문 : 문틀 · 미닫이 문짝 둘 · 위 표시판 · 빛 띠. 앞면이 rot 방향(0 = +z)을 본다 → door.open() 으로 열린다
   back : 뒷면 표시판 글 · tunnel : 뒤가 벽일 때 문틀 안에만 가짜 통로를 그린다 (진짜로 뚫린 문이면 false) · room : 그 방의 것으로 넣기
   닫혀 있는 동안만 막는다 (문짝은 충돌 칸에 넣지 않고 따로 상자로) */
function makeDoor(x,z,rot,label,{w=1.7,h=2.35,y=0,back='',tunnel=true,room=null}={}){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=rot;
  const metal=new THREE.MeshStandardMaterial({color:0x5f6870,metalness:.6,roughness:.45}), dark=new THREE.MeshStandardMaterial({color:0x2a3037,metalness:.6,roughness:.5});
  const glow=new THREE.MeshBasicMaterial({color:0x9fd8ff}), box=(sx,sy,sz,m,px,py,pz)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m); b.position.set(px,py,pz); g.add(b); return b; };
  const frames=[box(.16,h+.16,.32,dark,-w/2-.08,(h+.16)/2,0),box(.16,h+.16,.32,dark,w/2+.08,(h+.16)/2,0),box(w+.32,.16,.32,dark,0,h+.08,0)];
  box(.03,h,.03,glow,-w/2-.005,h/2,.17); box(.03,h,.03,glow,w/2+.005,h/2,.17);
  const leaves=[-1,1].map(s=>{ const l=new THREE.Group(); l.position.x=s*w/4; g.add(l);
    const p=new THREE.Mesh(new THREE.BoxGeometry(w/2-.01,h,.08),metal); p.position.y=h/2; l.add(p);
    const st=new THREE.Mesh(new THREE.BoxGeometry(.05,h*.72,.01),glow); st.position.set(-s*(w/4-.06),h/2,.045); l.add(st);
    const pl=new THREE.Mesh(new THREE.BoxGeometry(w/2-.2,.32,.01),dark); pl.position.set(0,h*.55,.045); l.add(pl); return l; });
  // 표시판 (글씨는 캔버스)
  const sign=(txt,bk)=>{ const cv=document.createElement('canvas'); cv.width=512; cv.height=96; const x3=cv.getContext('2d'); x3.fillStyle='#0b1218'; x3.fillRect(0,0,512,96);
    x3.fillStyle='#9fd8ff'; x3.font='600 44px "IBM Plex Sans KR","Malgun Gothic",sans-serif'; x3.textAlign='center'; x3.textBaseline='middle'; x3.fillText(txt,256,50);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)})); m.position.set(0,h+.16+w*48/512+.04,bk?-.05:.05); if(bk) m.rotation.y=Math.PI; g.add(m); };
  if(label) sign(label); if(back) sign(back,true);      // label '' : 맵에 표지판이 이미 있으면 뺀다
  const lamp=new THREE.PointLight(0x9fd8ff,.45,2.6,2); lamp.position.set(0,h+.3,.6); g.add(lamp);
  // 문 너머 통로 : 문은 벽 앞에 세운 것이라 뒤는 벽이다. 문틀 안쪽만 스텐실로 뚫고(깊이를 맨 뒤로 되돌림) 그 자리에만 통로를 그린다
  if(tunnel){ const ref=makeDoor.n=(makeDoor.n||0)%250+1;
  // ① 보이는 문틀 안쪽에 표시(스텐실)만 남기고 ② 그 자리의 깊이를 맨 뒤로 되돌린다 (z = w : 정점에서) → ③ 통로는 표시된 곳에만 그린다
  const holeG=new THREE.PlaneGeometry(w,h);
  const hole=new THREE.Mesh(holeG,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:ref,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}));
  const far=new THREE.Mesh(holeG,new THREE.ShaderMaterial({colorWrite:false,depthFunc:THREE.AlwaysDepth,stencilWrite:true,stencilRef:ref,stencilFunc:THREE.EqualStencilFunc,
    vertexShader:'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w*.99999; }',fragmentShader:'void main(){ gl_FragColor=vec4(0.0); }'}));
  hole.position.set(0,h/2,.07); far.position.copy(hole.position); hole.renderOrder=10; far.renderOrder=10.5; g.add(hole,far);       // 문짝 바로 앞 (벽 기둥보다 앞) — 문짝은 통로 뒤에 다시 그린다
  leaves.forEach(l=>l.traverse(m=>{ if(m.isMesh) m.renderOrder=12; }));
  const paint=(f)=>{ const cv=document.createElement('canvas'); cv.width=256; cv.height=256; const x=cv.getContext('2d'); f(x); const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; return t; };
  const wallT=paint(x=>{ x.fillStyle='#3b4650'; x.fillRect(0,0,256,256); x.strokeStyle='#1d242b'; x.lineWidth=4; for(let i=0;i<=256;i+=43){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,256); x.stroke(); }
      x.fillStyle='#55626d'; x.fillRect(0,150,256,26); x.fillStyle='#7fd4ff'; x.fillRect(0,92,256,5); }),
    ceilT=paint(x=>{ x.fillStyle='#2a333b'; x.fillRect(0,0,256,256); x.fillStyle='#f2fbff'; for(let i=8;i<256;i+=48) x.fillRect(104,i,48,26); }),
    floorT=paint(x=>{ x.fillStyle='#2a3238'; x.fillRect(0,0,256,256); x.strokeStyle='#3b454d'; x.lineWidth=3; for(let i=0;i<=256;i+=16){ x.beginPath(); x.moveTo(0,i); x.lineTo(256,i); x.stroke(); }
      x.fillStyle='#7fd4ff'; x.fillRect(0,0,6,256); x.fillRect(250,0,6,256); }),
    endT=paint(x=>{ const gr=x.createRadialGradient(128,140,10,128,140,170); gr.addColorStop(0,'#cfe8f5'); gr.addColorStop(.5,'#4a5d6b'); gr.addColorStop(1,'#222b32'); x.fillStyle=gr; x.fillRect(0,0,256,256); });
  const tm=t=>new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,stencilWrite:true,stencilRef:ref,stencilFunc:THREE.EqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilZPass:THREE.KeepStencilOp});
  const L=7, tun=new THREE.Mesh(new THREE.BoxGeometry(w+.5,h+.4,L),[tm(wallT),tm(wallT),tm(ceilT),tm(floorT),tm(endT),tm(endT)]);
  tun.position.set(0,(h+.4)/2-.02,-.08-L/2); tun.renderOrder=11; g.add(tun); }
  if(room) room.add(g); else WORLD.add(g); LEVEL.solids.push(...frames);
  const ax=Math.abs(Math.cos(rot))>.5; addBox(x-(ax?w/2:.1),z-(ax?.1:w/2),x+(ax?w/2:.1),z+(ax?.1:w/2),()=>!g.isOpen);
  g.isOpen=false;
  g.open=()=>new Promise(res=>{ if(g.isOpen) return res(); SFX.play('door',{at:{x,z}}); let k=0; const fn=dt=>{ k=Math.min(1,k+dt/.8); const e=k*k*(3-2*k);
    leaves.forEach((l,i)=>l.position.x=(i?1:-1)*(w/4+e*(w/2+.1))); if(k>.6) g.isOpen=true; if(k>=1){ const i=TICK.indexOf(fn); if(i>=0) TICK.splice(i,1); res(); } }; TICK.push(fn); });
  // 닫기 (추격 장면 : 문을 닫아 막는다)
  g.close=()=>new Promise(res=>{ if(!g.isOpen) return res(); AUDIO.noise(.6,.25,0,700); AUDIO.tone(110,.4,'sawtooth',.05); let k=0; const fn=dt=>{ k=Math.min(1,k+dt/.5); const e=1-k*k*(3-2*k);
    leaves.forEach((l,i)=>l.position.x=(i?1:-1)*(w/4+e*(w/2+.1))); if(k>.4) g.isOpen=false; if(k>=1){ const i=TICK.indexOf(fn); if(i>=0) TICK.splice(i,1); res(); } }; TICK.push(fn); });
  // 열고 걸어 들어간다 : 문 앞에 서서 통로 쪽을 보고 → 문이 열리면 안으로 걸으며 어두워진다 (다음 구역은 go 로)
  g.enter=async()=>{ P.free=false; const fx=Math.sin(rot), fz=Math.cos(rot);
    await camTo({x:x+fx*1.3,z:z+fz*1.3,yaw:yawTo(x,z),pitch:0},.6); await g.open();
    await Promise.all([camTo({x:x-fx*1.6,z:z-fz*1.6},1.3),sleep(450).then(()=>fade(true,850))]); };
  return g; }

/* ---------------- 메인 루프 ---------------- */
let last=performance.now();
function frame(now){ requestAnimationFrame(frame); const dt=Math.min(.1,(now-last)/1000); last=now; S.t+=dt;
  tickCam(dt); if(SOLID.want&&S.phase==='play') SOLID.build();      // 일꾼에게 맡기고 바로 돌아온다
  if(P.free&&!S.busy&&!camAnim&&S.phase==='play'){ let fx=0,fz=0; if(keys.KeyW||keys.ArrowUp) fz+=1; if(keys.KeyS||keys.ArrowDown) fz-=1; if(keys.KeyA||keys.ArrowLeft) fx-=1; if(keys.KeyD||keys.ArrowRight) fx+=1;
    if(stick.id!==null){ fx+=stick.dx; fz-=stick.dy; } const m=Math.hypot(fx,fz); if(m>1){ fx/=m; fz/=m; }
    const sp=P.speed*(keys.ShiftLeft||keys.ShiftRight||S.run?1.7:1), s=Math.sin(P.yaw), c=Math.cos(P.yaw);
    const vx=(-s*fz+c*fx)*sp, vz=(-c*fz-s*fx)*sp; P.vx=lerp(P.vx,vx,1-Math.pow(.001,dt)); P.vz=lerp(P.vz,vz,1-Math.pow(.001,dt)); move(P.vx*dt,P.vz*dt);
    const sp2=Math.hypot(P.vx,P.vz), air=P.y>P.gy+.03; P.bob=(P.bob||0)+(air?0:sp2*dt*6.5); P.bobA=lerp(P.bobA||0,sp2>.3&&!air?.022:0,.1); }
  // 위아래 : 걷는 동안은 중력 · 점프 · 턱 오르기, 연출 중에는 바닥 높이만 따라간다
  // 가구에 낀 자리에 서면 한 턱씩(의자 발판 → 앉는 면 → 탁자) 타고 올라 천장까지 솟던 것 : 몸이 막힌 칸 속에 있으면 올라서지 않는다 (4.14)
  if(P.free&&S.phase==='play'&&!camAnim){ let g=ground(P.x,P.z,P.y); if(g>P.y+.02&&(SOLID.hit(P.x,P.z,P.y+STEP+.05,P.y+1.2,P.r*.5)||SOLID.hit(P.x,P.z,P.y+1.2,g+BODY,P.r*.5))) g=P.y;      // 머리 위가 막히면 올라서지 않는다 (의자 위에서 천장에 머리가 박히던 것 — 4.19)
    P.gy=g;
    if(P.jump&&!S.busy&&P.y<=g+.03){ P.vy=JUMP; AUDIO.tone(180,.12,'sine',.04,0,-60); } P.jump=false;
    if(P.vy>0||P.y>g+.03){ P.vy-=GRAV*dt; let ny=P.y+P.vy*dt;
      if(P.vy>0&&(SOLID.hit(P.x,P.z,ny+BODY,ny+BODY+.05,P.r*.7)||SOLID.hit(P.x,P.z,P.y+1.3,ny+BODY,P.r*.4))){ P.vy=0; ny=P.y; }       // 머리가 천장에
      if(ny<=g){ if(P.vy<-5) AUDIO.noise(.12,.08,0,500); ny=g; P.vy=0; } P.y=ny; }
    else { P.vy=0; P.y=lerp(P.y,g,1-Math.pow(.0005,dt)); } }               // 턱 · 계단은 부드럽게 올라선다
  else { P.jump=false; P.vy=0; if(!camAnim&&!P.pinY) P.y=lerp(P.y,floorAt(P.x,P.z),1-Math.pow(.0005,dt)); }      // pinY : 연출이 높이를 쥐고 있을 때 (탁자 위에서 내려다보기 — 탁자 윗면을 바닥으로 잡아 시야가 솟던 것)
  camera.position.set(P.x,P.y+P.eye+Math.sin(P.bob||0)*(P.bobA||0),P.z); camera.rotation.order='YXZ'; camera.rotation.set(P.pitch,P.yaw,0);
  if(window.camHook) camHook();      // 움직이는 배 안을 걸을 때 (scenes/r1.js) : P 는 배 안의 좌표 → 배의 자세를 곱한다 (조사 판정보다 먼저)
  if(P.free&&!S.busy&&S.phase==='play'){ const it=pick(0,0); if(it!==hot){ hot=it; $('#label').textContent=it?it.name:''; $('#label').classList.toggle('on',!!it); $('#reticle').classList.toggle('hot',!!it); $('#act').classList.toggle('on',!!it); } }
  else if(hot){ hot=null; $('#label').classList.remove('on'); $('#reticle').classList.remove('hot'); $('#act').classList.remove('on'); }
  TICK.forEach(f=>{ try{ f(dt); }catch(e){ if(!TICKERR.has(f)){ TICKERR.add(f); console.error('TICK',e); } } }); LIGHTPOOL.tick(dt);      /* 5.7 : 하나가 오류를 내도 뒤의 일(미션 기다리기)은 계속 돈다 */ if(typeof PEOPLE!=='undefined') PEOPLE.tick(dt); if(typeof ALIEN!=='undefined') ALIEN.tick(dt); if(typeof SKY!=='undefined') SKY.tick(dt); if(typeof SCREEN!=='undefined') SCREEN.tick(dt);
  DYNRES.tick(dt); if(!document.body.classList.contains('simon')) renderer.render(scene,camera); }      // 5.7 : 시뮬레이터 화면(전체를 덮는다)이 떠 있으면 함선은 그리지 않는다 — 전엔 두 화면을 함께 그렸다
/* 5.7 디벗 렉 : 태블릿에서 3 초 평균 한 장이 40 ms(25 fps)보다 길면 3D 해상도를 한 단계 낮춘다 (1 → .85 → .7) · 글자 · 단추는 HTML 이라 그대로 선명 · 확인용 ?lite */
const DYNRES={k:1,acc:0,n:0,tick(dt){ if(!LITE||S.phase!=='play'||document.hidden||document.body.classList.contains('simon')||renderer.domElement.classList.contains('cctvc')){ this.acc=this.n=0; return; }
  this.acc+=dt; this.n++; if(this.acc<3) return; const avg=this.acc/this.n; this.acc=this.n=0;
  if(avg>.04&&this.k>.7){ this.k=Math.max(.7,Math.round((this.k-.15)*100)/100); renderer.setPixelRatio(this.k); console.info('DYNRES',this.k,Math.round(avg*1000)+'ms'); } } };

/* 장면 등록 : SCENES.<key> = {title, async enter(){…}} — main.js 가 순서대로 부른다. 제작용 바로 가기 : 주소 ?s=<key> */
const SCENES={};
async function go(key){ S.phase='cut'; P.free=false; P.look=false; await fade(true); P.eye=1.66; camera.fov=70; camera.updateProjectionMatrix(); goal(''); window.dragHook=window.pinchHook=null; SHIPMAP.at(null); await SCENES[key].enter(); }

/* 선내도 : 왼쪽 위 — 배를 위에서 본 실제 배치 (세계 좌표 그대로 줄여 그린다) · 지금 구역에 불 · 내 자리 점 (우주선 안에서만) */
const SHIPMAP={key:null, K:2.3, OX:7, OZ:9.5,
  ROOMS:[['bridge','함교',-6.3,-8.85,6.3,8.7],['deck','식당',7.7,-8.85,20.3,8.7],['cryo','동면 C',22.7,-8.85,31.3,8.7],['lab','연구실',32,.5,46.2,8.7],['airlock','에어록',49.1,5.6,51.8,8.7],
    ['hall','',-3.5,8.9,55.4,12.2],['lobby','라운지',10,12.45,31,27],['engine','기관실',55.5,-1.3,71.1,22]],
  at(key){ const el=$('#shipmap'); if(!key){ el.classList.remove('on'); this.key=null; return; } if(key===this.key&&el.firstChild) return; this.key=key;
    const k=this.K, X=x=>((x+this.OX)*k).toFixed(1), Z=z=>((z+this.OZ)*k).toFixed(1);
    const r=this.ROOMS.map(([id,n,x1,z1,x2,z2])=>{ const on=id===key, hall=id==='hall';
      return `<rect x="${X(x1)}" y="${Z(z1)}" width="${((x2-x1)*k).toFixed(1)}" height="${((z2-z1)*k).toFixed(1)}" fill="${on?'rgba(255,90,54,.2)':hall?'rgba(233,231,226,.08)':'rgba(233,231,226,.035)'}" stroke="${on?'#ff5a36':'rgba(233,231,226,.32)'}" stroke-width="${on?1.2:.8}"/>`
        +(n?`<text x="${X((x1+x2)/2)}" y="${Z((z1+z2)/2)}" dy="3" fill="${on?'#ff5a36':'rgba(233,231,226,.6)'}" font-size="8.5" text-anchor="middle" font-family="IBM Plex Sans KR,sans-serif">${n}</text>`:''); }).join('');
    el.innerHTML=`<svg viewBox="0 0 186 88" role="img" aria-label="선내도"><text x="0" y="6" fill="rgba(233,231,226,.4)" font-size="6.5" font-family="IBM Plex Mono,monospace" letter-spacing="1.4">HUY-1 · DECK PLAN</text>`
      +`<text x="186" y="6" text-anchor="end" fill="rgba(233,231,226,.32)" font-size="6" font-family="IBM Plex Mono,monospace">▲ 뱃머리 창</text>`+r+`<circle id="smdot" r="2.2" fill="#9fd8ff"/></svg>`;
    el.classList.add('on'); },
  dot(x,z){ const d=document.getElementById('smdot'); if(d){ d.setAttribute('cx',((x+this.OX)*this.K).toFixed(1)); d.setAttribute('cy',((z+this.OZ)*this.K).toFixed(1)); } } };
