/* ============================================================
   2부 끝 — 결말 A (4.36 · 2026-12-03 사용자 : "A 엔딩대로 애벌레 사냥 이후부터")
   ① 정전 뒤 (A3.power) : 복도의 뜯긴 배전반(발톱 자국 · 떨어진 천장 격자) → 원자로 점화 회로가 끊겼다
      → 예비 차단기 모듈 셋을 의무실 · 연구실 · 라운지의 비상 함에서 가져온다 (그동안 성체가 찾아온다 — STALK)
      → VEGA 가 18 Hz 로 성체의 방향 · 거리를 알려 준다 (TRACK · 화면 위 가운데) → 배전반에 끼우면 18 Hz 가 기관실에서 멈춘다 → GAME.engine
   ② 기관실 → 함교 (part2.js escape) : 가는 길 복도 가운데에서 한 번, 덕트로 앞질러 와 머리 위로 떨어진다 → 숨어서 보낸다 (A3.ambush)
   ③ 사흘 뒤 (A3.voyage) : 웜홀 입구까지 여섯 시간 · 그것은 아직 배 안 → 성체가 쓰던 MAYDAY 를 미끼로
      에어록 단말에서 연결 해치(R-1)를 열고 R-1 외부 스피커로 MAYDAY → 우주복 걸이 뒤에 숨는다 → 그것이 R-1 로 들어간다 → 해치를 닫아 가둔다
      → 함교 함장석으로 (R-1 해치가 버티지 못한다)
   ④ 웜홀 속 (A3.wormhole) : 1호 밖에서 본다 — 터널 속 1호와 뱃머리의 R-1 → [분리] → 그것이 R-1 꽁무니에 매달린 채 멀어져 터널 벽으로 사라진다
   ⑤ 귀환 (A3.home) : 웜홀을 빠져나오면 목성 (1부와 같은 구도) → 휴스턴 무전(다니엘 · 마야) → ARGO 의 마지막 말을 닫는다 → 동면 → 끝
   과학 문제를 끼울 자리 : A3.slot('항로') — 지금은 그냥 지나간다 (사용자가 문제를 주면)
   바로 가기 atrox.html?s=power · lure · wormhole · home
   ============================================================ */
'use strict';
const RAD=(who,t)=>({who,ch:'무전 · 휴스턴',kind:'radio',t});

/* ---- 18 Hz 추적 (VEGA) : 화면 위 가운데 — 성체가 있는 쪽 화살표 · 거리 ---- */
const TRACK={on:false,b:null,fake:null,
  start(b){ if(b) this.b=b; this.on=true; const e=this.el=FXEL('track'); if(!e.innerHTML) e.innerHTML='<p class="k">VEGA · 18 Hz</p><i class="lv"><s></s><s></s><s></s></i><b class="d"></b>'; e.classList.add('on');
    if(!this.fn) this.fn=dt=>this.tick(dt); if(!TICK.includes(this.fn)) TICK.push(this.fn); },
  stop(){ this.on=false; this.fake=null; if(this.el) this.el.classList.remove('on'); const i=TICK.indexOf(this.fn); if(i>=0) TICK.splice(i,1); },
  // 4.38 사용자 : 어디서 나와 어디로 오는지(방향 · 덕트 · 거리)는 알려 주지 않는다 — 가까이 오고 있는지만 (세 칸 : 조용함 · 가까이 오고 있다 · 아주 가깝다)
  set(txt,lv){ const e=this.el; e.querySelector('.d').textContent=txt; e.className='on l'+lv; },
  tick(){ if(!this.on||!this.el) return; const F=this.fake;
    if(F) return this.set(F.t,F.lv||0);
    const b=this.b||STALK.b; if(!b) return this.set('조용함',0);
    const st=STALK.on?STALK.state:'', w=b.wrap.position, hid=b.duct||!b.wrap.visible, d=hid?99:Math.hypot(w.x-P.x,w.z-P.z);
    if(st==='drop'||st==='attack'||st==='found'||d<8) return this.set('아주 가깝다',2);
    if(st==='warn'||st==='prowl'||d<18) return this.set('가까이 오고 있다',1);
    return this.set('조용함',0); } };

const A3={
  slots:{}, async slot(n){ const f=this.slots[n]; if(f) await f(); },
  PANEL:{x:41,z:11.93}, VENT:40,
  BOXES:[['med','식당 옆 의무실',14.5,-4.2],['lab','연구실',42.5,3.2],['lounge','라운지',25,18.5]],
  HATCH:{x:50.3,z:5.88},
  cv(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; },
  tex(c){ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; },
  font:(w,s)=>w+' '+s+'px "IBM Plex Sans KR","Noto Sans KR",sans-serif',
  mono:(w,s)=>w+' '+s+'px "IBM Plex Mono",monospace',
  // 발톱 자국 세 줄 (투명 그림)
  claws(n=3,w=8){ const c=this.cv(256,256), g=c.getContext('2d'); g.lineCap='round'; for(let i=0;i<n;i++){ const x=50+i*58; g.strokeStyle='rgba(8,6,6,.92)'; g.lineWidth=w+6; g.beginPath(); g.moveTo(x,14); g.bezierCurveTo(x+30,90,x-12,170,x+22,244); g.stroke(); g.strokeStyle='rgba(190,196,200,.55)'; g.lineWidth=2; g.beginPath(); g.moveTo(x+4,18); g.bezierCurveTo(x+33,92,x-8,170,x+25,240); g.stroke(); } return c; },

  /* ---------- ① 배전반 ---------- */
  panel(){ if(this.pn&&this.pn.g.parent) return this.pn; const f=S.flags, P0=this.PANEL, g=new THREE.Group(); g.position.set(P0.x,0,P0.z); g.rotation.y=Math.PI; WORLD.add(g);      // 남쪽 벽 · 복도(−z) 쪽을 본다 (g 의 +z = 복도 쪽)
    const metal=new THREE.MeshStandardMaterial({color:0x3a4047,metalness:.6,roughness:.5}), dark=new THREE.MeshStandardMaterial({color:0x14171a,metalness:.4,roughness:.7});
    const box=new THREE.Mesh(new THREE.BoxGeometry(.92,1.22,.16),metal); box.position.set(0,1.32,.08); g.add(box);
    // 안 : 끊긴 전선 · 빈 칸 셋 (A · B · C) — 손전등에 읽히게 살짝 빛난다
    const c=this.cv(368,488), x=c.getContext('2d'); x.fillStyle='#0b0d10'; x.fillRect(0,0,368,488); x.strokeStyle='#2c333a'; x.lineWidth=10; x.strokeRect(5,5,358,478);
    x.fillStyle='#ffb347'; x.font=this.mono(600,22); x.textAlign='left'; x.fillText('PDU-7 · 원자로 점화',22,42); x.fillStyle='#6b7680'; x.font=this.font(500,16); x.fillText('기관실 계통 · 비상',22,68);
    for(let i=0;i<3;i++){ const y=100+i*110; x.fillStyle='#050607'; x.fillRect(40,y,288,80); x.strokeStyle='#3d464f'; x.lineWidth=4; x.strokeRect(40,y,288,80); x.fillStyle='#8a949c'; x.font=this.mono(600,20); x.fillText('CB-'+'ABC'[i],52,y+28);
      for(let k=0;k<4;k++){ x.strokeStyle=['#c8382a','#e0c040','#3a78c8','#ddd'][k]; x.lineWidth=5; x.beginPath(); x.moveTo(330,y+18+k*14); x.quadraticCurveTo(300+Math.random()*30,y+30+k*16,260+Math.random()*40,y+54+Math.random()*30); x.stroke(); } }
    const cl=this.claws(3,7); x.drawImage(cl,10,40,350,420);
    const inner=new THREE.Mesh(new THREE.PlaneGeometry(.86,1.14),new THREE.MeshStandardMaterial({map:this.tex(c),roughness:.8,emissive:new THREE.Color(1,1,1),emissiveMap:this.tex(c),emissiveIntensity:.06})); inner.position.set(0,1.32,.162); g.add(inner);
    // 끼운 모듈 (처음엔 없다)
    this.mods=[0,1,2].map(i=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.12,.07),new THREE.MeshStandardMaterial({color:0xff7a2a,roughness:.5,emissive:0x2a0e02})); m.position.set(.03,1.72-i*.275,.2); m.visible=!!f.panelFixed; g.add(m); return m; });
    // 뜯긴 문짝 : 바닥에 구겨져
    const door=new THREE.Mesh(new THREE.BoxGeometry(.9,1.18,.03),metal); door.position.set(.62,.06,.75); door.rotation.set(-Math.PI/2+.08,0,.5); g.add(door);
    const dl=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:this.tex(this.claws(3,10)),transparent:true,depthWrite:false})); dl.position.set(.62,.082,.75); dl.rotation.set(-Math.PI/2,0,.5); g.add(dl);
    // 옆 벽에 긁힌 자국
    const wl=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.1),new THREE.MeshBasicMaterial({map:this.tex(this.claws(3,9)),transparent:true,depthWrite:false})); wl.position.set(-.95,1.55,.02); wl.rotation.z=.25; g.add(wl);
    // 불꽃 : 고치기 전까지 가끔 튄다
    const sp=new THREE.PointLight(0x9fd0ff,0,2.6,2); sp.position.set(.2,1.5,.35); g.add(sp); let t=1;
    const fx=dt=>{ if(!g.parent) return TICK.splice(TICK.indexOf(fx),1); if(f.panelFixed){ sp.intensity=0; return; } t-=dt; sp.intensity*=.6; if(t<=0){ t=.8+Math.random()*3; sp.intensity=2.4; if(Math.hypot(P.x-P0.x,P.z-P0.z)<9) AUDIO.noise(.08,.04,0,5200,'highpass'); } }; TICK.push(fx);
    // 위 천장 격자는 뜯겨 떨어져 있다 (그것이 드나든 구멍)
    const v=BEAST.VENTS.find(v=>v.x===this.VENT); if(v&&v.mesh&&!v.open){ v.open=true; v.mesh.material=BEAST.hole; const gr=new THREE.Mesh(v.mesh.geometry,BEAST.grate); gr.position.set(v.x+.5,floorAt(v.x,v.z)+.04,v.z-.3); gr.rotation.set(Math.PI/2,0,.6); WORLD.add(gr); }
    const pick=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.7,1.1),PICK); pick.position.set(P0.x,1.2,P0.z-.5); WORLD.add(pick);
    return this.pn={g,pick,box}; },
  // 비상 함 : 빨간 상자 · 'EMERGENCY' · 초록 등 (비상 전지) — 안에 주황 차단기 모듈 하나
  caseAt(id,name,x0,z0,lb='예비 차단기',item=null,o={}){ const f=S.flags, [x,z]=o.y!=null?[x0,z0]:freeSpot(x0,z0,{r:o.r||.42,y1:.05,y2:o.bare?1.2:.9}), y=o.y!=null?o.y:o.bare?this.surf(x,z):floorAt(x,z), g=new THREE.Group(); g.position.set(x,y,z); WORLD.add(g);      // o.y : 탁자 위 (5.4)
    const zone=SHIP.zoneAt(x,z), D=ROUTE.DOOR[zone]; g.rotation.y=o.ry!=null?o.ry:D?Math.atan2(D[0][0]-x,D[0][1]-z):0;      // 앞(+z)이 방 문 쪽
    /* 5.5 사용자 : 산소통 · 배터리 같은 물건은 상자로 퉁치지 말고 — 물건 그대로 그 자리에 (o.bare · o.my : 물건 중심 높이) */
    if(o.bare){ const mod=item; mod.position.y=o.my||0; g.add(mod); const got=(f.mods||[]).includes(id); if(got) mod.visible=false;
      const pick=new THREE.Mesh(new THREE.BoxGeometry(.75,1,.75),PICK); pick.position.set(x,y+.45,z); WORLD.add(pick);
      return {id,name,g,lid:new THREE.Group(),mod,pick,x,z,y,led:{material:{color:{setHex(){}}}},bare:true}; }
    const red=new THREE.MeshStandardMaterial({color:0xa8231a,roughness:.45,metalness:.2}), body=new THREE.Mesh(new THREE.BoxGeometry(.56,.36,.4),red); body.position.y=.18; g.add(body);
    const lid=new THREE.Group(); lid.position.set(0,.36,-.2); g.add(lid); const lm=new THREE.Mesh(new THREE.BoxGeometry(.58,.05,.42),red); lm.position.set(0,.025,.21); lid.add(lm);
    const c=this.cv(256,96), x2=c.getContext('2d'); x2.fillStyle='#a8231a'; x2.fillRect(0,0,256,96); x2.fillStyle='#fff'; x2.textAlign='center'; x2.font=this.mono(700,30); x2.fillText('EMERGENCY',128,44); x2.font=this.font(600,24); x2.fillText(lb,128,80);
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(.46,.17),new THREE.MeshStandardMaterial({map:this.tex(c),roughness:.6,emissive:new THREE.Color(1,1,1),emissiveMap:this.tex(c),emissiveIntensity:.12})); lab.position.set(0,.2,.201); g.add(lab);
    const led=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),new THREE.MeshBasicMaterial({color:0x3dff7a,toneMapped:false})); led.position.set(.22,.31,.202); g.add(led);
    const glow=new THREE.PointLight(0x3dff7a,0,1.6,2); glow.position.set(.22,.36,.3); g.add(glow);
    const mod=item||new THREE.Mesh(new THREE.BoxGeometry(.32,.08,.06),new THREE.MeshStandardMaterial({color:0xff7a2a,roughness:.5,emissive:0x2a0e02})); mod.position.set(0,item?.29:.3,0); g.add(mod);      // 4.44 : 예비 큐브 · 배터리 · 산소통도 이 함에
    const got=()=>(f.mods||[]).includes(id); if(got()){ mod.visible=false; lid.rotation.x=-1.9; led.material.color.setHex(0x333333); }
    const blink=()=>{ if(!g.parent) return TICK.splice(TICK.indexOf(blink),1); const on=!got()&&Math.sin(S.t*5)>.2; led.visible=on||got(); glow.intensity=on?.5:0; }; TICK.push(blink);
    const pick=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),PICK); pick.position.set(x,y+.4,z); WORLD.add(pick);
    return {id,name,g,lid,mod,pick,x,z,y,led}; },
  // 실제로 보이는 면의 높이 (5.5 : 라운지 나무 바닥은 0.13 m — floorAt 은 0 이라 물건이 묻혔다)
  surf(x,z){ const rc=new THREE.Raycaster(new THREE.Vector3(x,1.6,z),new THREE.Vector3(0,-1,0),0,1.7); rc.camera=camera; const h=rc.intersectObjects(WORLD.children,true).find(h=>h.object.isMesh&&h.object.visible&&h.object.material!==PICK&&!h.object.material.transparent); return h?Math.max(floorAt(x,z),h.point.y):floorAt(x,z); },
  // 손으로 꺼낸다 : 뚜껑을 열고 → 손이 모듈을 집어 → 거둔다
  async take(cs,o={}){ const f=S.flags; S.phase='cut'; P.free=false; ME.setCrouch(false);
    if(o.quick){ cs.mod.visible=false; if(cs.led) cs.led.material.color.setHex(0x333333); AUDIO.tone(520,.06,'square',.04); AUDIO.noise(.1,.08,0,2000); f.mods=(f.mods||[]).concat(cs.id); AUDIO.tone(660,.08,'sine',.05); AUDIO.tone(990,.12,'sine',.05,.08); toast(typeof o.quick==='string'?o.quick+' — 챙겼다':'챙겼다',1800); await sleep(300); S.phase='play'; P.free=true; return; }      /* 5.7 사용자 : 손으로 잡는 동작 없이 그냥 얻는다 */
    const fw=new THREE.Vector3(Math.sin(cs.g.rotation.y),0,Math.cos(cs.g.rotation.y)), sx=cs.x+fw.x*1.05, sz=cs.z+fw.z*1.05; await camTo({x:sx,z:sz,yaw:yawTo(cs.x,cs.z),pitch:cs.y>.3?Math.atan2(cs.y+.25-1.55,1.05):-.62,eye:cs.y>.3?1.55:1.35},.7);      // 탁자 위 함이면 서서 내려다본다
    if(!cs.bare){ SFX.play('locker_open',{at:cs.g.position,vol:.7}); await new Promise(r=>{ let k=0; const fn=dt=>{ k=Math.min(1,k+dt/.45); cs.lid.rotation.x=-1.9*k*k; if(k>=1){ TICK.splice(TICK.indexOf(fn),1); r(); } }; TICK.push(fn); }); }
    const p=cs.mod.getWorldPosition(new THREE.Vector3()), h=HANDS.left('open'), dir=p.clone().sub(camera.getWorldPosition(new THREE.Vector3())).normalize();
    await HANDS.enter(h,WORLD,p.clone().addScaledVector(dir,-.35).add(new THREE.Vector3(0,.12,0)),dir,.5); await HANDS.to(h,p.clone().add(new THREE.Vector3(0,.04,0)),dir,.3); HANDS.pose(h,'pinch',.15); await sleep(160);
    { const m=cs.mod.clone(); cs.mod.parent.add(m); m.position.copy(cs.mod.position); m.quaternion.copy(cs.mod.quaternion); m.scale.copy(cs.mod.scale); h.g.attach(m); }      /* 5.7 사용자 : 집은 큐브를 손에 든 채 거둔다 */
    cs.mod.visible=false; AUDIO.tone(520,.06,'square',.04); AUDIO.noise(.1,.08,0,2000); await HANDS.exit(h,.45); cs.led.material.color.setHex(0x333333);
    f.mods=(f.mods||[]).concat(cs.id); AUDIO.tone(660,.08,'sine',.05); AUDIO.tone(990,.12,'sine',.05,.08);
    await camTo({eye:1.66,pitch:0},.4); S.phase='play'; P.free=true; },

  /* ---------- ③ 사흘 뒤 : MAYDAY 를 미끼로 R-1 에 가둔다 ---------- */
  async hidden(){ let b=GAME.beast&&BEAST.list.includes(GAME.beast)?GAME.beast:STALK.b&&BEAST.list.includes(STALK.b)?STALK.b:null; if(!b) b=await BEAST.spawn({at:{x:57,z:18.5},clip:'idle'});
    STALK.stop(); BEAST.reset(b); b.duct=true; b.wrap.visible=false; b.wrap.position.set(220,0,10.5); b.mode='idle'; b.enraged=false; GAME.beast=b; STALK.b=b; return this.b=b; },
  hatch(){ if(this.ht&&this.ht.parent) return this.ht; const H=this.HATCH, c=this.cv(256,320), g=c.getContext('2d');
    // 열린 연결 통로 : 깊은 어둠 속 멀리 R-1 안의 불빛
    g.fillStyle='#010203'; g.fillRect(0,0,256,320); const r=g.createRadialGradient(128,150,4,128,150,120); r.addColorStop(0,'rgba(150,180,200,.5)'); r.addColorStop(.18,'rgba(60,80,95,.35)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,256,320);
    g.strokeStyle='rgba(90,110,125,.35)'; g.lineWidth=3; for(let i=1;i<6;i++){ const k=i/6, w=256*(1-k*.8), h=320*(1-k*.8); g.strokeRect(128-w/2,150-h/2*1.05,w,h); } g.fillStyle='rgba(210,230,255,.8)'; g.fillRect(122,140,12,16);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,2.4),new THREE.MeshBasicMaterial({map:this.tex(c)})); m.position.set(H.x,1.22,H.z); m.visible=false; WORLD.add(m); return this.ht=m; },
  async setHatch(open){ const m=this.hatch(); SFX.play('airlock',{at:m.position,vol:.9}); AUDIO.noise(.9,.12,0,700); if(open){ await sleep(350); m.visible=true; } else { m.visible=false; await sleep(200); AUDIO.tone(70,.5,'square',.09); THUD(.6); FX.shake(.35,.03); } this.hatchOpen=open; },
  // MAYDAY 를 되풀이한다 (R-1 외부 스피커)
  morse(on){ this.mOn=on; if(!on) return; if(this._mf&&TICK.includes(this._mf)) return; let t=0; this._mf=dt=>{ if(!this.mOn){ TICK.splice(TICK.indexOf(this._mf),1); return; } t-=dt; if(t<=0){ const d=Math.hypot(P.x-this.HATCH.x,P.z-this.HATCH.z); t=(MORSE.play('MAYDAY',{vol:clamp(.08-d*.0012,.012,.07)})||3)+2.2; } }; TICK.push(this._mf); },

  /* ---------- ④ 웜홀 속 : 밖에서 본 1호 · 뱃머리의 R-1 → 분리 ---------- */
  // 바깥 장면 : 1호 겉 (ship_ext · 1호 안은 비운다) — tunnel 이면 웜홀 터널 · 아니면 목성 곁
  async outside(tunnel){ STALK.stop(); TRACK.stop(); DREAD.off(); if(typeof FLICKER!=='undefined') FLICKER.stop(); this.morse(false);
    const [hull,r1]=await Promise.all([loadGLB('ship_ext'),null]);      // 4.44 : R-1 은 웜홀 앞에 떼어 두고 왔다
    LEVEL.clear(); ALIEN.clear(); if(GUN.held) GUN.held.visible=false; GUN.setLamp&&GUN.setLamp(false,true); STORY.dark(false); const te=$('#torch'); if(te) te.classList.remove('on','deep'); FX.black(0); cine(true); goal(''); renderer.toneMappingExposure=1; SHIP.dim=1; P.look=false; camera.far=6000; camera.updateProjectionMatrix();
    if(tunnel){ await SKY.space({dir:[0,0,-1],R:2.9,jupiter:false,far:true,sunI:.35}); SKY.U.tun.value=1; }
    else await SKY.space({dir:[0,0,1],R:.05,jupiter:true,jdir:[.7,-.1,.7],jsize:.8,sunDir:[-.6,.35,.4]});      // 목성 : 카메라 시선(+z) 오른쪽 — 1호가 그 앞을 지난다 · 뒤로 빠져나온 웜홀(R .05)
    WORLD.add(new THREE.HemisphereLight(tunnel?0x9fb8ff:0x8a93a6,0x0a0c10,tunnel?.55:.25)); if(tunnel){ const k=new THREE.DirectionalLight(0xcfe0ff,1.1); k.position.set(40,30,-20); WORLD.add(k); }
    const G=new THREE.Group(); WORLD.add(G); hull.scale.setScalar(3); G.add(hull); hull.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); if(o.material.color) o.material.color.multiplyScalar(.6); } });
    G.updateMatrixWorld(true); const hb=new THREE.Box3().setFromObject(hull), zf=hb.min.z;
    // 뱃머리 도킹 고리
    const metal=new THREE.MeshStandardMaterial({color:0x6a7076,metalness:.5,roughness:.6}), port=new THREE.Group(); port.position.set(0,0,zf-2.2); G.add(port);
    port.add(new THREE.Mesh(new THREE.TorusGeometry(1.9,.28,16,48),metal)); const neck=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.4,6,24,1,true),metal); neck.rotation.x=Math.PI/2; neck.position.z=3.2; port.add(neck);
    let R=null; if(r1){ R=new THREE.Group(); r1.traverse(o=>{ if(o.isMesh&&o.material) o.material.metalness=Math.min(.3,o.material.metalness); }); R.add(r1); R.rotation.y=Math.PI; R.position.set(0,-.85,zf-2.6-11.78); G.add(R); }
    // 엔진 빛 (꽁무니)
    const eng=new THREE.PointLight(0x8fc8ff,tunnel?2.5:1.2,60,2); eng.position.set(0,0,hb.max.z+6); G.add(eng);
    return {G,R,hb,zf,port}; },
  cam(fn){ window.camHook=()=>fn(camera); },
  async wormhole(){ SAVE.at('wormhole'); S.phase='cut'; P.free=false; goal(''); fade.next='웜홀 속'; await fade(true,900);
    const {G,R,zf}=await this.outside(true); MUSIC.play('space',{fade:2,vol:.6});
    // 4.44 : 성체는 웜홀 앞에서 내보냈다 — 그냥 건넌다
    const C0=new THREE.Vector3(-20,8,zf-30), L0=new THREE.Vector3(0,-1,zf-8), Cp=C0.clone(), Lp=L0.clone(); let sh=.04, t=0; SKY.U.C.value.copy(L0.clone().sub(C0).normalize());
    this.cam(c=>{ t+=.016; c.position.copy(Cp).add(new THREE.Vector3((Math.random()-.5)*sh,(Math.random()-.5)*sh,0)); c.lookAt(Lp); c.rotation.z+=Math.sin(t*.7)*.02; });
    stamp('하위헌스 1호 · 웜홀 속','2091.08 · 귀환'); await fade(false,1400);
    const rum=setInterval(()=>{ AUDIO.noise(.6,.05,0,300); if(Math.random()<.4) THUD(.25); },900);
    await TALK.say([VGC('웜홀 진입. 선체 응력 70 퍼센트.'),I('…버텨라, 1호.'),{...VGC('18 Hz — 없습니다. 이 배에 탄 건 크리스뿐입니다.'),fx:()=>{ for(let i=0;i<3;i++) AUDIO.tone(1200,.05,'sine',.03,i*.35); }},I('…끝났다.')]);
    await sleep(1200); clearInterval(rum);
    // 출구 : 하얗게
    const U=SKY.U; let e=0; await new Promise(r=>{ const f=dt=>{ e=Math.min(1,e+dt/3.5); sh=.01+e*.06; Cp.lerp(new THREE.Vector3(10,4,zf-30),dt*.4); if(e>=1){ TICK.splice(TICK.indexOf(f),1); r(); } }; TICK.push(f); AUDIO.hum(1.2,30); });
    const fe=$('#fade'); fe.style.background='#fff'; fade.next='웜홀을 빠져나오는 중'; await fade(true,700); U.tun.value=0; await sleep(900);
    return this.home(true); },
  puff(G,at){ const tex=BREATH_TEX(); for(let i=0;i<14;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.0,color:0xdde8ff})); sp.position.copy(at); sp.scale.setScalar(1); G.add(sp);
      const d=new THREE.Vector3(Math.random()-.5,Math.random()-.5,-Math.random()*.6).normalize().multiplyScalar(4+Math.random()*6); let k=0; const f=dt=>{ k+=dt; sp.position.addScaledVector(d,dt); sp.scale.setScalar(1+k*5); sp.material.opacity=Math.max(0,.55*(1-k/1.6)); if(k>1.6){ G.remove(sp); TICK.splice(TICK.indexOf(f),1); } }; TICK.push(f); } },
  flash(p){ const c=this.cv(128,128), g=c.getContext('2d'), r=g.createRadialGradient(64,64,0,64,64,64); r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.3,'rgba(190,220,255,.6)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,128,128);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})); sp.position.copy(p); WORLD.add(sp); let k=0; const f=dt=>{ k+=dt; sp.scale.setScalar(20+k*260); sp.material.opacity=Math.max(0,1-k/1.4); if(k>1.4) TICK.splice(TICK.indexOf(f),1); }; TICK.push(f); return sp; },

  /* ---------- ⑤ 귀환 : 목성 · 휴스턴 · 동면 · 끝 ---------- */
  async home(white){ SAVE.at('home'); S.phase='cut'; P.free=false; goal(''); if(!white){ fade.next='웜홀을 빠져나오는 중'; await fade(true,900); }
    const {G,hb}=await this.outside(false); MUSIC.play('home',{fade:3});
    // 1부와 같은 구도 : 목성이 화면 한쪽을 채우고, 그 앞을 1호가 지난다
    const C=new THREE.Vector3(-34,14,hb.min.z-46), Lk=new THREE.Vector3(30,-4,hb.max.z-10); let t=0;
    this.cam(c=>{ t+=.016; c.position.copy(C).add(new THREE.Vector3(Math.sin(t*.05)*6,0,t*.6)); c.lookAt(Lk); });
    stamp('하위헌스 1호 · 목성 곁','2091.08 · 태양계'); const fe=$('#fade'); await fade(false,2600); fe.style.background='';
    await TALK.say([VGC('웜홀 통과. …태양계입니다.'),I('…목성.'),VGC('출발할 때와 같은 자리입니다. 계산대로입니다.'),I('…1호가 집에 왔다.')]);
    // 휴스턴 : 잡음 너머로
    SFX.play('static',{vol:.7}); await sleep(1600);
    await TALK.say([RAD('다니엘','…여기는 휴스턴. 웜홀 출구에서 하위헌스 1호 식별 부호를 잡았다. 1호, 응답하라. 누구든… 응답하라.'),
      I('…휴스턴, 여기는 크리스. 1호를 몰고 나왔다.'),RAD('마야','크리스…! 살아 있었구나. 1호 대원들은? 레아는?'),I('…아무도. 나 혼자야.'),RAD('마야','……'),
      I('마야. 1호가 보낸 MAYDAY 는 사람이 보낸 게 아니었어. 기록을 전부 가지고 간다. HUY-217 e 에는 — 다시는 가면 안 돼.'),RAD('마야','…알았어. 무슨 일이 있었든, 일단 돌아와. 집으로.'),
      RAD('다니엘','그런데 선배. 제 R-1 은요?'),I('…미안. 웜홀 앞에 떼어 두고 왔어.'),RAD('다니엘','…돌아오시면 길게 설명해 주세요.')]);
    await TALK.say([VGC('크리스. ARGO 가 마지막에 남긴 말 — 이 배를 지구로 데려가지 말라던 것.'),VGC('선내 생체 반응, 하나. 크리스뿐입니다. 이제는 데려가도 됩니다.'),
      I('…지구까지는.'),VGC('넉 달. 동면 준비가 끝났습니다.'),I('이번엔 아무 소리도 안 들리지?'),VGC('18 Hz, 없습니다. 조용합니다.'),I('…잘 자, VEGA.'),VGC('안녕히 주무십시오, 크리스.')]);
    fade.next='동면 중'; await fade(true,2600); window.camHook=null; cine(false);
    SFX.play('airlock',{vol:.5}); await sleep(900); SFX.play('heartbeat',{vol:.5}); await sleep(1300); SFX.play('heartbeat',{vol:.3}); await sleep(1600);
    await card('넉 달 뒤','2091년 12월 · 지구 궤도','하위헌스 1호 귀환 · 탑승자 한 명',4200);
    await card('MAYDAY','The Atrox','끝',5200);
    try{ localStorage.removeItem(SAVE.key()); }catch(_){}
    location.href=location.pathname; } };
// 성체 : 네 발로 기는 자세 (좁은 통로)
function B_crawl(b){ b.low=true; if(b.A.crawl){ BEAST.play(b,'crawl'); b.A.crawl.timeScale=1.1; } }
