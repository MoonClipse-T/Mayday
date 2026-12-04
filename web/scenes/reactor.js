/* ============================================================
   2부 기관실 (4.43 사용자) — 1호 원자로를 다시 켠다
   ⓪ 4.44 사용자 : 기관실 문은 처음부터 잠겨 있다 — 출입 인증 암호(LIGHT) · 문 위에 인증 창 · 복도 양쪽 벽에 포스터 둘 (engDoor)
   ① 기관실 안쪽(북쪽) 벽 : 비상 점화 보관함 — 손으로 연다
   ② 보관함 안 : 비상 노심 큐브 → 왼손에 든다 (오른손은 권총)
   ③ 원자로 받침 둘레의 장치 셋 (냉각수 주입구 · 제어봉 구동부 · 노심 점화 소켓) 가운데 큐브가 들어갈 곳을 찾는다
   ④ 점화 소켓 : 덮개를 밀어 올린다(위로 끌기) → 큐브를 맞춘다(끌어 옮기기 · ↺↻ 로 ▲ 를 위로) → 밀어 넣는다(누르고 있기) → 잠금 바퀴(둥글게 끌기) → 점화(초록 칸에서 놓기)
   쓰기 : RX.setup() (배를 불러올 때) · await RX.getCube() · await RX.ignite() · RX.hold() (죽고 다시 — 큐브를 다시 손에)
   ============================================================ */
'use strict';
const RX={C:{x:63.3,z:10.35}, PASS:'LIGHT',
  V:(x,y,z)=>new THREE.Vector3(x,y,z),
  cv(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; },
  tex(c){ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; },
  font:(w,s)=>`${w} ${s}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`,
  glow(c,w,h){ return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:this.tex(c),toneMapped:false,transparent:true})); },
  // 맵 벽면까지 (LV_ 메시만)
  ray(x,y,z,dx,dz,far=6){ const rc=this._rc||(this._rc=new THREE.Raycaster()); if(!this._ms){ this._ms=[]; WORLD.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||o.material===PICK) return; for(let q=o;q;q=q.parent) if(/^LV_/.test(q.name)){ this._ms.push(o); break; } }); }
    rc.set(this.V(x,y,z),this.V(dx,0,dz).normalize()); rc.far=far; const h=rc.intersectObjects(this._ms,false)[0]; return h?h.point:null; },
  mats(){ return this._m||(this._m={steel:new THREE.MeshStandardMaterial({color:0x2c3238,metalness:.75,roughness:.42}),dark:new THREE.MeshStandardMaterial({color:0x101317,metalness:.4,roughness:.7}),
    lite:new THREE.MeshStandardMaterial({color:0x8a929b,metalness:.9,roughness:.25}),black:new THREE.MeshBasicMaterial({color:0x000000}),
    cyan:new THREE.MeshBasicMaterial({color:0x5ff0ff,toneMapped:false}),amber:new THREE.MeshBasicMaterial({color:0xffb23a,toneMapped:false}),red:new THREE.MeshBasicMaterial({color:0xff3326,toneMapped:false}),green:new THREE.MeshBasicMaterial({color:0x58ff9a,toneMapped:false})}); },
  box(w,h,d,m,x,y,z,p){ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); if(p) p.add(o); return o; },
  // 노랑 · 검정 빗금
  hazard(g,x,y,w,h){ g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.fillStyle='#e0b020'; g.fillRect(x,y,w,h); g.fillStyle='#14161a'; for(let i=-h;i<w;i+=36){ g.beginPath(); g.moveTo(x+i,y+h); g.lineTo(x+i+18,y+h); g.lineTo(x+i+18+h,y); g.lineTo(x+i+h,y); g.closePath(); g.fill(); } g.restore(); },

  /* ---------- 비상 노심 큐브 : 금속 틀 · 유리 · 빛나는 노심 · 앞면 ▲ ---------- */
  cubeMesh(){ const g=new THREE.Group(), S=.16, h=S/2, M=this.mats(), frame=new THREE.MeshStandardMaterial({color:0x272b31,metalness:.92,roughness:.26});
    const ex=new THREE.BoxGeometry(S+.012,.014,.014), ey=new THREE.BoxGeometry(.014,S+.012,.014), ez=new THREE.BoxGeometry(.014,.014,S+.012);
    for(const a of [-h,h]) for(const b of [-h,h]){ this.box(0,0,0,frame,0,a,b,g).geometry=ex; this.box(0,0,0,frame,a,0,b,g).geometry=ey; this.box(0,0,0,frame,a,b,0,g).geometry=ez; }
    const cg=new THREE.BoxGeometry(.03,.03,.03); for(const a of [-h,h]) for(const b of [-h,h]) for(const c of [-h,h]){ const o=new THREE.Mesh(cg,M.lite); o.position.set(a,b,c); g.add(o); }
    // 모서리 안쪽 빛줄 (틀 안에 숨은 가는 빛)
    const lg=new THREE.BoxGeometry(S-.04,.004,.004); for(const a of [-h+.012,h-.012]) for(const b of [-h+.012,h-.012]){ const o=new THREE.Mesh(lg,M.cyan); o.position.set(0,a,b); g.add(o); }
    const glass=new THREE.Mesh(new THREE.BoxGeometry(S-.006,S-.006,S-.006),new THREE.MeshStandardMaterial({color:0x0c3a4c,transparent:true,opacity:.42,roughness:.04,metalness:.6,depthWrite:false})); g.add(glass);
    // 노심 : 겹친 다면체 두 겹 + 흰 심 + 빛무리
    const core=new THREE.Group(), c1=new THREE.Mesh(new THREE.IcosahedronGeometry(.05,0),new THREE.MeshBasicMaterial({color:0x3fe4ff,toneMapped:false})), c2=new THREE.Mesh(new THREE.IcosahedronGeometry(.066,0),new THREE.MeshBasicMaterial({color:0x9ff8ff,wireframe:true,toneMapped:false,transparent:true,opacity:.7})), c3=new THREE.Mesh(new THREE.IcosahedronGeometry(.024,1),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}));
    core.add(c1,c2,c3); g.add(core); glass.renderOrder=1; [c1,c2,c3].forEach(o=>{ o.material.transparent=true; o.renderOrder=2; });      // 노심은 유리 뒤가 아니라 유리 위에 그린다 (어두운 유리에 묻히지 않게)
    const hc=this.cv(64,64), hx=hc.getContext('2d'), rg=hx.createRadialGradient(32,32,0,32,32,32); rg.addColorStop(0,'rgba(140,245,255,.9)'); rg.addColorStop(.35,'rgba(60,200,255,.35)'); rg.addColorStop(1,'rgba(0,120,255,0)'); hx.fillStyle=rg; hx.fillRect(0,0,64,64);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(hc),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})); halo.scale.setScalar(.26); g.add(halo);
    // 앞면(+z) : 주황 ▲ (이 쪽이 위로 가야 들어간다) · 뒷면 : 이름판
    const fc=this.cv(128,128), fx=fc.getContext('2d'); fx.strokeStyle='#ffb23a'; fx.lineWidth=9; fx.lineJoin='round'; fx.beginPath(); fx.moveTo(64,22); fx.lineTo(100,84); fx.lineTo(28,84); fx.closePath(); fx.stroke(); fx.fillStyle='#ffb23a'; fx.font=this.font(800,18); fx.textAlign='center'; fx.fillText('UP',64,112);
    const fm=this.glow(fc,.1,.1); fm.position.z=h+.002; g.add(fm);
    const bc=this.cv(256,128), bx=bc.getContext('2d'); bx.fillStyle='#7ff6ff'; bx.textAlign='center'; bx.font=this.font(800,30); bx.fillText('HUY-1',128,50); bx.font=this.font(600,20); bx.fillText('EMERGENCY CORE',128,84); bx.fillText('Δ-07',128,110);
    const bm=this.glow(bc,.12,.06); bm.position.z=-h-.002; bm.rotation.y=Math.PI; g.add(bm);
    g.userData={core,c1,c2,halo}; return g; },
  spin(c,dt,k=1){ const u=c.userData; u.c1.rotation.x+=dt*.9*k; u.c1.rotation.y+=dt*1.3*k; u.c2.rotation.y-=dt*.6*k; u.c2.rotation.z+=dt*.4*k; const p=1+Math.sin(S.t*3.2)*.08*k; u.halo.scale.setScalar(.26*p*(.8+.4*Math.min(1,k))); },

  /* ---------- 배를 불러올 때 ---------- */
  async setup(){ const f=S.flags; this._ms=null; this.ports=[]; this.lights=[];
    await this.cabinet(); this.engDoor(); if(f.engOpen&&SHIP.doors.engine&&!SHIP.doors.engine.isOpen) SHIP.doors.engine.open(); this.buildPorts();
    // 기관실 비상등 : 붉고 어둡게 (원자로가 켜지면 꺼진다)
    if(!f.power) for(const [x,z] of [[56.4,.4],[70.4,.4],[56.4,20.8],[70.4,20.8],[63.3,-.6]]){ const l=new THREE.PointLight(0xff2a14,1.3,9,1.8); l.position.set(x,2.8,z); WORLD.add(l); this.lights.push(l); }
    // 큐브 빛 (손에 들면 따라다닌다)
    this.cl=new THREE.PointLight(0x58e8ff,0,3.2,1.6); WORLD.add(this.cl);
    if(!this._tk){ this._tk=dt=>this.tick(dt); TICK.push(this._tk); }
    if(f.cube&&!f.ignited) this.hold(); },
  tick(dt){ const f=S.flags; if(this.cube){ this.spin(this.cube,dt,this.boost||1); if(this.cube.parent){ this.cube.getWorldPosition(this.cl.position); this.cl.intensity=(f.ignited?0:.9)*(this.boost||1); } }
    (this.ports||[]).forEach(p=>{ if(p.led) p.led.visible=p.ok&&f.ignited?true:(Math.sin(S.t*5)>0); }); },
  // 지금 근처에 애벌레가 살아 있나 (보관함 · 소켓을 만지는 동안 등 뒤를 맡기지 않는다)
  threat(r=13){ if(LARVA.grab||LARVA.pend>0) return true; return LARVA.list.some(l=>l.state!=='dead'&&l.state!=='video'&&l.wrap.parent===WORLD&&Math.hypot(l.wrap.position.x-P.x,l.wrap.position.z-P.z)<r); },

  /* ---------- ① 보관함 ---------- */
  async cabinet(){ const f=S.flags, M=this.mats(), x=this.C.x, hit=this.ray(x,1.2,19.5,0,1), wz=hit?hit.z-.01:21.5, g=new THREE.Group(); g.position.set(x,0,wz); g.rotation.y=Math.PI; WORLD.add(g); this.cab=g;      // g 의 +z = 방 쪽
    const lin=new THREE.MeshStandardMaterial({color:0x1a1e23,metalness:.5,roughness:.6});
    this.box(1.1,1.5,.03,M.steel,0,.75,.015,g); this.box(.03,1.5,.44,M.steel,-.535,.75,.22,g); this.box(.03,1.5,.44,M.steel,.535,.75,.22,g); this.box(1.1,.03,.44,M.steel,0,1.485,.22,g); this.box(1.1,.06,.44,M.steel,0,.03,.22,g);
    this.box(1.04,1.4,.01,lin,0,.75,.035,g); this.box(1.04,.03,.4,lin,0,.6,.22,g);      // 안벽 · 선반
    // 큐브 받침 : 빛나는 테두리
    this.box(.24,.05,.24,M.dark,0,.64,.22,g); const rim=this.box(.25,.008,.25,M.cyan,0,.668,.22,g); rim.scale.set(1,1,1);
    const cube=this.cubeMesh(); cube.position.set(0,.755,.22); g.add(cube); this.cube=cube; this.cubeHome={p:cube.position.clone(),parent:g};
    this.inL=new THREE.PointLight(0x6ff4ff,f.cabOpen?1.1:.25,2.6,1.6); this.inL.position.set(0,1.0,.3); g.add(this.inL);
    // 문 : 오른쪽(방에서 보면) 경첩 → 방 쪽으로 열린다
    const dc=this.cv(512,700), d=dc.getContext('2d'); d.fillStyle='#262b31'; d.fillRect(0,0,512,700); d.strokeStyle='#3d444c'; d.lineWidth=10; d.strokeRect(10,10,492,680);
    this.hazard(d,30,40,452,46); d.fillStyle='#e9eef2'; d.textAlign='center'; d.font=this.font(800,44); d.fillText('비상 점화 보관함',256,150); d.font=this.font(600,22); d.fillStyle='#9aa6b1'; d.fillText('EMERGENCY IGNITION CORE STORAGE',256,186);
    d.fillStyle='#0b0e11'; d.fillRect(130,236,252,150); d.strokeStyle='#5ff0ff'; d.lineWidth=3; d.strokeRect(130,236,252,150); d.fillStyle='#5ff0ff'; d.font=this.font(700,22); d.fillText('비상 노심 큐브 × 1',256,300); d.font=this.font(500,18); d.fillStyle='#7fa9b5'; d.fillText('원자로 노심 점화 소켓 전용',256,334); d.fillText('▲ 표시를 위로',256,362);
    d.fillStyle='#ffcf6a'; d.font=this.font(700,22); d.fillText('수동 개방 — 손잡이를 당긴다',256,450); d.fillStyle='#9aa6b1'; d.font=this.font(500,18); d.fillText('기관실 출입 인증을 거친 사람만',256,482); this.hazard(d,30,620,452,40);
    const pv=new THREE.Group(); pv.position.set(.55,0,.445); g.add(pv); const door=this.box(1.1,1.46,.035,M.steel,-.55,.75,0,pv); const face=new THREE.Mesh(new THREE.PlaneGeometry(1.08,1.44),new THREE.MeshStandardMaterial({map:this.tex(dc),roughness:.55,metalness:.4,emissive:new THREE.Color(.06,.07,.08),emissiveMap:this.tex(dc)})); face.position.set(-.55,.75,.019); pv.add(face);
    // 자판 화면 (문 위 오른쪽)
    const kc=this.cv(256,200), k=kc.getContext('2d'); k.fillStyle='#04070a'; k.fillRect(0,0,256,200); k.strokeStyle='#ff4a3a'; k.lineWidth=6; k.strokeRect(4,4,248,192); k.fillStyle='#ff6a5a'; k.textAlign='center'; k.font=this.font(800,26); k.fillText('CLOSED',128,80); k.font=this.font(600,20); k.fillText('수동 개방',128,122);
    const km=this.glow(kc,.26,.2); km.position.set(-.55,.38,.021); pv.add(km); this.km={m:km,c:kc}; this.door=pv; if(f.cabOpen) pv.rotation.y=1.8;
    const lz=(lx,y)=>{ const h=this.ray(x-lx,y,19.5,0,1); return h?wz-h.z+.012:.012; };
    // 등 : 보관함 위 노란 작업등
    const lamp=this.box(.5,.05,.12,new THREE.MeshBasicMaterial({color:0xffe2b0,toneMapped:false}),0,2.62,lz(0,2.62)+.06,g); const ll=new THREE.PointLight(0xffd8a8,2.2,7,1.5); ll.position.set(.6,2.5,.8); g.add(ll);
    // 고르기
    const W=v=>g.localToWorld(v), pk=(v,w,h,d)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),PICK); m.position.copy(W(v)); m.rotation.y=g.rotation.y; WORLD.add(m); return m; };
    interact(pk(this.V(0,.8,.55),1,1.3,.3),'연다 · 비상 점화 보관함',()=>this.cabOpen(),{range:2.4,enabled:()=>!f.cabOpen});
    this.cubePick=pk(this.V(0,.76,.3),.35,.3,.35); this.cubeIt=interact(this.cubePick,'꺼낸다 · 비상 노심 큐브',()=>this.take(),{range:2.4,enabled:()=>f.cabOpen&&!f.cube});
    // 5번째 : 보관함 왼쪽 위 벽 환기구 (큐브를 꺼내면 거기서 떨어진다)
    const vx=x+2.6, vh=this.ray(vx,2.2,19.5,0,1), vz=vh?vh.z-.01:wz, vc=this.cv(128,96), vg=vc.getContext('2d'); vg.fillStyle='#07080a'; vg.fillRect(0,0,128,96); vg.fillStyle='#3a4048'; for(let i=0;i<7;i++) vg.fillRect(8,10+i*12,112,5); vg.strokeStyle='#4a5058'; vg.lineWidth=6; vg.strokeRect(3,3,122,90);
    const vm=new THREE.Mesh(new THREE.PlaneGeometry(.5,.38),new THREE.MeshStandardMaterial({map:this.tex(vc),roughness:.6,metalness:.6})); vm.position.set(vx,2.25,vz); vm.rotation.y=Math.PI; WORLD.add(vm); this.vent={x:vx,z:vz-.45,y:2.25,m:vm}; },

  async cabOpen(){ const f=S.flags; if(this._cb||f.cabOpen) return; if(this.threat()) return toast('…뭔가 기어 온다 — 등 뒤부터 처리한다',2600); this._cb=true; f.cabOpen=true; await this.open(); this._cb=false; },

  /* ---------- ⓪ 기관실 문 : 출입 인증 (4.44 사용자 — 퀴즈는 기관실 문 자체를 여는 열쇠) ----------
     복도 동쪽 끝 : 문 위 인증 창 · 복도 양쪽 벽 포스터(M51 · 솜브레로) · 문 왼쪽 키패드 → 문(또는 키패드)을 누르면 암호 창 */
  engDoor(){ const f=S.flags, M=this.mats(), V=this.V, W0=54.8, ZC=10.35;
    const wall=(x,y,z,dx,dz,d)=>{ const h=this.ray(x,y,z,dx,dz); return h?(dx?h.x:h.z):d; };
    // 문 위 인증 창 (위가 둥근 복도 천장 — 작게)
    const wx=wall(53.5,2.3,ZC,1,0,54.82)-.012; this.box(.04,.4,.84,M.steel,wx+.005,2.3,ZC+.05,WORLD); const wm=this.glow(ATROX.winCV(),.78,.33); wm.position.set(wx-.02,2.3,ZC+.05); wm.rotation.y=-Math.PI/2; WORLD.add(wm);
    // 포스터 : 벽이 둥글어 판을 받침 상자에 붙인다 (북 · 남)
    const PX=53.95, poster=async(k,dz)=>{ const z0=wall(PX,1.7,10.5,0,dz,dz<0?8.985:12.095), zf=z0-dz*.17; this.box(.6,.88,.16,M.dark,PX,1.72,(z0+zf)/2,WORLD);
      const m=new THREE.Mesh(new THREE.PlaneGeometry(.55,.82),new THREE.MeshStandardMaterial({map:this.tex(await ATROX.posterCV(k)),roughness:.8})); m.position.set(PX,1.72,zf-dz*.004); m.rotation.y=dz<0?0:Math.PI; WORLD.add(m); return zf; };
    // 키패드 : 문 왼쪽(북쪽) 벽
    const kc=this.cv(256,320), kx=kc.getContext('2d'), kd=on=>{ kx.fillStyle='#04070a'; kx.fillRect(0,0,256,320); kx.strokeStyle=on?'#58d68d':'#ff4a3a'; kx.lineWidth=6; kx.strokeRect(4,4,248,312); kx.fillStyle=on?'#58d68d':'#ff6a5a'; kx.textAlign='center'; kx.font=this.font(800,28); kx.fillText(on?'UNLOCKED':'LOCKED',128,60); kx.font=this.font(600,20); kx.fillText('기관실 출입 인증',128,96);
      if(!on) for(let i=0;i<5;i++){ kx.strokeStyle='#ff6a5a'; kx.lineWidth=3; kx.strokeRect(24+i*43,130,36,46); } kx.fillStyle='#9aa6b1'; kx.font=this.font(500,17); kx.fillText(on?'인증 완료':'영문 다섯 글자',128,on?140:220); if(this.kpm) this.kpm.material.map.needsUpdate=true; };
    kd(!!f.engOpen); const kpx=wall(53.5,1.35,9.3,1,0,54.9)-.012; this.box(.03,.31,.25,M.steel,kpx+.006,1.35,9.3,WORLD); const km=this.kpm=this.glow(kc,.22,.275); km.position.set(kpx-.01,1.35,9.3); km.rotation.y=-Math.PI/2; WORLD.add(km); this.kpd=kd;
    const pk=(x,y,z,w,h,d)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),PICK); m.position.set(x,y,z); WORLD.add(m); return m; };
    CLUES.reg('posterA','포스터 · M51','기관실 문 앞 북쪽 벽',()=>ATROX.posterCV('a')); CLUES.reg('posterB','포스터 · 솜브레로','기관실 문 앞 남쪽 벽',()=>ATROX.posterCV('b')); CLUES.reg('win','출입 인증 창','기관실 문 위 화면',()=>ATROX.winCV());
    Promise.all([poster('a',-1),poster('b',1)]).then(([za,zb])=>{
      interact(pk(PX,1.72,za+.18,.7,1,.35),'본다 · 포스터',async()=>ATROX.view('포스터',await ATROX.posterCV('a'),'기관실 문 앞 북쪽 벽','posterA'),{range:2.8});
      interact(pk(PX,1.72,zb-.18,.7,1,.35),'본다 · 포스터',async()=>ATROX.view('포스터',await ATROX.posterCV('b'),'기관실 문 앞 남쪽 벽','posterB'),{range:2.8}); });
    interact(pk(wx-.2,2.3,ZC+.05,.35,.5,1),'본다 · 출입 인증 창',()=>ATROX.view('출입 인증 창',ATROX.winCV(),'기관실 문 위 화면','win'),{range:3.4});
    interact(pk(kpx-.15,1.35,9.3,.3,.45,.4),'출입 인증 · 기관실 키패드',()=>this.code(),{range:2.6,enabled:()=>!f.engOpen});
    // 문(복도 쪽)을 눌러도 암호 창
    SHIP.lock.engine=()=>f.engOpen?null:'기관실 · 출입 인증 필요';
    const it=INTER.find(i=>i.name==='문 · 기관실'); if(it){ const fn=it.fn; it.fn=()=>f.engOpen?fn():this.code(); } },

  async code(){ const f=S.flags; if(this._cd||f.engOpen) return; if(this.threat()) return toast('…뭔가 기어 온다 — 등 뒤부터 처리한다',2600); this._cd=true; S.phase='cut'; P.free=false;
    await CLUES.add('win',true); CLUES.show(['posterA','posterB']);
    const ok=await codePad({hd:'기관실 · 출입 인증 암호',html:'<img src="'+ATROX.winCV().toDataURL()+'" class="atv win"><p class="note">영문 다섯 글자</p>',answer:this.PASS});
    this._cd=false; if(ok){ f.engOpen=true; this.kpd(true); AUDIO.tone(520,.1,'square',.05); AUDIO.tone(780,.14,'square',.05,.12); ATROX.shut(); await SHIP.doors.engine.open(); }
    S.phase='play'; P.free=true; },
  async open(){ const k=this.km.c.getContext('2d'); k.fillStyle='#04070a'; k.fillRect(0,0,256,200); k.strokeStyle='#58d68d'; k.lineWidth=6; k.strokeRect(4,4,248,192); k.fillStyle='#58d68d'; k.textAlign='center'; k.font=this.font(800,30); k.fillText('OPEN',128,110); this.km.m.material.map.needsUpdate=true;
    SFX.play('cloth',{vol:.3}); await sleep(200); SFX.play('locker_open',{at:this.cab.position,vol:1}); AUDIO.noise(.8,.14,0,1400);
    await over(1.1,e=>{ this.door.rotation.y=1.8*e; this.inL.intensity=.25+.85*e; }); SFX.play('cube_lock',{at:this.cab.position,vol:.4});
    S.phase='cut'; P.free=false; await lookAt(this.C.x,.8,this.cab.position.z-.2,.7); await TALK.say([I('…열렸다. 저거다 — 비상 노심 큐브.')]); S.phase='play'; P.free=true; },

  /* ---------- ② 왼손에 든다 ---------- */
  async take(){ const f=S.flags; if(f.cube||this._tb) return; this._tb=true; S.phase='cut'; P.free=false; goal(''); const c=this.cube, cp=c.getWorldPosition(this.V(0,0,0)), back={x:P.x,z:P.z,yaw:P.yaw};
    await camTo({x:cp.x,z:cp.z-.85,yaw:0+Math.PI,pitch:-.45,eye:1.45},.8);      // 북쪽을 본다 (yaw π)
    const h=HANDS.make('L','open'), a=cp.clone().add(this.V(0,-.11,-.2)), b=cp.clone().add(this.V(0,-.085,0)), e=cp.clone().add(this.V(0,.05,-.45)); await HANDS.enter(h,WORLD,a,this.palmUp(a)[0],.55); await HANDS.to(h,b,...this.palmUp(b,.35));
    HANDS.pose(h,'hold',.2); SFX.play('cloth',{vol:.4}); await sleep(250); h.g.attach(c); AUDIO.tone(440,.3,'sine',.05,0,300); this.boost=1.6;
    await HANDS.to(h,e,...this.palmUp(e,.5)); f.cube=true; this.hand=h; this.hold(); this.boost=1;
    this._tb=false; await camTo({x:back.x,z:back.z,yaw:back.yaw,eye:1.66,pitch:-.05},.6);      /* 한 걸음 물러선다 (보관함에 코를 박은 채 끝나던 것) */ await TALK.say([I('…따뜻하다. 안에서 빛이 돈다.'),VGC('그것을 노심 점화 소켓에 넣어야 합니다. 원자로 받침 둘레 어딘가입니다.')]);
    S.phase='play'; P.free=true; },
  // 왼손 손바닥을 위로 (왼손 손바닥 = −Y) : [엄지 쪽 X, dur, 팔뚝 Z]
  palmUp(p,dur){ const Z=HANDS.shoulder('L').sub(p).normalize(); return [this.V(0,-1,0).cross(Z),dur,Z]; },
  // 들고 다닌다 : 화면 왼쪽 아래 (카메라에 붙인 왼손 · 손바닥 위)
  hold(){ const f=S.flags; let h=this.hand; if(!h||!h.g.parent){ h=this.hand=HANDS.make('L','hold'); } HANDS.pose(h,'hold',.1); camera.add(h.g);
    const p=this.V(-.25,-.3,-.68), Z=this.V(-.2,-.5,-.1).sub(p).normalize(), Y=this.V(0,-1,0), X=Y.clone().cross(Z); h.g.position.copy(p); h.g.quaternion.copy(HANDS.quat(X,Z));
    if(this.cube.parent!==h.g){ h.g.add(this.cube); } this.cube.position.set(0,-.125,0); this.cube.quaternion.set(0,0,0,1); this.cube.rotateY(.5); this.cube.rotateX(-.25); },
  drop(){ if(this.hand){ HANDS.remove(this.hand); this.hand=null; } },

  /* ---------- ③ 원자로 받침 둘레의 장치 셋 ---------- */
  PORTS:[{k:'ign',a:-Math.PI/2,ok:true,t:'노심 점화 소켓',e:'CORE IGNITION',col:'#5ff0ff'},{k:'cool',a:Math.PI/2,t:'냉각수 주입구',e:'COOLANT INLET',col:'#8fb8ff'},{k:'rod',a:Math.PI,dz:2.6,t:'제어봉 구동부',e:'CONTROL ROD DRIVE',col:'#ffb23a'}],
  buildPorts(){ const f=S.flags, M=this.mats(), C=this.C;
    for(const P0 of this.PORTS){ const dir=this.V(Math.cos(P0.a),0,Math.sin(P0.a)), cx=C.x, cz=C.z+(P0.dz||0); let r=9; while(r>3&&!SOLID.hit(cx+dir.x*r,cz+dir.z*r,.1,1.6,.15)) r-=.05;
      const g=new THREE.Group(); g.position.set(cx+dir.x*(r+.06),0,cz+dir.z*(r+.06)); g.rotation.y=Math.atan2(dir.x,dir.z); WORLD.add(g);      // g 의 +z = 바깥(내가 선 쪽)
      this.box(.8,1.25,.42,M.steel,0,.625,-.13,g); this.box(.7,.56,.05,M.dark,0,1.05,.1,g);
      // 원자로로 들어가는 굵은 관
      const L=Math.max(.5,r-2.4), pipe=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,L,14),M.steel); pipe.rotation.x=Math.PI/2; pipe.position.set(0,.42,-.3-L/2); g.add(pipe);
      for(let i=0;i<3;i++){ const ring=new THREE.Mesh(new THREE.TorusGeometry(.085,.01,6,18),P0.ok?M.cyan:M.lite); ring.position.set(0,.42,-.5-i*L/3.2); g.add(ring); }
      // 이름판
      const lc=this.cv(512,120), lx=lc.getContext('2d'); lx.fillStyle='rgba(4,7,10,.92)'; lx.fillRect(0,0,512,120); lx.strokeStyle=P0.col; lx.lineWidth=5; lx.strokeRect(3,3,506,114); lx.fillStyle=P0.col; lx.textAlign='center'; lx.font=this.font(800,40); lx.fillText(P0.t,256,56); lx.font=this.font(600,22); lx.globalAlpha=.75; lx.fillText(P0.e,256,94);
      const lm=this.glow(lc,.62,.145); lm.position.set(0,1.44,.13); g.add(lm);
      const p={...P0,g,dir,r};
      if(P0.ok){ // 네모 소켓 · 위에 ▲ · 미끄럼 덮개 · 잠금 바퀴 · 깜빡이는 불
        this.box(.2,.2,.12,M.black,0,1.05,.07,g); for(const [w,h,x,y] of [[.24,.02,0,.11],[.24,.02,0,-.11],[.02,.24,.11,0],[.02,.24,-.11,0]]) this.box(w,h,.03,M.lite,x,1.05+y,.13,g);
        for(const [x,y] of [[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]]) this.box(.012,.012,.01,M.cyan,x,1.05+y,.146,g);
        const tc=this.cv(64,64), tx=tc.getContext('2d'); tx.fillStyle='#ffb23a'; tx.beginPath(); tx.moveTo(32,8); tx.lineTo(58,54); tx.lineTo(6,54); tx.closePath(); tx.fill(); const tm=this.glow(tc,.05,.05); tm.position.set(0,1.205,.128); g.add(tm);
        for(const x of [-.155,.155]) this.box(.02,.62,.03,M.lite,x,1.2,.15,g);
        const hc=this.cv(256,256), hx=hc.getContext('2d'); hx.fillStyle='#2a2f35'; hx.fillRect(0,0,256,256); this.hazard(hx,0,0,256,40); this.hazard(hx,0,216,256,40); hx.fillStyle='#e9eef2'; hx.textAlign='center'; hx.font=this.font(800,30); hx.fillText('IGNITION',128,118); hx.font=this.font(700,26); hx.fillText('▲ 위로 밀기',128,160);
        const cov=new THREE.Mesh(new THREE.BoxGeometry(.28,.28,.02),[M.steel,M.steel,M.steel,M.steel,new THREE.MeshStandardMaterial({map:this.tex(hc),roughness:.6,metalness:.4,emissive:new THREE.Color(.05,.05,.05),emissiveMap:this.tex(hc)}),M.steel]); cov.position.set(0,f.ignited?1.33:1.05,.155); g.add(cov); p.cover=cov;
        const wh=new THREE.Group(); wh.position.set(.27,1.05,.16); g.add(wh); const tor=new THREE.Mesh(new THREE.TorusGeometry(.065,.012,8,22),M.lite); wh.add(tor); for(let i=0;i<3;i++){ const s=this.box(.012,.065,.012,M.lite,0,0,0,wh); s.rotation.z=i*2.094; s.position.set(Math.sin(i*2.094)*.032,Math.cos(i*2.094)*.032,0); } this.box(.03,.03,.03,M.red,0,0,0,wh); p.wheel=wh;
        p.led=this.box(.035,.035,.02,M.red,-.29,1.44,.14,g);
        if(f.ignited){ const c=this.cube; g.add(c); c.position.set(0,1.05,.02); c.quaternion.set(0,0,0,1); p.led.material=M.green; } }
      else { const cap=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.05,24),M.lite); cap.rotation.x=Math.PI/2; cap.position.set(0,1.05,.14); g.add(cap); for(let i=0;i<6;i++){ const b=this.box(.02,.02,.02,M.dark,Math.cos(i*1.047)*.085,1.05+Math.sin(i*1.047)*.085,.17,g); }
        this.box(.035,.035,.02,P0.k==='cool'?M.cyan:M.amber,-.29,1.44,.14,g); }
      const pick=new THREE.Mesh(new THREE.BoxGeometry(.8,.9,.4),PICK); pick.position.copy(g.localToWorld(this.V(0,1.1,.25))); pick.rotation.y=g.rotation.y; WORLD.add(pick);
      interact(pick,'살펴본다 · '+P0.t,()=>this.port(p),{range:2.4,enabled:()=>!f.ignited});
      this.ports.push(p); } },
  // 장치를 눌렀다
  async port(p){ const f=S.flags; if(this._pb) return;
    if(!p.ok){ return toast(p.t+' — 둥근 관 마개가 볼트로 잠겨 있다'+(f.cube?'. 네모난 큐브가 들어갈 자리가 아니다':''),3000); }
    if(!f.cube) return toast('노심 점화 소켓 — 덮개 너머가 비어 있다. 큐브가 있어야 한다',2800);
    if(this.threat()) return toast('…뭔가 기어 온다 — 등 뒤부터 처리한다',2600);
    this._pb=true; try{ await this.insert(p); } finally{ this._pb=false; } },
  wait(){ return new Promise(r=>this._go=r); },
  ignite(){ return S.flags.ignited?Promise.resolve():this.wait(); },
  getCube(){ const f=S.flags; return f.cube?Promise.resolve():until(()=>f.cube&&S.phase==='play'); },

  /* ---------- ④ 점화 소켓 : 덮개 → 맞추기 → 밀어 넣기 → 잠금 바퀴 → 점화 ---------- */
  async insert(p){ const f=S.flags, G=p.g, V=this.V, W=v=>G.localToWorld(v.clone()), D=v=>v.clone().transformDirection(G.matrixWorld), dh=window.dragHook, lon=LARVA.on; G.updateMatrixWorld(true);
    S.phase='cut'; P.free=false; goal(''); LARVA.on=false; const gv=GUN.held&&GUN.held.visible; if(GUN.held) GUN.held.visible=false;
    const cp=W(V(0,0,.95)); await camTo({x:cp.x,z:cp.z,yaw:Math.atan2(p.dir.x,p.dir.z),pitch:-.3,eye:1.5},.8); P.look=false;
    const end=()=>{ window.dragHook=dh; LARVA.on=lon; if(GUN.held) GUN.held.visible=gv!==false; goal(''); };
    try{
    // (1) 덮개 : 무겁다 — 놓으면 도로 미끄러져 내린다
    const cov=p.cover, y0=1.05, R=HANDS.make('R','open'), under=()=>W(V(0,cov.position.y-.16,.2)); await HANDS.enter(R,WORLD,under(),D(V(1,0,0)),.5);
    goal(byDevice('덮개를 밀어 올린다 — 위로 끌기 또는 W','덮개를 밀어 올린다 — 손가락으로 위로 끈다')); S.phase='play'; let k=0, push=0, clk=0;
    window.dragHook=(dx,dy)=>{ if(!TALK.on) push+=-dy*(IS_TOUCH?.0055:.004); };
    await until(dt=>{ if(keys.KeyW||keys.ArrowUp) push+=dt*.9; const was=k; k=clamp(k+push,0,1); push=0; if(k<.97) k=Math.max(0,k-dt*.28); cov.position.y=y0+k*.28; HANDS.put(R,under(),D(V(1,0,0)));
      clk+=Math.abs(k-was); if(clk>.08){ clk=0; AUDIO.noise(.08,.05,0,900); } return k>=.97; });
    cov.position.y=y0+.28; S.phase='cut'; goal(''); AUDIO.tone(140,.12,'square',.05); SFX.play('locker_close',{vol:.5}); await HANDS.exit(R,.4);
    // (2) 맞추기 : 큐브를 소켓 앞으로 — 끌어 옮기고 · ↺↻ 로 ▲ 를 위로
    const c=this.cube, L=this.hand; const ghost=this.ghost||(this.ghost=(()=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.165,.165,.165),new THREE.MeshBasicMaterial({color:0x6dffb0,transparent:true,opacity:.18,depthWrite:false,toneMapped:false,wireframe:false})); return m; })()); ghost.position.set(0,1.05,.235); G.add(ghost);
    const base=V(0,1.05,.235), off=V(.13+Math.random()*.05,-.12,0), want=off.clone(); let rot=(1+(Math.random()*3|0)), ra=rot*Math.PI/2;      // 돌려 놓은 채 시작
    if(L){ WORLD.attach(L.g); } G.attach(c); const c0=c.position.clone(), q0=c.quaternion.clone(), q1=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),ra);
    const palm=()=>{ if(!L) return; const cw=c.getWorldPosition(V(0,0,0)), hp=cw.clone().add(V(0,-.085,0)), Z=HANDS.shoulder('L').sub(hp).normalize(), X=V(0,-1,0).cross(Z); HANDS.put(L,hp,X,Z); };
    await over(.6,e=>{ c.position.lerpVectors(c0,base.clone().add(off),e); c.quaternion.copy(q0).slerp(q1,e); palm(); });
    const ui=document.createElement('div'); ui.id='wheelui'; ui.innerHTML='<button data-d="1" aria-label="시계 반대 방향">↺</button><button data-d="-1" aria-label="시계 방향">↻</button>'; document.body.appendChild(ui);
    let tw=0; const turn=d=>{ if(tw>0) return; rot=(rot+d+4)%4; tw=.22; AUDIO.tone(900,.04,'square',.04); }; ui.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); turn(+b.dataset.d); }));
    const kd=e=>{ if(e.code==='KeyQ') turn(1); if(e.code==='KeyE') turn(-1); }; addEventListener('keydown',kd);
    goal(byDevice('큐브를 소켓에 맞춘다 — 끌어 옮기기 · Q/E 로 돌려 ▲ 를 위로','큐브를 소켓에 맞춘다 — 끌어 옮기고 · ↺↻ 로 ▲ 를 위로')); S.phase='play';
    window.dragHook=(dx,dy)=>{ if(TALK.on) return; const kk=IS_TOUCH?.0011:.0008; want.x+=dx*kk; want.y-=dy*kk; };
    let ok=0; await until(dt=>{ const K=keys; want.x+=((K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0))*.2*dt; want.y+=((K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0))*.2*dt; want.x=clamp(want.x,-.3,.3); want.y=clamp(want.y,-.25,.25);
      const sw=V(Math.sin(S.t*1.4)*.004,Math.sin(S.t*1.9+1)*.004,0); off.lerp(want,Math.min(1,dt*7)); c.position.copy(base).add(off).add(sw);
      if(tw>0) tw-=dt; const tgt=rot*Math.PI/2; let dA=tgt-ra; dA=Math.atan2(Math.sin(dA),Math.cos(dA)); ra+=dA*Math.min(1,dt*14); c.quaternion.setFromAxisAngle(V(0,0,1),ra); palm();
      const near=Math.hypot(off.x,off.y)<.022, up=rot===0&&Math.abs(dA)<.05; ghost.material.color.setHex(near&&up?0x6dffb0:near?0xffd27a:0x6dffb0); ghost.material.opacity=near&&up?.42:.12+.08*Math.sin(S.t*6);
      ok=near&&up?ok+dt:0; return ok>.4; });
    ui.remove(); removeEventListener('keydown',kd); window.dragHook=()=>{}; S.phase='cut'; goal(''); G.remove(ghost); AUDIO.tone(660,.08,'sine',.05);
    { const s=c.position.clone(); await over(.25,e=>{ c.position.lerpVectors(s,base,e); c.quaternion.set(0,0,0,1); palm(); }); }
    // (3) 밀어 넣기 : 누르고 있으면 조금씩 — 놓으면 조금 밀려 나온다
    const T=document.createElement('div'); T.id='torq'; T.innerHTML='<p class="k">밀어 넣기</p><div class="t"><u style="display:none"></u><i></i></div><p class="m"></p><button>누르고 있기</button>'; document.body.appendChild(T); const bar=T.querySelector('i'), msg=T.querySelector('.m'), btn=T.querySelector('button'); let press=false;
    const pd=e=>{ e.preventDefault(); press=true; btn.classList.add('on'); }, pu=()=>{ press=false; btn.classList.remove('on'); }; btn.addEventListener('pointerdown',pd); ['pointerup','pointercancel'].forEach(n=>addEventListener(n,pu));
    const shove=()=>{ if(!L) return; const cw=c.getWorldPosition(V(0,0,0)), hp=cw.add(D(V(0,-.02,.17))), Z=HANDS.shoulder('L').sub(hp).normalize(), Y=D(V(0,0,1)), X=Y.clone().cross(Z); HANDS.put(L,hp,X,Z); };
    if(L){ HANDS.pose(L,'open',.2); await over(.3,()=>shove()); }
    goal(byDevice('큐브를 밀어 넣는다 — [누르고 있기] 또는 스페이스','큐브를 밀어 넣는다 — [누르고 있기]')); T.classList.add('on'); S.phase='play'; let dp=0, nt=0;
    await until(dt=>{ const on=press||keys.Space; if(on){ dp=Math.min(1,dp+dt*(.42-.22*dp)); nt-=dt; if(nt<=0){ nt=.09; AUDIO.noise(.07,.05,0,600); } } else if(dp<1) dp=Math.max(0,dp-dt*.12);
      c.position.set((Math.random()-.5)*.002*(on?1:0),1.05,.235-.2*dp); shove(); bar.style.width=dp*100+'%'; return dp>=1; });
    T.classList.remove('on'); SFX.play('cube_lock',{at:W(V(0,1.05,0)),vol:1}); FX.shake(.25,.03); AUDIO.tone(220,.3,'sine',.06,0,180); this.boost=2; S.phase='cut'; goal('');
    if(L){ await HANDS.exit(L,.45); this.hand=null; }
    // (4) 잠금 바퀴 : 시계 방향으로 한 바퀴 반
    const wh=p.wheel, Rh=HANDS.make('R','open'), rim=a=>W(V(.27+Math.cos(a)*.065,1.05+Math.sin(a)*.065,.19)); let phi=Math.PI*.5; await HANDS.enter(Rh,WORLD,rim(phi).add(D(V(0,0,.1))),D(V(0,0,1)),.5); HANDS.pose(Rh,'grip',.15); await HANDS.to(Rh,rim(phi),D(V(Math.cos(phi+1.57),Math.sin(phi+1.57),0)),.25);
    const wu=document.createElement('div'); wu.id='wheelui'; wu.innerHTML='<button data-d="-1" aria-label="시계 반대 방향">↺</button><button data-d="1" aria-label="시계 방향">↻</button>'; document.body.appendChild(wu); let hold=0; wu.querySelectorAll('button').forEach(b=>{ b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); hold=+b.dataset.d; }); ['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>hold=0)); });
    const el=$('#c'), ctr=()=>{ const n=W(V(.27,1.05,.16)).project(camera); return [(n.x+1)/2*innerWidth,(1-n.y)/2*innerHeight]; }, ang=e=>{ const [x,y]=ctr(); return Math.atan2(e.clientY-y,e.clientX-x); };
    let last=null, pend=0; const dn=e=>{ if(!TALK.on) last=ang(e); }, mv=e=>{ if(last===null) return; const a=ang(e), d=Math.atan2(Math.sin(a-last),Math.cos(a-last)); last=a; pend=clamp(pend+d,-.9,.9); }, up=()=>last=null;
    el.addEventListener('pointerdown',dn); addEventListener('pointermove',mv); addEventListener('pointerup',up); addEventListener('pointercancel',up);
    goal(byDevice('잠금 바퀴를 시계 방향(↻)으로 돌린다 — 둥글게 끌기 또는 D','잠금 바퀴를 시계 방향(↻)으로 — 둥글게 끌어 돌린다')); S.phase='play'; const TT=Math.PI*3; let t=0, warn=0, ck=0;
    await until(dt=>{ const key=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0)||hold; if(key) pend=clamp(pend+key*3*dt,-.3,.3); const sp=2.4*dt, st=clamp(pend,-sp,sp); pend-=st; pend*=1-Math.min(1,dt*1.5);
      let nt=t+st; warn-=dt; if(nt<-.15){ nt=-.15; if(warn<=0){ warn=1.4; AUDIO.noise(.2,.15,0,200); toast('반대쪽이다 — 시계 방향(↻)으로',1400); } } nt=Math.min(nt,TT); const dA=nt-t; t=nt;
      wh.rotation.z-=dA; phi-=dA; HANDS.put(Rh,rim(phi),D(V(Math.cos(phi+1.57),Math.sin(phi+1.57),0))); ck+=Math.abs(dA); if(ck>.45){ ck=0; AUDIO.tone(120,.05,'square',.04); } return t>=TT; });
    el.removeEventListener('pointerdown',dn); removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); wu.remove(); window.dragHook=()=>{};
    S.phase='cut'; goal(''); AUDIO.noise(.3,.25,0,1500); AUDIO.tone(90,.4,'square',.06); FX.shake(.2,.03); p.led.material=this.mats().amber; await HANDS.exit(Rh,.4);
    await TALK.say([VGC('큐브 고정 확인. 점화 회로 연결.'),VGC('점화 막대가 초록 칸에 들었을 때 놓으십시오. 너무 세면 노심이 튕겨 냅니다.')]);
    // (5) 점화 : 누르고 있다가 초록 칸에서 놓는다 — 원자로가 그만큼 밝아진다
    const glow=this.cl2||(this.cl2=new THREE.PointLight(0x58e8ff,0,14,1.4)); glow.position.set(this.C.x,2.4,this.C.z); if(!glow.parent) WORLD.add(glow);
    T.querySelector('.k').textContent='노심 점화'; T.querySelector('u').style.display=''; btn.textContent='누르고 있기 · 점화'; msg.textContent=''; T.classList.add('on');
    goal(byDevice('점화 — 누르고 있다가 초록 칸에서 놓는다 (또는 스페이스)','점화 — [누르고 있기], 초록 칸에서 놓는다')); S.phase='play'; let e=0, was=false, done=false; nt=0; press=false;
    await until(dt=>{ const on=press||keys.Space; if(on){ e+=dt*(.3+.3*e); nt-=dt; if(nt<=0){ nt=.06; AUDIO.tone(60+160*e,.07,'sawtooth',.04); } FX.shake(.002+.004*e,.1); this.boost=2+e*2; msg.textContent='';
        if(e>=1){ e=.2; AUDIO.noise(.5,.35,0,600); FX.flash('#9ff8ff',300); FX.shake(.4,.05); msg.textContent='과부하 — 노심이 튕겨 냈다. 다시'; press=false; keys.Space=false; was=false; return false; } }
      else if(was){ if(e>=.72&&e<=.9) done=true; else { msg.textContent=e<.72?'출력이 모자란다':'너무 셌다 — 식혔다가 다시'; e=e>.9?.4:e; } } else e=Math.max(0,e-dt*.15);
      was=on; glow.intensity=e*3.2; bar.style.width=e*100+'%'; T.classList.toggle('in',e>=.72&&e<=.9); return done; });
    T.classList.remove('on'); setTimeout(()=>T.remove(),400); ['pointerup','pointercancel'].forEach(n=>removeEventListener(n,pu)); S.phase='cut'; goal('');
    // 점화!
    f.ignited=true; p.led.material=this.mats().green; SFX.play('reactor_up',{vol:1}); AUDIO.tone(55,4,'sawtooth',.08,0,40); FX.flash('#bff8ff',600); FX.shake(1.2,.03);
    await over(2.2,e=>{ glow.intensity=3.2+e*4; this.boost=4-e*2; }); this.lights.forEach(l=>l.intensity=0); GAME.lightsOn(); await over(1.2,e=>glow.intensity=7.2-e*5.2);
    } finally { end(); }
    this._go&&this._go(); },
};
