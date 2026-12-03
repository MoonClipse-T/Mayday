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
  start(b){ if(b) this.b=b; this.on=true; const e=this.el=FXEL('track'); if(!e.innerHTML) e.innerHTML='<p class="k">VEGA · 18 Hz</p><i class="ar"></i><b class="d"></b>'; e.classList.add('on');
    if(!this.fn) this.fn=dt=>this.tick(dt); if(!TICK.includes(this.fn)) TICK.push(this.fn); },
  stop(){ this.on=false; this.fake=null; if(this.el) this.el.classList.remove('on'); const i=TICK.indexOf(this.fn); if(i>=0) TICK.splice(i,1); },
  set(txt,ang,cls){ const e=this.el; e.querySelector('.d').textContent=txt; const a=e.querySelector('.ar'); a.style.visibility=ang===null?'hidden':'visible'; if(ang!==null) a.style.transform='rotate('+ang+'rad)'; e.className='on '+(cls||''); },
  bearing(x,z){ const f=camera.getWorldDirection(new THREE.Vector3()), dx=x-P.x, dz=z-P.z; return Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz); },
  tick(){ if(!this.on||!this.el) return; const F=this.fake;
    if(F){ return this.set(F.t,F.x===undefined?null:this.bearing(F.x,F.z),F.cls); }
    const b=this.b||STALK.b; if(!b){ return this.set('조용함',null,''); }
    const st=STALK.on?STALK.state:'', w=b.wrap.position;
    if(st==='warn'&&STALK.type==='vent'||st==='drop') return this.set('머리 위 — 덕트!',null,'up');
    if(b.duct||!b.wrap.visible||st==='away') return this.set(STALK.on&&STALK.state==='away'&&STALK.t<14?'덕트 안 — 움직인다':'덕트 안 — 멀다',null,'');
    const d=Math.hypot(w.x-P.x,w.z-P.z); this.set((d<7?'아주 가까움':d<15?'가까움':'멀지 않음')+' · '+Math.round(d)+' m',this.bearing(w.x,w.z),d<7?'near':''); } };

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
  caseAt(id,name,x0,z0){ const f=S.flags, [x,z]=freeSpot(x0,z0,{r:.42,y1:.05,y2:.9}), y=floorAt(x,z), g=new THREE.Group(); g.position.set(x,y,z); WORLD.add(g);
    const zone=SHIP.zoneAt(x,z), D=ROUTE.DOOR[zone]; g.rotation.y=D?Math.atan2(D[0][0]-x,D[0][1]-z):0;      // 앞(+z)이 방 문 쪽
    const red=new THREE.MeshStandardMaterial({color:0xa8231a,roughness:.45,metalness:.2}), body=new THREE.Mesh(new THREE.BoxGeometry(.56,.36,.4),red); body.position.y=.18; g.add(body);
    const lid=new THREE.Group(); lid.position.set(0,.36,-.2); g.add(lid); const lm=new THREE.Mesh(new THREE.BoxGeometry(.58,.05,.42),red); lm.position.set(0,.025,.21); lid.add(lm);
    const c=this.cv(256,96), x2=c.getContext('2d'); x2.fillStyle='#a8231a'; x2.fillRect(0,0,256,96); x2.fillStyle='#fff'; x2.textAlign='center'; x2.font=this.mono(700,30); x2.fillText('EMERGENCY',128,44); x2.font=this.font(600,24); x2.fillText('예비 차단기',128,80);
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(.46,.17),new THREE.MeshStandardMaterial({map:this.tex(c),roughness:.6,emissive:new THREE.Color(1,1,1),emissiveMap:this.tex(c),emissiveIntensity:.12})); lab.position.set(0,.2,.201); g.add(lab);
    const led=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),new THREE.MeshBasicMaterial({color:0x3dff7a,toneMapped:false})); led.position.set(.22,.31,.202); g.add(led);
    const glow=new THREE.PointLight(0x3dff7a,0,1.6,2); glow.position.set(.22,.36,.3); g.add(glow);
    const mod=new THREE.Mesh(new THREE.BoxGeometry(.32,.08,.06),new THREE.MeshStandardMaterial({color:0xff7a2a,roughness:.5,emissive:0x2a0e02})); mod.position.set(0,.3,0); g.add(mod);
    const got=()=>(f.mods||[]).includes(id); if(got()){ mod.visible=false; lid.rotation.x=-1.9; led.material.color.setHex(0x333333); }
    const blink=()=>{ if(!g.parent) return TICK.splice(TICK.indexOf(blink),1); const on=!got()&&Math.sin(S.t*5)>.2; led.visible=on||got(); glow.intensity=on?.5:0; }; TICK.push(blink);
    const pick=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),PICK); pick.position.set(x,y+.4,z); WORLD.add(pick);
    return {id,name,g,lid,mod,pick,x,z,y,led}; },
  // 손으로 꺼낸다 : 뚜껑을 열고 → 손이 모듈을 집어 → 거둔다
  async take(cs){ const f=S.flags; S.phase='cut'; P.free=false; ME.setCrouch(false);
    const fw=new THREE.Vector3(Math.sin(cs.g.rotation.y),0,Math.cos(cs.g.rotation.y)), sx=cs.x+fw.x*1.05, sz=cs.z+fw.z*1.05; await camTo({x:sx,z:sz,yaw:yawTo(cs.x,cs.z),pitch:-.62,eye:1.35},.7);
    SFX.play('locker_open',{at:cs.g.position,vol:.7}); await new Promise(r=>{ let k=0; const fn=dt=>{ k=Math.min(1,k+dt/.45); cs.lid.rotation.x=-1.9*k*k; if(k>=1){ TICK.splice(TICK.indexOf(fn),1); r(); } }; TICK.push(fn); });
    const p=cs.mod.getWorldPosition(new THREE.Vector3()), h=HANDS.make('R','open'), dir=p.clone().sub(camera.getWorldPosition(new THREE.Vector3())).normalize();
    await HANDS.enter(h,WORLD,p.clone().addScaledVector(dir,-.35).add(new THREE.Vector3(0,.12,0)),dir,.5); await HANDS.to(h,p.clone().add(new THREE.Vector3(0,.04,0)),dir,.3); HANDS.pose(h,'pinch',.15); await sleep(160);
    cs.mod.visible=false; AUDIO.tone(520,.06,'square',.04); AUDIO.noise(.1,.08,0,2000); await HANDS.exit(h,.45); cs.led.material.color.setHex(0x333333);
    f.mods=(f.mods||[]).concat(cs.id); AUDIO.tone(660,.08,'sine',.05); AUDIO.tone(990,.12,'sine',.05,.08);
    await camTo({eye:1.66,pitch:0},.4); S.phase='play'; P.free=true; },

  async power(){ SAVE.at('power'); const f=S.flags; S.phase='play'; P.free=true; f.mods=f.mods||[]; const pn=this.panel();
    GAME.save(36,10.5,Math.PI/2,async()=>{ if(STALK.on) STALK.reset(24); });
    if(!f.panelSeen){
      await TALK.say([VGC('크리스. 끊긴 배전반은 복도 가운데 — 연구실 문 동쪽 벽입니다.'),VGC('원자로 점화 회로가 그 배전반을 지납니다. 거기부터 보십시오.')]);
      await STORY.at(pn.pick,'살펴본다 · 뜯긴 배전반','뜯긴 배전반을 살펴본다 — 중앙 복도 (연구실 문 동쪽 벽)',{range:2.6,up:.4});
      S.phase='cut'; P.free=false; goal(''); ME.setCrouch(false); await camTo({x:this.PANEL.x-.15,z:this.PANEL.z-1.45,yaw:yawTo(this.PANEL.x,this.PANEL.z),pitch:-.05,eye:1.55},.9); P.look=true;
      await TALK.say([I('…문짝째 뜯겨 나갔다.'),I('세 줄. 손톱 자국이다. 벽까지.'),{...I('위 격자도 떨어져 있다. 저기로 드나드는 거야.'),fx:()=>lookAt(this.VENT,2.3,10.5,.8)},
        VGC('차단기 모듈 셋이 없습니다. 뽑아 간 것이 아니라 부숴 버렸습니다.'),I('…일부러. 불을 끄려고.'),VGC('그렇게 보입니다. 이 배전반을 이어야 원자로 점화 회로가 삽니다.'),
        VGC('예비 모듈은 비상 함마다 하나씩 있습니다. 식당 옆 의무실, 연구실, 라운지.'),I('저게 돌아다니는 배에서 셋을 모아 오라는 거지.'),
        VGC('혼자가 아닙니다, 크리스. 처음 MAYDAY 를 받았을 때 배경 잡음에 18 Hz 의 낮은 떨림이 있었습니다.'),VGC('귀로는 거의 들리지 않는 소리. 저것이 내는 소리입니다. 이제 1호의 마이크가 전부 제 것입니다.'),
        I('그걸로 저게 어디 있는지 알 수 있어?'),VGC('방향과 거리 정도는. 화면 위에 띄워 드리겠습니다. 소리가 나면 — 숨으십시오.')]);
      P.look=false; await camTo({eye:1.66,pitch:0},.4); f.panelSeen=true; S.phase='play'; P.free=true; }
    TRACK.start(); if(!STALK.on) await STALK.start({first:26,onCatch:()=>GAME.died()});
    // 비상 함 셋 : 순서 없이
    const cases=this.BOXES.map(a=>this.caseAt(...a)), left=()=>cases.filter(c=>!f.mods.includes(c.id));
    const show=()=>{ const L=left(); goal(L.length?'예비 차단기 모듈 — '+(3-L.length)+' / 3 · 남은 곳 : '+L.map(c=>c.name).join(' / '):''); };
    show(); toast('VEGA · 18 Hz 추적 — 화면 위 가운데',3000);
    await Promise.all(left().map(async c=>{ await STORY.wait(c.pick,'꺼낸다 · 예비 차단기 모듈 ('+c.name+' 비상 함)',{range:2.3}); await this.take(c); GAME.save(P.x,P.z,P.yaw,async()=>{ if(STALK.on) STALK.reset(22); }); show();
      if(left().length===1) toast('VEGA — 하나 남았습니다',2400); }));
    // 배전반에 끼운다
    for(;;){ await STORY.at(pn.pick,'끼운다 · 차단기 모듈 셋','배전반으로 — 모듈 셋을 끼운다 (중앙 복도)',{range:2.6,up:.4});
      if(STALK.on&&['attack','warn','drop'].includes(STALK.state)){ toast('지금은 안 된다 — 저것부터',2200); await sleep(1200); continue; } break; }
    S.phase='cut'; P.free=false; goal(''); ME.setCrouch(false); await camTo({x:this.PANEL.x,z:this.PANEL.z-1.2,yaw:yawTo(this.PANEL.x,this.PANEL.z),pitch:-.1,eye:1.6},.8);
    for(const m of this.mods){ const p=m.getWorldPosition(new THREE.Vector3()), h=HANDS.make('R','pinch'), dir=p.clone().sub(camera.getWorldPosition(new THREE.Vector3())).normalize();
      await HANDS.enter(h,WORLD,p.clone().addScaledVector(dir,-.3),dir,.35); await HANDS.to(h,p,dir,.2); m.visible=true; AUDIO.tone(140,.12,'square',.06); AUDIO.noise(.12,.18,0,900); FX.shake(.15,.01); HANDS.pose(h,'open',.1); await HANDS.exit(h,.3); }
    f.panelFixed=true; AUDIO.tone(220,.5,'sine',.05,0,500); await sleep(500);
    STALK.stop(); const b=STALK.b; if(b&&!b.duct&&b.wrap.visible){ BEAST.stop(b); b.wrap.visible=false; b.duct=true; }
    await TALK.say([VGC('점화 회로 연결. 원자로 예열 시작.'),I('…됐다.'),{...VGC('크리스. 18 Hz 가 멈췄습니다.'),fx:()=>{ for(let i=0;i<3;i++) AUDIO.tone(1200,.05,'sine',.04,i*.3); }},VGC('기관실입니다. 원자로 옆. …움직이지 않습니다.'),I('또… 먹고 있는 거야.'),
      VGC('원자로 제어 콘솔 둘을 켜야 합니다. 저것 바로 옆에서.')]);
    await camTo({eye:1.66,pitch:0},.4); S.phase='play'; P.free=true; return GAME.engine(); },

  /* ---------- ② 함교로 가는 길 : 덕트로 앞질러 와 머리 위로 (한 번은 꼭 숨어서 보낸다) ---------- */
  ambush(){ const f=S.flags; if(f.ambushed||this._amb) return; this._amb=true; let phase=0, v0=0;
    const fn=()=>{ if(f.ambushed||!STALK.on){ TICK.splice(TICK.indexOf(fn),1); this._amb=false; return; } if(S.phase!=='play'||TALK.on) return;
      if(phase===0&&SHIP.zoneAt(P.x,P.z)==='hall'&&P.x<45&&P.x>20){ phase=1; v0=STALK.visits;
        STALK.force='vent'; STALK.away(.05); toast('VEGA — 18 Hz 가 덕트로 들어갔습니다. 앞질러 갑니다 — 머리 위!',4200); VOICE.play('18 Hz 가 덕트로 들어갔습니다. 앞질러 갑니다 — 머리 위!');
        GAME.save(P.x,10.5,P.yaw,async()=>{ phase=0; STALK.reset(30); }); }
      else if(phase===1&&STALK.visits>v0&&STALK.state==='away'){ phase=2; f.ambushed=true; STALK.t=Math.max(STALK.t,80); toast('VEGA — 지나갔습니다. 지금 — 함교로!',3600); VOICE.play('지나갔습니다. 지금 — 함교로!'); } };
    TICK.push(fn); },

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

  async voyage(){ SAVE.at('lure'); const f=S.flags; S.phase='cut'; P.free=false; goal(''); FX.black(0);
    fade.next='사흘 뒤'; await fade(true,1600); const b=await this.hidden(); HIDE.reset&&HIDE.reset(); ME.heal(); this.morse(false);
    const cs=SHIP.rooms.bridge.spots.captain||{x:0,z:-1}, d=SHIP.doors.bridge; if(d.isOpen) await d.close(); SHIP.lock.bridge=()=>'…아직. 계획부터.';
    warp(cs.x,cs.z+.1,0); P.eye=1.22; P.pitch=.02; P.look=true; MUSIC.play('derelict',{fade:3});
    TRACK.start(b); TRACK.fake={x:20,z:16,t:'라운지 천장 덕트 — 멀다'}; stamp('하위헌스 1호 · 함교','웜홀 입구까지 여섯 시간');
    await card('사흘 뒤','웜홀 입구까지 여섯 시간','하위헌스 1호 · 함교',3400); await fade(false,1600);
    await TALK.say([VGC('크리스. 깨셨습니까. 웜홀 입구까지 여섯 시간입니다.'),I('…잔 게 아니야. 눈만 감고 있었어.'),
      VGC('사흘 동안 18 Hz 는 한 번도 배를 떠나지 않았습니다. 함교 문 앞과 덕트를 오갔습니다.'),I('…문을 긁는 소리, 밤새 들었어.'),
      I('VEGA. 웜홀 안에서 끝낸다고 했지. 방법이 있어.'),I('R-1. 아직 에어록에 붙어 있지.'),VGC('예. 연료는 편도분뿐이라 돌아가는 데는 쓸 수 없습니다.'),I('어차피 버릴 배야. 저걸 태워서 버린다.'),
      VGC('저것을 R-1 안으로 들이려면 미끼가 필요합니다.'),I('저건 송신기 앞에서 MAYDAY 를 쳤어. 사람을 부르는 소리라는 걸 알아. 그 소리로 사람이 온다는 것도.'),
      I('MAYDAY 를 R-1 외부 스피커로 돌려. 연결 해치 너머에서 울리게.'),VGC('가능합니다. 다만 연결 해치는 에어록 단말에서 손으로 열어야 합니다. 1호 문 제어는 수동입니다.'),
      I('내가 간다. 열고, 숨고, 저게 들어가면 닫는다.'),VGC('그리고 웜홀 안에서 R-1 을 떼어 냅니다. 분리는 여기, 함장석에서 할 수 있습니다.'),I('…좋아.')]);
    await this.slot('항로');
    P.look=false; await camTo({eye:1.66,pitch:0},.6); SHIP.lock.bridge=null; await d.open(); S.phase='play'; P.free=true;
    GAME.save(1.5,6.5,Math.PI,async()=>{ TRACK.fake={x:20,z:16,t:'라운지 천장 덕트 — 멀다'}; }); f.lure=1;
    // 에어록 단말 : 연결 해치 · R-1 외부 스피커
    const T=ATROX.TERM, pick=new THREE.Mesh(new THREE.BoxGeometry(.7,.9,.8),PICK); pick.position.set(T.x+.25,T.y,T.z); WORLD.add(pick); this.term=pick; this.hatch();
    await STORY.at(pick,'연다 · 연결 해치 (R-1) · 외부 스피커','에어록으로 — 단말에서 R-1 연결 해치를 연다 (복도 동쪽 끝)',{range:2.4,up:.4});
    S.phase='cut'; P.free=false; goal(''); await camTo({x:T.x+.95,z:T.z+.1,yaw:yawTo(T.x,T.z),pitch:-.1,eye:1.6},.7);
    { const h=HANDS.make('R','pinch'), p=new THREE.Vector3(T.x+.03,T.y,T.z), dir=new THREE.Vector3(-1,0,0); await HANDS.enter(h,WORLD,p.clone().add(new THREE.Vector3(.3,0,.05)),dir,.45); await HANDS.to(h,p,dir,.25); AUDIO.tone(880,.06,'square',.04); AUDIO.tone(1320,.06,'square',.04,.08); HANDS.pose(h,'open',.1); await HANDS.exit(h,.35); }
    await lookAt(this.HATCH.x,1.3,this.HATCH.z,.7); await this.setHatch(true);
    await TALK.say([VGC('연결 해치 열림. R-1 안은 비상등만 켜져 있습니다.'),{...VGC('R-1 외부 스피커 연결. MAYDAY 송신 시작.'),fx:()=>this.morse(true)},
      {...VGC('…18 Hz 가 움직입니다. 빠릅니다. 이쪽으로 옵니다.'),fx:()=>{ TRACK.fake={x:30,z:10.5,t:'복도 천장 덕트 — 다가온다',cls:'near'}; }},VGC('숨으십시오, 크리스. 우주복 걸이 뒤가 가깝습니다.')]);
    this.save=()=>GAME.save(50.43,8.3,0,async()=>{ BEAST.reset(b); b.duct=true; b.wrap.visible=false; b.wrap.position.set(220,0,10.5); if(!this.hatchOpen) await this.setHatch(true); this.morse(true); });
    this.save(); S.phase='play'; P.free=true;
    for(;;){ const ok=await this.luring(); if(ok) break; await GAME.died(); }
    // 갇혔다 : R-1 안에서 두드린다 → 함교로
    this.morse(true); TRACK.fake={x:this.HATCH.x,z:this.HATCH.z-3,t:'R-1 안 — 갇힘',cls:'near'};
    await TALK.say([VGC('해치 잠금. 18 Hz — R-1 안입니다.'),{...I('…들어갔어. 갇혔어.'),fx:()=>{ THUD(.7); FX.shake(.4,.04); GROWL(.12); }},VGC('웜홀 진입까지 3분. 분리는 함교에서 — 서두르십시오. R-1 해치는 오래 버티지 못합니다.')]);
    GAME.save(46,10.5,-Math.PI/2); return this.toSeat(); },
  // 숨고 → 그것이 R-1 로 들어간다 → 해치를 닫는다 (실패하면 false — 잡혔다)
  async luring(){ const b=this.b, s=HIDE.spots.find(s=>s.kind==='suits'), H=this.HATCH, id=(this.lid=(this.lid||0)+1), live=()=>id===this.lid;
    S.phase='play'; P.free=true; goal('숨는다 — 저것이 R-1 로 들어갈 때까지 (우주복 걸이 뒤)'); TRACK.fake={x:30,z:10.5,t:'복도 천장 덕트 — 다가온다',cls:'near'};
    let bad=false; const seen=()=>!bad&&(!HIDE.in||HIDE.seen)&&!HIDE.busy&&b.wrap.visible&&!b.duct&&BEAST.sees(b), guard=()=>{ if(!live()) return TICK.splice(TICK.indexOf(guard),1); if(S.phase==='play'&&!TALK.on&&seen()) bad=true; };
    const step=p=>Promise.race([p,new Promise(r=>{ const f=()=>{ if(bad||!live()){ TICK.splice(TICK.indexOf(f),1); r(); } else if(p.done){ TICK.splice(TICK.indexOf(f),1); } }; TICK.push(f); })]).then(()=>!bad);
    const mark=p=>{ p.then(()=>p.done=true); return p; };
    const T0=S.t; await until(()=>HIDE.in&&!HIDE.busy||S.t-T0>15);
    // 복도 격자(48)에서 떨어져 → 에어록으로 기어 온다
    TRACK.fake=null; TRACK.b=b; const v=BEAST.VENTS.find(v=>v.x===48)||BEAST.VENTS[BEAST.VENTS.length-2]; TICK.push(guard);
    if(!await BEAST.dropFrom(b,v,live)) return false; b.mode='prowl'; b.enraged=true;
    if(!await step(mark(BEAST.go(b,50.43,7.0,{speed:1.05,clip:'walk'})))) return this.caught();
    // 우주복 앞에서 멈칫 — 냄새를 맡는다
    BEAST.stop(b); const w=b.wrap.position; if(s) b.wrap.rotation.y=Math.atan2(s.x-w.x,s.z-w.z); BEAST.rest(b); SFX.play('beast_growl',{at:w,vol:1}); if(s&&HIDE.in===s) HIDE.sway(s,.25); AUDIO.noise(.5,.05,0,500);
    if(!await step(mark(sleep(2600)))) return this.caught();
    // MAYDAY 쪽으로 돌아선다 → 연결 통로 속 어둠으로
    MORSE.play('MAYDAY',{vol:.08}); b.wrap.rotation.y=Math.PI; B_crawl(b); await step(mark(sleep(700))); if(bad) return this.caught();
    { const z0=w.z, x0=w.x; let k=0; await new Promise(r=>{ const f=dt=>{ if(!live()){ TICK.splice(TICK.indexOf(f),1); return r(); } if(TALK.on) return; k=Math.min(1,k+dt/2.4); w.z=z0+(H.z-1.6-z0)*k; w.x=x0+(H.x-x0)*k; if(k>=1){ TICK.splice(TICK.indexOf(f),1); r(); } }; TICK.push(f); }); }
    b.wrap.visible=false; b.duct=true; b.enraged=false; TICK.splice(TICK.indexOf(guard),1);
    await TALK.say([VGC('…들어갔습니다. R-1 안입니다.'),VGC('지금입니다 — 해치를 닫으십시오!')]);
    goal('해치를 닫는다 — 에어록 단말 (숨은 곳에서 나와서)'); TRACK.fake={x:H.x,z:H.z-3,t:'R-1 안 — 해치 바로 너머',cls:'near'};
    let shut=false; const T1=S.t, un=STORY.mark(H.x-.9,1.6,7.65), it=interact(this.term,'닫는다 · 연결 해치 잠금',()=>shut=true,{range:2.4});
    await until(()=>shut||S.t-T1>22||!live()); { const i=INTER.indexOf(it); if(i>=0) INTER.splice(i,1); un(); }
    if(!shut){ // 늦었다 : 다시 나온다
      b.wrap.visible=true; b.duct=false; w.set(H.x,0,H.z-.4); b.wrap.rotation.y=Math.atan2(P.x-w.x,P.z-w.z); SFX.play('beast_roar',{at:w}); STING(.6); await sleep(700); return this.caught(true); }
    S.phase='cut'; P.free=false; goal(''); await camTo({x:ATROX.TERM.x+.95,z:ATROX.TERM.z+.1,yaw:yawTo(ATROX.TERM.x,ATROX.TERM.z),pitch:-.1,eye:1.6},.5);
    AUDIO.tone(880,.06,'square',.04); await lookAt(H.x,1.3,H.z,.4); await this.setHatch(false); await sleep(400); THUD(.8); GROWL(.14); FX.shake(.5,.05); await sleep(500); THUD(.7); FX.shake(.4,.04);
    S.phase='play'; P.free=true; return true; },
  async caught(){ const b=this.b; this.lid++; b.enraged=true; FX.flash('#900000',900); SCREAM(.6); STING(.5); await sleep(400); return false; },
  // 함장석으로 : R-1 이 안에서 두드린다 (멀어질수록 작게) · 3분
  async toSeat(){ const f=S.flags, cs=SHIP.rooms.bridge.spots.captain||{x:0,z:-1}, T0=S.t, LIM=180; let th=2;
    const bang=dt=>{ if(!this.mOn) return TICK.splice(TICK.indexOf(bang),1); th-=dt; const left=Math.max(0,LIM-(S.t-T0)); if(S.phase==='play') goal('함교로 — 함장석에서 R-1 을 분리한다 · 웜홀 진입까지 '+Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'));
      if(th<=0){ th=2.2+Math.random()*3; const d=Math.hypot(P.x-this.HATCH.x,P.z-this.HATCH.z), k=clamp(1-d/60,.15,1); THUD(.55*k); if(Math.random()<.5) GROWL(.1*k); if(k>.5) FX.shake(.3*k,.03*k); } }; TICK.push(bang);
    const seat=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.4,12),PICK); seat.position.set(cs.x,.7,cs.z); WORLD.add(seat);
    STORY.once(30,10.5,3,()=>toast('VEGA — R-1 해치 변형 12 퍼센트. 서두르십시오.',3000));
    await STORY.at(seat,'함장석 — R-1 분리','함교로 — 함장석에서 R-1 을 분리한다',{range:2.6});
    S.phase='cut'; P.free=false; goal(''); await camTo({x:cs.x,z:cs.z+.1,yaw:0,pitch:.02,eye:1.22},1); P.look=true;
    await TALK.say([VGC('웜홀 경계. 자동 조종으로 진입합니다. 선체 응력이 올라갑니다.'),{...I('…들어간다.'),fx:()=>{ AUDIO.hum(1.6,34); FX.shake(1.5,.03); }}]);
    this.morse(false); return this.wormhole(); },

  /* ---------- ④ 웜홀 속 : 밖에서 본 1호 · 뱃머리의 R-1 → 분리 ---------- */
  // 바깥 장면 : 1호 겉 (ship_ext · 1호 안은 비운다) — tunnel 이면 웜홀 터널 · 아니면 목성 곁
  async outside(tunnel){ STALK.stop(); TRACK.stop(); DREAD.off(); if(typeof FLICKER!=='undefined') FLICKER.stop(); this.morse(false);
    const [hull,r1]=await Promise.all([loadGLB('ship_ext'),tunnel?loadGLB('r1_ext'):null]);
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
    // 그것 : R-1 꽁무니(해치) 안쪽에 — 분리되면 드러난다
    const b=await BEAST.spawn({at:{x:0,z:0},face:0,clip:'battle'}); R.add(b.wrap); b.wrap.position.set(0,1.05,-10.4); b.wrap.rotation.set(-.25,Math.PI,0);      // 해치를 뚫고 나와 R-1 등 위에 매달린다 b.wrap.visible=false; b.mode='idle'; b.duct=true;
    // 카메라 : 뱃머리 앞 비스듬히에서 R-1 과 1호를 · 터널 고리가 그 뒤에서 흐른다 (터널 중심을 시선 쪽으로) · 떨린다
    const C0=new THREE.Vector3(-20,8,zf-30), L0=new THREE.Vector3(0,-1,zf-8), Cp=C0.clone(), Lp=L0.clone(); let sh=.04, t=0; SKY.U.C.value.copy(L0.clone().sub(C0).normalize());
    this.cam(c=>{ t+=.016; c.position.copy(Cp).add(new THREE.Vector3((Math.random()-.5)*sh,(Math.random()-.5)*sh,0)); c.lookAt(Lp); c.rotation.z+=Math.sin(t*.7)*.02; });
    stamp('하위헌스 1호 · 웜홀 속','2091.08 · 귀환'); await fade(false,1400);
    const rum=setInterval(()=>{ AUDIO.noise(.6,.05,0,300); if(Math.random()<.4) THUD(.25); },900);
    await TALK.say([VGC('웜홀 진입. 선체 응력 70 퍼센트.'),{...VGC('R-1 해치 파손! 저것이 연결 통로로 나오려 합니다!'),fx:()=>{ THUD(.8); FX.shake(.5,.05); }},I('지금이야, VEGA —')]);
    // 분리 단추 : 내가 누른다
    const btn=FXEL('sepbtn'); btn.textContent='R-1 분리'; btn.classList.add('on'); toast(byDevice('[R-1 분리] 를 누르거나 Space','[R-1 분리] 를 눌러라'),4000);
    await new Promise(r=>{ const go=()=>{ btn.onclick=null; removeEventListener('keydown',kb,true); btn.classList.remove('on'); AUDIO.click(); r(); }, kb=e=>{ if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){ e.preventDefault(); e.stopPropagation(); go(); } }; btn.onclick=go; addEventListener('keydown',kb,true); });
    // 걸쇠가 풀린다 → 가스 → R-1 이 떨어져 나간다 · 그것이 꽁무니에 매달려 드러난다
    for(let i=0;i<4;i++) AUDIO.tone(180-i*20,.14,'square',.08,i*.12); AUDIO.noise(1.2,.3,0,1600); FX.shake(.8,.06); this.puff(G,new THREE.Vector3(0,0,zf-3.4));
    const v=new THREE.Vector3(-.3,-.5,.3), w=new THREE.Vector3(.02,.03,.05); let k=0, gone=false; b.wrap.visible=true; BEAST.play(b,'roar',{once:true});      // 1호는 계속 나아가고 R-1 은 뒤로 처지며 터널 벽 쪽(카메라 쪽 · 1호 반대편)으로 끌려간다
    const fly=dt=>{ if(gone) return; k+=dt; v.z+=dt*.6; v.x-=dt*(k<3?.5:k*2.4); v.y-=dt*(k<3?.3:k*.8); R.position.addScaledVector(v,dt); R.rotation.x+=w.x*dt*k; R.rotation.z+=w.z*dt*k; R.rotation.y+=w.y*dt; Lp.lerp(R.position.clone().add(new THREE.Vector3(0,0,-6)),Math.min(1,dt*1.5)); };
    TICK.push(fly); setTimeout(()=>{ BEAST.play(b,'battle'); },2400);
    await TALK.say([{...VGC('R-1 분리!'),auto:1400},{...I('…저기 — 꽁무니에.'),auto:1800},{...VGC('매달려 있습니다. …같이 끌려갑니다.'),auto:2200}]);
    await sleep(1500); sh=.02;
    // 터널 벽으로 : 번쩍 — 사라진다
    await until(()=>k>9||R.position.distanceTo(Cp)>300); const fl=this.flash(R.getWorldPosition(new THREE.Vector3())); AUDIO.tone(90,2,'sawtooth',.06,0,-50); AUDIO.noise(1.5,.12,0,900); R.visible=false; gone=true; TICK.splice(TICK.indexOf(fly),1); clearInterval(rum);
    await sleep(1600); WORLD.remove(fl);
    await TALK.say([VGC('R-1 신호 소실. …웜홀 벽 너머로 끌려갔습니다.'),{...VGC('18 Hz — 없습니다.'),fx:()=>{ for(let i=0;i<3;i++) AUDIO.tone(1200,.05,'sine',.03,i*.35); }},I('…끝났다.')]);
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
    const {G,hb}=await this.outside(false); MUSIC.play('space',{fade:3});
    // 1부와 같은 구도 : 목성이 화면 한쪽을 채우고, 그 앞을 1호가 지난다
    const C=new THREE.Vector3(-34,14,hb.min.z-46), Lk=new THREE.Vector3(30,-4,hb.max.z-10); let t=0;
    this.cam(c=>{ t+=.016; c.position.copy(C).add(new THREE.Vector3(Math.sin(t*.05)*6,0,t*.6)); c.lookAt(Lk); });
    stamp('하위헌스 1호 · 목성 곁','2091.08 · 태양계'); const fe=$('#fade'); await fade(false,2600); fe.style.background='';
    await TALK.say([VGC('웜홀 통과. …태양계입니다.'),I('…목성.'),VGC('출발할 때와 같은 자리입니다. 계산대로입니다.'),I('…1호가 집에 왔다.')]);
    // 휴스턴 : 잡음 너머로
    AUDIO.noise(2.2,.06,0,1800,'bandpass'); await sleep(1600);
    await TALK.say([RAD('다니엘','…여기는 휴스턴. 웜홀 출구에서 하위헌스 1호 식별 부호를 잡았다. 1호, 응답하라. 누구든… 응답하라.'),
      I('…휴스턴, 여기는 크리스. 1호를 몰고 나왔다.'),RAD('마야','크리스…! 살아 있었구나. 1호 대원들은? 레아는?'),I('…아무도. 나 혼자야.'),RAD('마야','……'),
      I('마야. 1호가 보낸 MAYDAY 는 사람이 보낸 게 아니었어. 기록을 전부 가지고 간다. HUY-217 e 에는 — 다시는 가면 안 돼.'),RAD('마야','…알았어. 무슨 일이 있었든, 일단 돌아와. 집으로.'),
      RAD('다니엘','그런데 선배. 제 R-1 은요?'),I('…미안. 웜홀에 두고 왔어.'),RAD('다니엘','…돌아오시면 길게 설명해 주세요.')]);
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
