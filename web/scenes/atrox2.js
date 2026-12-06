/* ============================================================
   2부 함교 (4.34 · 2026-12-03 사용자) — 깜빡이는 불 · 중앙 컴퓨터 · 색 픽셀 로그인 · 1호의 기록 · CCTV 영상 넷
   ① 1호의 불 (FLICKER · LIGHTS) : 비상 전력으로 켜져 있지만 고장 난 건물처럼 수시로 깜빡인다 — 손전등 없이 권총만 든다
      → 애벌레를 다 없앤 뒤 성체가 배전을 끊는다 (LIGHTS.blackout) → 그때부터 손전등 (원자로를 살리면 불이 돌아온다)
   ② 함교 왼쪽 벽 항법석 = 중앙 컴퓨터 : VEGA 칩을 꽂는다 → 옛 항법 AI 'ARGO' 포맷 (0 → 100 %) → 본체 로그인
   ③ 로그인 : 청 · 백 · 황 · 적 네 색 픽셀 화면 + 힌트 <카펠라 - 베텔게우스 - 시리우스 - 나오스>
      별의 색 = 황 · 적 · 백 · 청 → 그 색 픽셀만 읽으면 H · Y · H · S → 암호 HYHS
   ④ 바탕 화면 : 탐사 일지 · 후보 행성 · 승무원 · 통신 기록 · CCTV 기록(영상 넷 — 1호 안을 진짜로 비춘다 : 사람 · 애벌레 · 성체 모델)
   ⑤ 영상 넷을 다 보면 VEGA 전환 완료 → 선내 생체 반응 다섯 (유충) → 미션 : 기관실 · 원자로 (part2.js mission · scenes/reactor.js)
   ============================================================ */
'use strict';

/* ---------------- ① 고장 난 형광등 : 빛마다 따로 깜빡이고 · 가끔 배 전체가 휘청인다 ---------------- */
const FLICKER={on:false,hold:false,g:1,ev:0,evEnd:0,sw:0,clk:0,h0:.2,
  start(){ this.on=true; this.hold=false; LIGHTPOOL.mod=l=>this.mod(l); if(!this.fn) this.fn=dt=>this.tick(dt); if(!TICK.includes(this.fn)) TICK.push(this.fn); this.ev=S.t+3+Math.random()*4; },
  stop(){ this.on=false; this.g=1; LIGHTPOOL.mod=null; const i=TICK.indexOf(this.fn); if(i>=0) TICK.splice(i,1); },
  // 빛 하나 : 셋에 하나꼴로 '나쁜 등' — 자주 떨며 꺼졌다 켜진다 · 나머지도 가끔 한 번씩 깜빡
  mod(l){ if(this.hold) return CCTV.k; const t=S.t, u=l.userData; let f=u.fk;
    if(!f) f=u.fk={bad:Math.random()<.34,next:t+.5+Math.random()*6,end:0,sw:0,v:1};
    if(!f.end&&t>f.next) f.end=t+(f.bad?.25+Math.random()*1.2:.06+Math.random()*.14);
    if(f.end){ if(t>f.end){ f.end=0; f.v=1; f.next=t+(f.bad?1.2+Math.random()*4.5:7+Math.random()*16); }
      else if(t>f.sw){ f.sw=t+.025+Math.random()*.11; f.v=Math.random()<.55?.02+Math.random()*.18:.65+Math.random()*.35; this.click(.5); } }
    return f.v*this.g; },
  click(v){ if(S.t<this.clk) return; this.clk=S.t+.07+Math.random()*.12; AUDIO.tone(70+Math.random()*60,.035,'square',.006*v+.004); },
  // 배 전체 : 몇 초마다 전압이 출렁인다 (모든 등이 함께 떨고 · 웅 하는 소리)
  tick(dt){ if(!this.on||this.hold) return; const t=S.t;
    if(t>this.ev&&!this.evEnd){ this.evEnd=t+.25+Math.random()*1.1; AUDIO.noise(.5,.035,0,160); AUDIO.tone(58,.6,'sawtooth',.018); }
    if(this.evEnd){ if(t>this.evEnd){ this.evEnd=0; this.ev=t+6+Math.random()*10; }
      else if(t>this.sw){ this.sw=t+.04+Math.random()*.1; this.g=Math.random()<.5?.08+Math.random()*.3:.7+Math.random()*.3; this.click(1); } }
    else this.g=lerp(this.g,.94+.06*Math.sin(t*37)*Math.sin(t*5.3),Math.min(1,dt*10));
    if(SHIP.hemi) SHIP.hemi.intensity=this.h0*(.35+.65*this.g); } };

/* 불 상태 : 비상등(깜빡임 · 권총만) → 정전(손전등) → 원자로(불 돌아옴) — S.flags.dark · power 로 정한다 */
const LIGHTS={
  apply(){ const f=S.flags, el=()=>$('#torch');
    if(f.power){ FLICKER.stop(); GAME.lightsOn(); GUN.setLamp(true,true); return; }
    if(f.dark){ FLICKER.stop(); STORY.dark(true); SHIP.dim=.8; if(SHIP.hemi) SHIP.hemi.intensity=.035; el()&&el().classList.add('deep'); GUN.setLamp(true,true); return; }
    STORY.dark(false); el()&&el().classList.remove('deep'); SHIP.dim=.66; FLICKER.h0=.2; if(SHIP.hemi) SHIP.hemi.intensity=.2; GUN.setLamp(false,true); FLICKER.start(); },
  // 성체가 배전을 끊는다 : 등이 미친 듯 떨다가 → 하나씩 → 완전히 꺼진다 → 왼손이 손전등을 꺼내 켠다
  async blackout(){ const f=S.flags; S.phase='cut'; P.free=false; goal('');
    GROWL(.06); await sleep(900); THUD(.5); FX.shake(.5,.03); AUDIO.noise(1.4,.12,0,300);
    FLICKER.hold=false; let k=0; const crazy=dt=>{ k+=dt; FLICKER.g=Math.random()<.5?Math.random()*.25:.5+Math.random()*.5; if(k>1.9) FLICKER.g*=Math.max(0,1-(k-1.9)*1.6); }; TICK.push(crazy);
    for(let i=0;i<6;i++){ AUDIO.tone(60+i*12,.12,'square',.03,i*.3); } await sleep(2500); TICK.splice(TICK.indexOf(crazy),1);
    AUDIO.tone(140,.9,'sawtooth',.06,0,-120); f.dark=true; FLICKER.stop(); STORY.dark(true); SHIP.dim=.8; if(SHIP.hemi) SHIP.hemi.intensity=.035; $('#torch').classList.add('deep'); GUN.setLamp(false,true); renderer.toneMappingExposure*=.4;
    await sleep(1300);
    await TALK.say([I('…불이 나갔다.'),VG('1호 비상 전력 차단. 배전반 하나가 끊겼습니다. 고장이 아닙니다 — 누군가 뜯었습니다.'),I('…누군가.')]);
    AUDIO.click(); await sleep(150); GUN.setLamp(true); AUDIO.tone(2400,.03,'square',.05,.35); setTimeout(()=>STORY.torch(1),380); await sleep(900);
    await TALK.say([I('손전등. …이제 이것뿐이다.')]); S.phase='play'; P.free=true; } };

/* ---------------- 함교 중앙 컴퓨터 · 기록 · 영상 ---------------- */
const VGC=t=>({who:'VEGA',ch:'1호 중앙 컴퓨터',kind:'vega',t});
const CORE={
  // 항법석 (왼쪽 벽 · 큰 화면 scr_nav) 앞 책상 위의 본체 · 칩 슬롯
  UNIT:{x:-4.62,z:-2.62}, SEAT:{x:-3.75,z:-3.3}, PASS:'HYHS',
  // CCTV 카메라 자리 (함교 CAM-01 은 지금 부서진 채 매달려 있다)
  CAM1:{x:-4.86,y:3.25,z:5.3},
  cv(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; },
  tex(c){ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; },
  font:(w,s)=>w+' '+s+'px "IBM Plex Sans KR","Noto Sans KR",sans-serif',
  mono:(w,s)=>w+' '+s+'px "IBM Plex Mono",monospace',
  // 바닥에서 아래로 쏘아 맞는 면 (책상 윗면 높이)
  topAt(x,z,y0=1.4){ const rc=new THREE.Raycaster(new THREE.Vector3(x,y0,z),new THREE.Vector3(0,-1,0),0,y0); const hit=rc.intersectObjects(SHIP.rooms.bridge.objs,true).find(h=>h.object.visible&&h.object.material!==PICK); return hit?hit.point.y:.78; },
  screen(k,c){ const it=SHIP.rooms.bridge.items[k]; if(!it) return null; let m=null; it.traverse(o=>{ if(!m&&o.isMesh) m=o; }); if(!m) return null; const t=this.tex(c); t.flipY=true;
    // 모니터 화면 면 : 그림을 바꿔 끼운다 (화면 면의 UV 를 몰라도 보이게 · 판을 앞에 하나 덧댄다)
    const bb=new THREE.Box3().setFromObject(m), sz=bb.getSize(new THREE.Vector3()), ce=bb.getCenter(new THREE.Vector3()), east=ce.x>0;
    const p=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(sz.z,.4)*.94,Math.max(sz.y,.3)*.9),new THREE.MeshBasicMaterial({map:t,toneMapped:false})); p.position.set(east?bb.min.x-.012:bb.max.x+.012,ce.y,ce.z); p.rotation.y=east?-Math.PI/2:Math.PI/2; WORLD.add(p); return {p,t,c}; },
  navCV(st){ const c=this.navC||(this.navC=this.cv(512,288)), g=c.getContext('2d'); g.fillStyle='#04070a'; g.fillRect(0,0,512,288); g.textAlign='center';
    if(st==='off'){ g.fillStyle='#ff9d3a'; g.font=this.mono(500,26); g.fillText('HELIOS · ARGO',256,120); g.fillStyle='#5b6670'; g.font=this.font(400,20); g.fillText('외부 코어 슬롯 대기',256,162); }
    else if(st==='on'){ g.fillStyle='#7fd8ff'; g.font=this.mono(500,26); g.fillText('VEGA-7 코어 감지',256,120); g.fillStyle='#ffb347'; g.font=this.font(400,20); g.fillText('ARGO 포맷 필요 · 본체 로그인',256,162); }
    else { g.fillStyle='#7fd8ff'; g.font=this.mono(500,30); g.fillText('VEGA',256,128); g.font=this.font(400,20); g.fillStyle='#9fb4c4'; g.fillText('1호 중앙 계통',256,166); }
    if(this.nav) this.nav.t.needsUpdate=true; return c; },
  // 통신석 화면 : 지금도 자동 반복 송신 대기 중 (넷째 영상에서 이 화면에 모스 부호가 찍힌다)
  commsCV(code,blink){ const c=this.comC||(this.comC=this.cv(512,288)), g=c.getContext('2d'); g.fillStyle='#030806'; g.fillRect(0,0,512,288);
    g.fillStyle='#64ff9a'; g.textAlign='left'; g.font=this.mono(500,20); g.fillText('TX · 비상 주파수 406 MHz',24,40);
    g.font=this.mono(500,34); g.fillText(code||'',24,140);
    g.font=this.mono(400,18); g.fillStyle='#3f8f5e'; g.fillText(code===undefined?'자동 반복 송신 · 다음 송신 02:14:09':'수동 입력 중',24,236);
    if(blink){ g.fillStyle='#64ff9a'; g.fillRect(24+g.measureText('').width,150,16,4); }
    if(this.com) this.com.t.needsUpdate=true; return c; },

  /* 함교 준비 (1호를 불러올 때 · ATROX.setup 다음) */
  async setup(){ const f=S.flags, U=this.UNIT, y=this.topAt(U.x,U.z);
    // 본체 : 책상 위 작은 상자 · 칩 슬롯 (꽂히면 하늘색)
    const box=new THREE.Mesh(new THREE.BoxGeometry(.34,.13,.26),new THREE.MeshStandardMaterial({color:0x2b3138,metalness:.6,roughness:.45})); box.position.set(U.x,y+.065,U.z); WORLD.add(box);
    this.slot=new THREE.Mesh(new THREE.BoxGeometry(.012,.025,.1),new THREE.MeshBasicMaterial({color:f.coreIn?0x7fd8ff:0x14181c,toneMapped:false})); this.slot.position.set(U.x+.172,y+.075,U.z); WORLD.add(this.slot);
    const lab=this.cv(256,64), lg=lab.getContext('2d'); lg.fillStyle='#2b3138'; lg.fillRect(0,0,256,64); lg.fillStyle='#ffb347'; lg.font=this.mono(500,26); lg.textAlign='center'; lg.fillText('HELIOS CORE',128,42);
    const tag=new THREE.Mesh(new THREE.PlaneGeometry(.2,.05),new THREE.MeshBasicMaterial({map:this.tex(lab),toneMapped:false})); tag.position.set(U.x+.171,y+.1,U.z); tag.rotation.y=Math.PI/2; WORLD.add(tag);
    this.unitY=y; this.pickU=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,1.3),PICK); this.pickU.position.set(U.x+.2,y+.3,U.z-.3); WORLD.add(this.pickU);
    this.nav=this.screen('scr_nav',this.navCV(f.vega?'vega':f.coreIn?'on':'off')); this.com=this.screen('scr_comms',this.commsCV());
    // 부서진 CCTV (CAM-01) : 벽에서 뜯겨 전선에 매달려 있다 · 가끔 불꽃
    { const c=this.CAM1, g=new THREE.Group(), dark=new THREE.MeshStandardMaterial({color:0x1d2227,metalness:.5,roughness:.5}), body=new THREE.Mesh(new THREE.BoxGeometry(.16,.13,.3),dark), lens=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.06,14),new THREE.MeshStandardMaterial({color:0x050607,metalness:.9,roughness:.2}));
      lens.rotation.x=Math.PI/2; lens.position.z=.17; body.add(lens); const crack=new THREE.Mesh(new THREE.CircleGeometry(.045,10),new THREE.MeshBasicMaterial({color:0x2a3138})); crack.position.z=.201; body.add(crack);
      const mount=new THREE.Mesh(new THREE.BoxGeometry(.04,.16,.12),dark); mount.position.set(c.x,c.y+.1,c.z); WORLD.add(mount);
      const wire=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.42,6),new THREE.MeshStandardMaterial({color:0x111111})); wire.position.set(c.x+.06,c.y-.12,c.z+.02); wire.rotation.z=.3; WORLD.add(wire);
      body.position.set(c.x+.14,c.y-.36,c.z+.05); body.rotation.set(1.1,.6,.5); g.add(body); WORLD.add(g); this.camMesh=body; this.camParts=[g,mount,wire];
      // 벽에 긁힌 세 줄
      const sc=this.cv(128,128), sg=sc.getContext('2d'); sg.strokeStyle='rgba(20,10,8,.85)'; sg.lineWidth=7; sg.lineCap='round'; for(let i=0;i<3;i++){ sg.beginPath(); sg.moveTo(30+i*26,10); sg.quadraticCurveTo(44+i*26,64,34+i*28,118); sg.stroke(); }
      const scr=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:this.tex(sc),transparent:true,depthWrite:false})); scr.position.set(c.x+.13,c.y-.05,c.z+.02); scr.rotation.y=Math.PI/2; WORLD.add(scr);
      let sp=2; TICK.push(dt=>{ sp-=dt; if(sp>0||SHIP.zoneAt(P.x,P.z)!=='bridge') return; sp=2.5+Math.random()*5; const p=new THREE.Vector3(); mount.getWorldPosition(p); p.y-=.05; const l=new THREE.PointLight(0x9fd0ff,2.2,2.2,2); l.position.copy(p); WORLD.add(l); AUDIO.noise(.08,.03,0,5000,'highpass'); setTimeout(()=>WORLD.remove(l),70+Math.random()*60); });
      this.camPick=new THREE.Mesh(new THREE.BoxGeometry(.7,.8,.7),PICK); this.camPick.position.set(c.x+.25,c.y-.2,c.z); WORLD.add(this.camPick);
      interact(this.camPick,'살펴본다 · 부서진 카메라',()=>toast(f.vega?'CAM-01. …저것이 부순 카메라.':'함교 CCTV. 벽에서 뜯겨 전선에 매달려 있다. 렌즈가 깨졌다.',2600),{range:3.4}); }
    interact(this.pickU,'중앙 컴퓨터',()=>this.sit(),{range:2.6,enabled:()=>f.coreIn&&!f.vega&&!this.busy}); },

  /* ② 칩 꽂기 → 컴퓨터 앞에 앉는다 (bridgeIn 이 부른다) — 영상 넷을 다 보면 끝 */
  async run(){ const f=S.flags; SAVE.at('core'); GAME.save(1.5,6.5,Math.PI);
    if(!f.coreIn){ goal('함교 중앙 컴퓨터에 VEGA 칩을 꽂는다 — 왼쪽 벽 항법석');
      await new Promise(res=>{ const it=interact(this.pickU,'꽂는다 · VEGA 코어 칩',async()=>{ if(f.coreIn) return; INTER.splice(INTER.indexOf(it),1); await this.insert(); res(); },{range:2.6,enabled:()=>!f.coreIn}); }); }
    else await this.sit();
    goal('중앙 컴퓨터 — 1호에 무슨 일이 있었는지 확인한다'); await until(()=>f.vega); },
  async insert(){ const f=S.flags, U=this.UNIT, y=this.unitY; S.phase='cut'; P.free=false; goal('');
    await camTo({x:this.SEAT.x,z:U.z+.05,yaw:Math.PI/2,pitch:-.42,eye:1.45},.9); const h=HANDS.left('pinch'), p=new THREE.Vector3(U.x+.2,y+.075,U.z);
    await HANDS.enter(h,WORLD,p.clone().add(HANDS.mx(new THREE.Vector3(.22,.04,.12))),new THREE.Vector3(-1,0,0),.6); await HANDS.to(h,p,new THREE.Vector3(-1,0,0),.35); AUDIO.tone(1500,.04,'square',.05); AUDIO.noise(.12,.12,0,2400); await sleep(250); HANDS.pose(h,'open',.15); await HANDS.exit(h,.45);
    f.coreIn=true; this.slot.material.color.setHex(0x7fd8ff); this.navCV('on'); AUDIO.tone(220,.6,'sine',.05,0,600); await sleep(600);
    await TALK.say([I('…들어갔다. 화면이 켜진다.')]); return this.sit(); },
  async sit(){ if(this.busy) return; this.busy=true; const f=S.flags; S.phase='cut'; P.free=false; goal('');
    await camTo({x:this.SEAT.x,z:this.SEAT.z,yaw:Math.PI/2,pitch:-.06,eye:1.3},.8); P.look=true;
    const r=await PC.open(); P.look=false; await camTo({eye:1.66,pitch:0},.5); this.busy=false;
    if(r==='done') return this.vegaOn();
    S.phase='play'; P.free=true; goal('중앙 컴퓨터 — 1호에 무슨 일이 있었는지 확인한다'); },
  // ⑤ VEGA 전환 완료 : 목소리가 돌아온다 → 선내 생체 반응
  async vegaOn(){ const f=S.flags; f.vega=true; this.navCV('vega'); AUDIO.tone(660,.1,'sine',.06); AUDIO.tone(990,.16,'sine',.06,.12); await sleep(700);
    // 4.43 사용자 : 크고 작은 것 구분 없이 '다섯' — 영상 속 그것(성체)은 원자로 열에 가려 아직 잡히지 않는다 (원자로를 켜면 드러난다 · part2.js reveal)
    await TALK.say([VGC('…크리스. 들립니까.'),I('VEGA!'),VGC('1호 중앙 계통 전환 완료. 이제 이 배 전체가 제 눈이고 귀입니다.'),VGC('영상, 저도 보았습니다. MAYDAY 를 보낸 것은 사람이 아니었습니다.'),I('…우릴 불러들인 거야. 여기로.'),
      {...VGC('선내 생체 반응을 훑습니다.'),fx:()=>{ for(let i=0;i<5;i++) AUDIO.tone(1200,.05,'sine',.04,i*.35); }},VGC('반응 다섯.'),
      VGC('영상에서 보셨지요. 그것은 대원들의 가슴에 알을 남겼습니다. 몇은 아직 시신 속에서 자라고, 몇은 이미 빠져나와 덕트를 기어 다닙니다.'),I('…유충.'),
      VGC('1호를 움직이려면 원자로를 다시 켜야 합니다. 기관실의 비상 노심 큐브를 노심 점화 소켓에 넣으면 됩니다.'),VGC('가는 길에 덮쳐 올 겁니다. 세 번 물리면 버티지 못합니다. 권총 에너지는 충분합니다.'),I('…알았어. 기관실로 간다.')]);
    S.phase='play'; P.free=true; } };

/* ---------------- 색 픽셀 로그인 그림 : 청 · 백 · 황 · 적 ---------------- */
const PIX={W:64,H:40,
  COL:{b:'#4b8dff',w:'#eef1f4',y:'#ffd23d',r:'#ff4a3d'}, NAME:{b:'청',w:'백',y:'황',r:'적'},
  // 글자 획 (격자 칸 좌표) — 옆 글자와 반쯤 겹치게 놓는다 : 청 S · 황 H · 적 Y · 백 H (화면 순서는 답의 순서가 아니다 — 순서는 힌트의 별 색으로)
  LET:[['b','S',[2,6,18,28]],['y','H',[13,4,18,31]],['r','Y',[29,6,20,31]],['w','H',[43,4,19,30]]], LW:3.6,
  rng(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; },
  mask(ch,[x,y,w,h]){ const c=document.createElement('canvas'); c.width=this.W; c.height=this.H; const g=c.getContext('2d'), L=this.LW; g.strokeStyle='#fff'; g.lineWidth=L; g.lineCap='square'; g.lineJoin='miter'; g.beginPath();
    const X=x+L/2, R=x+w-L/2, T=y+L/2, B=y+h-L/2, M=y+h/2;
    if(ch==='H'){ g.moveTo(X,T); g.lineTo(X,B); g.moveTo(R,T); g.lineTo(R,B); g.moveTo(X,M); g.lineTo(R,M); }
    if(ch==='Y'){ const cx=x+w/2, cy=y+h*.5; g.moveTo(X,T); g.lineTo(cx,cy); g.lineTo(R,T); g.moveTo(cx,cy); g.lineTo(cx,B); }
    if(ch==='S'){ g.moveTo(R,T); g.lineTo(X,T); g.lineTo(X,M); g.lineTo(R,M); g.lineTo(R,B); g.lineTo(X,B); }
    g.stroke(); const d=g.getImageData(0,0,this.W,this.H).data, m=new Uint8Array(this.W*this.H); for(let i=0;i<m.length;i++) m[i]=d[i*4+3]>110?1:0; return m; },
  // 4.41 사용자 : 글자가 한눈에 보이면 안 된다 — 배경과 섞여 '알파벳인가…?' 싶게, 그 색만 골라 볼 때 읽히도록
  //   네 색이 화면 전체에 얼룩덜룩 섞인 위장 무늬 (색마다 크고 작은 구름 + 글자와 같은 굵기의 가짜 획 조각들)
  //   글자 획은 띄엄띄엄 끊기고 세기도 구름과 비슷하다 · 밝기를 고르게 눌러(등휘도) 밝기 차이로는 글자가 떠오르지 않는다 — 색으로만
  FW:160, FH:100, // 4.43 사용자 : 카펠라(황) H 가 거의 안 보였다 — 황색 구름을 줄이고(BK) 황색 글자를 세게(LG)
  BK:{y:.4}, LG:{y:1.9},
  K:{let:1.15,cut:.7,blob:45,ampB:.38,fake:7,ampF:.85,pow:1.7,flat:.8,lum:.42,bloom:.14,scan:.16,sat:1.2},
  blur(a,W,H,r){ let s=a, t=new Float32Array(W*H); const n=2*r+1;
    for(let k=0;k<3;k++){ const o=new Float32Array(W*H);
      for(let y=0;y<H;y++){ let acc=0; for(let x=-r;x<=r;x++) acc+=s[y*W+Math.min(W-1,Math.max(0,x))]; for(let x=0;x<W;x++){ t[y*W+x]=acc/n; acc+=s[y*W+Math.min(W-1,x+r+1)]-s[y*W+Math.max(0,x-r)]; } }
      for(let x=0;x<W;x++){ let acc=0; for(let y=-r;y<=r;y++) acc+=t[Math.min(H-1,Math.max(0,y))*W+x]; for(let y=0;y<H;y++){ o[y*W+x]=acc/n; acc+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]; } }
      s=o; }
    return s; },
  // 획을 그린다 : 글자(ch) 또는 가짜 조각(segs = [[x1,y1,x2,y2],…] · 64×40 격자)
  stroke(ch,[x,y,w,h],segs){ const W=this.FW, H=this.FH, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'), L=this.LW*.8; g.scale(W/this.W,H/this.H);
    g.strokeStyle='#fff'; g.lineWidth=L; g.lineCap='round'; g.lineJoin='round'; g.beginPath();
    const X=x+L/2, R=x+w-L/2, T=y+L/2, B=y+h-L/2, M=y+h/2;
    if(ch==='H'){ g.moveTo(X,T); g.lineTo(X,B); g.moveTo(R,T); g.lineTo(R,B); g.moveTo(X,M); g.lineTo(R,M); }
    if(ch==='Y'){ const cx=x+w/2, cy=y+h*.5; g.moveTo(X,T); g.lineTo(cx,cy); g.lineTo(R,T); g.moveTo(cx,cy); g.lineTo(cx,B); }
    if(ch==='S'){ g.moveTo(R,T); g.lineTo(X,T); g.lineTo(X,M); g.lineTo(R,M); g.lineTo(R,B); g.lineTo(X,B); }
    if(segs) for(const [a,b,c2,d] of segs){ g.moveTo(a,b); g.lineTo(c2,d); }
    g.stroke(); const d=g.getImageData(0,0,W,H).data, m=new Float32Array(W*H); for(let i=0;i<m.length;i++) m[i]=d[i*4+3]/255; return m; },
  field(){ if(this._f) return this._f; const W=this.FW, H=this.FH, R=this.rng(441), F={}, K=this.K, keys=Object.keys(this.COL);
    for(const k of keys) F[k]=new Float32Array(W*H);
    // 위장 구름 : 색마다 크고 작은 얼룩 — 네 색이 어디서나 비슷한 세기로 섞인다
    for(const k of keys){ const f=F[k]; for(let n=0;n<K.blob;n++){ const cx=R()*W, cy=R()*H, sg=3+R()*R()*16, amp=K.ampB*(this.BK[k]||1)*(.4+R()*.8), q=1/(2*sg*sg), r=Math.ceil(sg*3);
      for(let y=Math.max(0,cy-r|0);y<Math.min(H,cy+r);y++) for(let x=Math.max(0,cx-r|0);x<Math.min(W,cx+r);x++){ const dx=x-cx, dy=y-cy; f[y*W+x]+=amp*Math.exp(-(dx*dx+dy*dy)*q); } } }
    // 가짜 획 조각 : 글자와 같은 굵기의 곧은 · 꺾인 토막 (색마다) → 어디서나 '획 같은 것' 이 보인다
    for(const k of keys){ const segs=[]; for(let n=0;n<K.fake;n++){ const x=2+R()*58, y=3+R()*32, len=5+R()*11, hor=R()<.5; segs.push(hor?[x,y,Math.min(62,x+len),y]:[x,y,x,Math.min(38,y+len)]); if(R()<.35){ const e=segs[segs.length-1]; segs.push(hor?[e[2],e[3],e[2],Math.min(38,e[3]+len*.6)]:[e[2],e[3],Math.min(62,e[2]+len*.6),e[3]]); } }
      const m=this.blur(this.stroke('',[0,0,0,0],segs),W,H,1); for(let i=0;i<W*H;i++) F[k][i]+=m[i]*K.ampF*(.6+.4*R()); }
    // 진짜 글자 : 띄엄띄엄 끊긴 획 (부드러운 잡음으로 군데군데 지운다)
    for(const [c,ch,box] of this.LET){ const m=this.blur(this.stroke(ch,box),W,H,1), cut=new Float32Array(W*H); for(let i=0;i<W*H;i++) cut[i]=R(); const cn=this.blur(cut,W,H,3);
      for(let i=0;i<W*H;i++){ const keep=Math.min(1,Math.max(0,(cn[i]-.5)*14+.5+K.cut-.5)); F[c][i]+=m[i]*K.let*(this.LG[c]||1)*(.35+.65*keep); } }
    return this._f=F; },
  draw(c){ const W=this.FW, H=this.FH, F=this.field(), K=this.K, sm=document.createElement('canvas'); sm.width=W; sm.height=H; const g=sm.getContext('2d'), im=g.createImageData(W,H), D=im.data;
    const C=Object.entries(this.COL).map(([k,hx])=>[F[k],[1,3,5].map(j=>parseInt(hx.slice(j,j+2),16)/255)]);
    for(let i=0;i<W*H;i++){ let r=0, gg=0, b=0, sw=1e-4;
      for(const [f,col] of C){ const w=Math.pow(Math.max(0,f[i]),K.pow); r+=w*col[0]; gg+=w*col[1]; b+=w*col[2]; sw+=w; }
      r/=sw; gg/=sw; b/=sw; const L0=.3*r+.59*gg+.11*b+1e-3, sc=1+(K.lum/L0-1)*K.flat;      // 밝기를 고르게 — 색만 다르다
      r*=sc; gg*=sc; b*=sc; const L=.3*r+.59*gg+.11*b, st=K.sat;
      D[i*4]=255*Math.min(1,L+(r-L)*st); D[i*4+1]=255*Math.min(1,L+(gg-L)*st); D[i*4+2]=255*Math.min(1,L+(b-L)*st); D[i*4+3]=255; }
    g.putImageData(im,0,0);
    const G=c.getContext('2d'); G.globalCompositeOperation='source-over'; G.globalAlpha=1; G.imageSmoothingEnabled=true; G.imageSmoothingQuality='high'; G.drawImage(sm,0,0,c.width,c.height);
    const tiny=document.createElement('canvas'); tiny.width=W/4; tiny.height=H/4; const tg=tiny.getContext('2d'); tg.imageSmoothingEnabled=true; tg.drawImage(sm,0,0,tiny.width,tiny.height);
    G.globalCompositeOperation='lighter'; G.globalAlpha=K.bloom; G.drawImage(tiny,0,0,c.width,c.height);
    G.globalCompositeOperation='source-over'; G.globalAlpha=1; G.fillStyle='rgba(0,0,0,'+K.scan+')'; for(let y=0;y<c.height;y+=3) G.fillRect(0,y,c.width,1); } };

/* ---------------- 중앙 컴퓨터 화면 (HELIOS) ---------------- */
const PC={
  el:null, res:null, seen:{},
  ui(){ if(this.el) return this.el; const e=document.createElement('div'); e.id='pc'; e.innerHTML=`
    <div class="mon"><div class="scr">
      <section class="fmt"><p class="os">HELIOS OS 4.2 · HUYGENS-1 CENTRAL</p><div class="fbody"><div class="log"></div><div class="bar"><i></i></div><p class="pct">0 %</p><div class="go"></div></div></section>
      <section class="login"><div class="lt"><p class="os">HELIOS · 본체 로그인</p><div class="who"><span class="av">L</span><span><b>레아</b><small>선장 · 1호 관리자</small></span></div>
        <div class="pixwrap"><canvas width="640" height="400"></canvas></div>
        <p class="hint">로그인 힌트 : &lt;카펠라 - 베텔게우스 - 시리우스 - 나오스&gt;</p></div>
        <div class="rt"><p class="lab">암호 · 네 글자</p><div class="slots"><i></i><i></i><i></i><i></i></div><p class="msg"></p><div class="kb"></div><button class="enter">로그인</button></div></section>
      <section class="desk"><div class="icons"></div><div class="win"><p class="wh"><span class="wt"></span><button class="wx" aria-label="창 닫기">✕</button></p><div class="wb"></div></div>
        <div class="task"><span class="os">HELIOS</span><span class="tt">레아 · 선장</span><span class="vg">VEGA 설치 <b>0</b> %<i><u></u></i></span></div><div class="modal"></div></section>
    </div><button class="off">자리에서 일어난다 ✕</button></div>
    <div class="cctv"><p class="ct"><span class="rec">● REC</span><span class="cam"></span><span class="ts"></span></p><canvas class="noise" width="160" height="90"></canvas><div class="crack"></div><p class="cb"><span class="cf"></span><span class="nosig">NO SIGNAL</span></p></div>`;
    document.body.appendChild(e); this.el=e;
    e.querySelector('.off').onclick=()=>{ if(e.dataset.m==='video'||this.lockOff) return; AUDIO.click(); this.close('close'); };
    // 로그인 자판 (QWERTY)
    const kb=e.querySelector('.kb'); ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫'].forEach(r=>{ const row=document.createElement('div'); [...r].forEach(ch=>{ const b=document.createElement('button'); b.textContent=ch; b.onclick=()=>this.key(ch); row.appendChild(b); }); kb.appendChild(row); });
    e.querySelector('.enter').onclick=()=>this.login();
    e.querySelector('.wx').onclick=()=>{ AUDIO.click(); this.shut(); };
    addEventListener('keydown',ev=>{ if(!this.res||e.dataset.m!=='login') return; if(/^Key[A-Z]$/.test(ev.code)){ this.key(ev.code[3]); ev.preventDefault(); } else if(ev.code==='Backspace'){ this.key('⌫'); ev.preventDefault(); } else if(ev.code==='Enter'){ this.login(); ev.preventDefault(); } },true);
    return e; },
  mode(m){ this.el.dataset.m=m; },
  open(){ const e=this.ui(), f=S.flags; document.body.classList.add('pcon'); requestAnimationFrame(()=>e.classList.add('on'));
    return new Promise(res=>{ this.res=res; if(!f.argo) this.format(); else if(!f.login) this.loginUI(); else this.desk(); }); },
  close(r){ const e=this.el; e.classList.remove('on'); document.body.classList.remove('pcon'); const res=this.res; this.res=null; setTimeout(()=>res&&res(r),350); },

  /* ARGO 포맷 : 0 → 100 % (중간에 옛 AI 의 마지막 말) */
  async format(){ const e=this.el, f=S.flags; this.mode('fmt'); const log=e.querySelector('.log'), bar=e.querySelector('.bar i'), pct=e.querySelector('.pct'), go=e.querySelector('.go'); log.innerHTML=''; bar.style.width='0'; pct.textContent='0 %'; go.innerHTML='';
    const line=(t,c='')=>{ const p=document.createElement('p'); p.className=c; p.textContent=t; log.appendChild(p); log.scrollTop=log.scrollHeight; AUDIO.tick(); };
    line('외부 AI 코어 감지 — VEGA-7 · 하위헌스 2호 / 구조정 R-1'); await sleep(500);
    line('충돌 : 항법 AI ARGO 가 중앙 계통을 쥐고 있습니다.','warn'); await sleep(400); line('VEGA 를 설치하려면 ARGO 를 지워야 합니다.');
    go.innerHTML='<button>ARGO 포맷 시작</button>'; await new Promise(r=>go.querySelector('button').onclick=()=>{ AUDIO.click(); go.innerHTML=''; r(); });
    this.lockOff=true;
    const S2=[[3,'ARGO 기억 영역 지우는 중…'],[11,'항법 기록 1,204 건 삭제'],[22,'관측 자료 · 별 목록 정리'],[29,'ARGO> 접근 거부. 승인되지 않은 코어입니다.','argo'],[33,'선장 권한으로 강제 진행'],[45,'착륙 좌표 HUY-217 e 삭제'],[56,'ARGO> …당신은 누구입니까. 사람입니까.','argo'],
      [63,'ARGO> 경고. 생물 격리 규약 7번 위반.','argo'],[70,'ARGO> 이 배를 지구로 데려가지 마ㅅ—','argo'],[71,'■■■■■■ 응답 없음','warn'],[84,'음성 모듈 · 학습 자료 삭제'],[97,'마무리 중…']];
    let p=0, i=0; while(p<100){ const stall=p>=96&&p<99?380:p>=70&&p<72?900:0; await sleep(110+stall+Math.random()*120); p=Math.min(100,p+(p>=96?1:1+Math.random()*2.2)); bar.style.width=p+'%'; pct.textContent=Math.floor(p)+' %';
      while(i<S2.length&&p>=S2[i][0]){ line(S2[i][1],S2[i][2]||''); if(S2[i][2]==='argo') AUDIO.tone(300,.18,'sawtooth',.03,0,-120); i++; } }
    AUDIO.tone(660,.1,'sine',.06); AUDIO.tone(990,.14,'sine',.06,.1); line('ARGO 삭제 완료 · VEGA 설치를 시작합니다','ok'); line('설치하려면 본체 로그인이 필요합니다'); f.argo=true; this.lockOff=false;
    go.innerHTML='<button>로그인</button>'; await new Promise(r=>go.querySelector('button').onclick=()=>{ AUDIO.click(); r(); }); this.loginUI(); },

  /* 로그인 : 네 색 픽셀 + 힌트 → HYHS */
  loginUI(){ const e=this.el; this.mode('login'); this.pw=''; this.slots(); e.querySelector('.msg').textContent=''; PIX.draw(e.querySelector('.pixwrap canvas')); },
  slots(){ this.el.querySelectorAll('.slots i').forEach((s,i)=>s.textContent=this.pw[i]||''); },
  key(ch){ if(this.el.dataset.m!=='login'||this.okd) return; AUDIO.tick(); const m=this.el.querySelector('.msg'); m.textContent=''; this.el.querySelector('.login').classList.remove('bad'); if(ch==='⌫') this.pw=this.pw.slice(0,-1); else if(this.pw.length<4) this.pw+=ch; this.slots(); },
  login(){ const e=this.el, m=e.querySelector('.msg'); if(this.okd) return; if(this.pw.length<4){ m.textContent='네 글자를 넣자'; return; }
    if(this.pw===CORE.PASS){ this.okd=true; AUDIO.tone(880,.12,'sine',.08); AUDIO.tone(1320,.16,'sine',.07,.1); m.textContent='로그인 — 환영합니다, 레아 선장'; m.className='msg ok'; S.flags.login=true; setTimeout(()=>{ this.okd=false; m.className='msg'; this.desk(); },1300); return; }
    AUDIO.tone(180,.25,'square',.05); m.textContent='암호가 틀렸습니다'; const l=e.querySelector('.login'); l.classList.remove('bad'); void l.offsetWidth; l.classList.add('bad'); this.pw=''; setTimeout(()=>this.slots(),300); },

  /* 바탕 화면 */
  ICONS:[['log','탐사 일지','doc'],['planets','후보 행성','planet'],['crew','승무원','crew'],['comms','통신 기록','ant'],['cctv','CCTV 기록','cam']],
  GLYPH:{doc:'<path d="M14 6h16l8 8v28H14z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M30 6v8h8M19 22h14M19 28h14M19 34h9" stroke="currentColor" stroke-width="2.4" fill="none"/>',
    planet:'<circle cx="26" cy="25" r="11" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="26" cy="25" rx="20" ry="6" transform="rotate(-18 26 25)" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    crew:'<circle cx="19" cy="18" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="34" cy="20" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 40c1-8 6-12 11-12s10 4 11 12M28 39c1-6 3-9 6-9s6 3 7 9" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    ant:'<path d="M26 22v20M18 42h16M15 12a14 14 0 0 1 22 0M19 16a8 8 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="26" cy="21" r="2.6" fill="currentColor"/>',
    cam:'<rect x="9" y="15" width="24" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M33 21l10-5v16l-10-5z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="15" cy="20" r="2" fill="#ff4a3d"/>'},
  desk(){ const e=this.el, f=S.flags; this.mode('desk'); const ic=e.querySelector('.icons'); ic.innerHTML='';
    this.ICONS.forEach(([k,t,g])=>{ const b=document.createElement('button'); b.className='ic'+(k==='cctv'&&!this.seen.log?' lock':'')+(this.seen[k]?' seen':''); b.innerHTML=`<svg viewBox="0 0 52 48" aria-hidden="true">${this.GLYPH[g]}</svg><span>${t}</span>`; b.onclick=()=>{ AUDIO.click(); this.file(k); }; ic.appendChild(b); });
    this.shut(); this.meter(); },
  meter(){ const n=[1,2,3,4].filter(i=>this.seen['v'+i]).length, v=S.flags.vega?100:Math.min(96,18+(this.seen.log?10:0)+n*17); const b=this.el.querySelector('.vg'); b.querySelector('b').textContent=v; b.querySelector('u').style.width=v+'%'; },
  shut(){ this.el.querySelector('.win').classList.remove('on'); },
  win(t,html,cls=''){ const w=this.el.querySelector('.win'); w.className='win on '+cls; w.querySelector('.wt').textContent=t; const b=w.querySelector('.wb'); b.innerHTML=html; b.scrollTop=0; return b; },
  file(k){ const T=FILES;
    if(k==='cctv'&&!this.seen.log){ toast('탐사 일지부터 — 무슨 일이 있었는지 순서대로',2400); return; }
    this.seen[k]=true; this.el.querySelectorAll('.ic').forEach((b,i)=>{ const kk=this.ICONS[i][0]; b.classList.toggle('seen',!!this.seen[kk]); b.classList.toggle('lock',kk==='cctv'&&!this.seen.log); }); this.meter();
    if(k==='log') return this.win('탐사 일지 — 하위헌스 1호 · 선장 레아',T.log());
    if(k==='planets') return this.win('후보 행성 — HUY-217 계',T.planets(),'wide');
    if(k==='crew') return this.win('승무원 — 하위헌스 1호 (12명)',T.crew());
    if(k==='comms') return this.win('통신 기록 — 송신',T.comms());
    if(k==='cctv'){ const b=this.win('CCTV 기록',T.cctv(this.seen)); b.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{ AUDIO.click(); this.play(+x.dataset.v); }); } },
  // 영상 보기 : 화면이 CCTV 로 바뀐다 (1호 안을 그 카메라 자리에서 진짜로 그린다)
  async play(i){ const e=this.el; this.mode('video'); e.classList.add('vid'); await CCTV.run(i); e.classList.remove('vid'); this.seen['v'+i]=true; this.desk(); this.file('cctv');
    if([1,2,3,4].every(n=>this.seen['v'+n])){ this.lockOff=true; await sleep(900); const md=e.querySelector('.modal'); md.innerHTML='<div><p class="mh">VEGA 설치 완료</p><p>1호 중앙 계통이 VEGA 로 넘어갔습니다.</p><button>확인</button></div>'; md.classList.add('on');
      const v=e.querySelector('.vg'); v.querySelector('b').textContent=100; v.querySelector('u').style.width='100%'; AUDIO.tone(523,.12,'sine',.06); AUDIO.tone(784,.18,'sine',.06,.12);
      await new Promise(r=>md.querySelector('button').onclick=()=>{ AUDIO.click(); r(); }); md.classList.remove('on'); this.lockOff=false; this.close('done'); } } };

/* ---------------- 파일 내용 ---------------- */
const FILES={
  log(){ const E=[
    ['임무 188일','HUY-217 계 도착. 태양과 비슷한 노란 별(G형) 둘레에서 행성 후보 다섯을 찾았다. 이름은 별 이름 뒤에, 발견한 차례대로 b 부터 붙인다 — HUY-217 b, c, d, e, f.'],
    ['임무 196일','넷을 지웠다. b 는 별에 너무 가까워 낮 기온이 400 °C 를 넘는다. c 는 두꺼운 이산화 탄소 대기가 열을 가둔 금성 같은 행성. d 는 수소 대기로 덮인 작은 가스 행성. f 는 생명 가능 지대 바깥의 얼음 행성.'],
    ['임무 199일','남은 것은 e. 별에서 알맞은 거리 — 물이 액체로 있을 수 있는 생명 가능 지대 한가운데. 지구보다 조금 크다. 그리고 대기에서 믿기 어려운 것을 보았다. (후보 행성 파일)'],
    ['임무 201일','착륙선 하강. 탐사대 넷 — 알바레스(지질), 키무라(의무), 하스(조종), 응우옌(생물). 검붉은 숲처럼 보이는 지대 가장자리, 동굴 입구 곁에 내렸다.'],
    ['임무 202일','7분 동안 교신이 끊겼다. 다시 들린 것은 하스의 비명. 동굴 안에서 무언가가 알바레스를 덮쳤다 — 얼굴에 달라붙어 있다가, 떨어져 어둠 속으로 사라졌다고 한다. 셋이 알바레스를 메고 뛰었다. 응우옌은 돌아오지 못했다. 착륙선을 그대로 띄웠고, 우리는 궤도를 떠났다.'],
    ['임무 203일','알바레스가 깨어났다. 목에 가는 상처뿐, 열도 없다. 키무라는 검사가 모두 정상이라고 했다. 연구실 침대에서 지켜보기로 한다. …다행이다. 정말 다행이다.'],
    ['임무 205일','이 뒤의 일은 글로 쓸 수가 없다. 연구실 CCTV 를 보라.'],
    ['임무 238일','남은 사람 셋. 함교 비상 봉쇄 프로토콜을 걸었다. 이제 함교는 내 선장 출입증 없이는 누구도 열지 못한다. 동면 구역 C 로 간다.']];
    return '<div class="log">'+E.map(([d,t])=>`<article><p class="d">${d}</p><p>${t}</p></article>`).join('')+'</div>'; },
  planets(){ const R=[['b','0.6','3.1 일','약 430 °C','너무 뜨겁다 · 대기 없음','x'],['c','1.9','11.4 일','약 380 °C','두꺼운 CO₂ 대기 · 온실 효과','x'],['d','2.6','27.9 일','약 −60 °C','수소 대기 · 작은 가스 행성','x'],['e','1.3','41.6 일','약 15 °C','생명 가능 지대 · 바다','o'],['f','0.9','96 일','약 −80 °C','얼음 행성','x']];
    const tb='<table><thead><tr><th>행성</th><th>반지름<small>지구 = 1</small></th><th>공전 주기</th><th>표면 온도<small>추정</small></th><th>판단</th></tr></thead><tbody>'+R.map(r=>`<tr class="${r[5]}"><td>HUY-217 <b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')+'</tbody></table>';
    // e 의 대기 투과 스펙트럼 (빛이 대기를 지날 때 기체마다 특정 빛을 먹는다 → 골짜기) + 표면 반사 (700 nm 근처 레드 에지)
    const sp=`<svg viewBox="0 0 520 190" class="spec" role="img" aria-label="HUY-217 e 스펙트럼"><rect x="40" y="14" width="460" height="140" fill="none" stroke="#2d3842"/>
      <path d="M40 40 L95 40 L102 92 L110 40 L178 40 L186 70 L192 40 L262 41 L268 104 L274 41 L332 42 L340 78 L348 42 L420 44 L428 96 L436 44 L500 46" fill="none" stroke="#ffb347" stroke-width="2.2"/>
      <path d="M40 140 L230 136 L262 132 L276 84 L300 72 L500 70" fill="none" stroke="#7fd8ff" stroke-width="2.2" stroke-dasharray="6 4"/>
      <g font-size="12" fill="#c9d3da" font-family="IBM Plex Sans KR"><text x="92" y="108">O₃</text><text x="178" y="86">H₂O</text><text x="240" y="104">O₂</text><text x="330" y="94">CO₂</text><text x="420" y="112">CH₄</text><text x="300" y="64" fill="#7fd8ff">레드 에지</text></g>
      <g font-size="11" fill="#7c8a95" font-family="IBM Plex Mono"><text x="40" y="172">0.4</text><text x="262" y="172">0.7</text><text x="470" y="172">2.0 μm</text></g></svg>`;
    const ev='<ol class="ev"><li><b>산소(O₂)와 메테인(CH₄)이 함께 있다.</b> 두 기체는 만나면 서로 반응해 사라진다. 그런데도 둘 다 계속 있다면, 무언가가 끊임없이 만들고 있다는 뜻 — 지구에서는 생물이 그 일을 한다.</li><li><b>오존(O₃)과 수증기(H₂O).</b> 산소가 많은 대기 위층에 오존이 생기고, 바다에서 올라온 수증기가 보인다.</li><li><b>레드 에지.</b> 땅에서 반사된 빛이 붉은빛과 적외선 사이(700 nm 근처)에서 갑자기 밝아진다. 지구의 식물 잎(엽록소)이 만드는 모양과 같다.</li><li><b>계절에 따라 숨을 쉰다.</b> 반 바퀴 공전하는 동안 이산화 탄소가 줄었다 늘었다 — 숲이 여름에 빨아들이고 겨울에 내놓는 것처럼.</li></ol>';
    return tb+'<h3>HUY-217 e — 생명 신호</h3>'+sp+'<p class="cap">주황 : 대기를 지나온 빛 (골짜기 = 그 기체가 먹은 빛) · 하늘색 점선 : 땅에서 반사된 빛</p>'+ev; },
  crew(){ const C=[['레아','선장','사망 · 동면 구역 C'],['J. 카터','항법사','생체 신호 없음'],['E. 라르센','부조종사','생체 신호 없음'],['토마스 하스','조종사','생체 신호 없음'],['미하일 소콜로프','기관사','생체 신호 없음'],['박서윤','기관 보조','생체 신호 없음'],['나오미 키무라','의무관','생체 신호 없음'],['이준호','통신사','생체 신호 없음'],['R. 알바레스','지질학자','사망 · 임무 205일'],['린 응우옌','생물학자','실종 · HUY-217 e'],['한도윤','과학관','생체 신호 없음'],['M. 오코예','보안 담당','생체 신호 없음']];
    return '<ul class="crew">'+C.map(([n,r,s])=>`<li><b>${n}</b><span>${r}</span><em class="${/실종/.test(s)?'mis':''}">${s}</em></li>`).join('')+'</ul>'; },
  comms(){ const R=[['임무 199일 18:20','지구 보고 — HUY-217 e 생명 신호','이준호','응답 없음'],['임무 202일 06:41','비상 보고 — 탐사대 습격 · 궤도 이탈','레아','응답 없음'],['임무 236일 11:02','구조 요청 — 선내 미확인 생물','레아','응답 없음'],
      ['임무 241일 23:58','수동 송신 · 모스 부호 · MAYDAY','—','—'],['임무 242일 ~','자동 반복 · 모스 부호 · MAYDAY (6시간마다)','—','—'],['사흘 전','자동 반복 · 모스 부호 · MAYDAY','—','—']];
    return '<table class="com"><thead><tr><th>시각</th><th>내용</th><th>보낸 사람</th><th>결과</th></tr></thead><tbody>'+R.map(r=>`<tr${r[2]==='—'?' class="x"':''}><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')+'</tbody></table><p class="cap">임무 241일 뒤로 보낸 사람 칸이 비어 있다. 그날 함교에는 아무도 없었다.</p>'; },
  cctv(seen){ return '<div class="vids">'+CCTV.V.map((v,i)=>`<button data-v="${i+1}" class="${seen['v'+(i+1)]?'seen':''}"><span class="th"><span>${v.cam}</span><i>▶</i></span><span class="vt"><b>${i+1}. ${v.title}</b><small>${v.when}</small>${seen['v'+(i+1)]?'<em>봤음</em>':''}</span></button>`).join('')+'</div>'; } };

/* ---------------- CCTV 영상 : 그 카메라 자리에서 1호 안을 진짜로 그린다 (사람 · 애벌레 · 성체 모델) ---------------- */
const CCTV={k:1,
  V:[{cam:'CAM-07 · 연구실',title:'연구실',when:'임무 205일 03:12'},{cam:'CAM-02 · 식당 / CAM-05 · 복도',title:'식당 · 중앙 복도',when:'임무 214일 · 226일'},
     {cam:'CAM-11 · 동면 구역 C',title:'동면 구역 C',when:'임무 239일 04:40'},{cam:'CAM-01 · 함교 통신석',title:'함교 통신석',when:'임무 241일 23:58'}],
  async run(i){ this.enter(); try{ await this['v'+i](); } catch(err){ console.error(err); } finally{ await this.noise(700); this.exit(); } },
  enter(){ const e=PC.el.querySelector('.cctv'); this.e=e; this.act=[]; this.k=1; FLICKER.hold=true; LIGHTPOOL.mod=()=>this.k;
    if(GUN.held){ this.gv=GUN.held.visible; GUN.held.visible=false; } this.pr=renderer.getPixelRatio(); renderer.setPixelRatio(Math.max(.4,this.pr*.55)); renderer.domElement.classList.add('cctvc');
    this.fov=camera.fov; this.hid=[]; (GAME.gore||[]).forEach(o=>{ if(o.visible){ o.visible=false; this.hid.push(o); } }); const hr=SHIP.rooms.horror&&SHIP.rooms.horror.root.parent; if(hr&&hr.visible){ hr.visible=false; this.hid.push(hr); }
    this.torch=STORY.tk; STORY.torch(0); this.lit=[SHIP.dim,SHIP.hemi&&SHIP.hemi.intensity]; SHIP.dim=.85; if(SHIP.hemi) SHIP.hemi.intensity=.45;      /* 4.43 사용자 : 영상이 너무 어두워 괴물이 뭘 하는지 안 보였다 — 감시 카메라 적외선처럼 밝게 */ this.shakeA=0; e.querySelector('.nosig').classList.remove('on'); e.querySelector('.crack').classList.remove('on'); this.noiseLoop(); },
  exit(){ this.act.forEach(a=>{ if(a.kind==='p') PEOPLE.remove(a.o); else if(a.kind==='b') BEAST.remove(a.o); else if(a.kind==='l'){ const l=a.o; l.state='dead'; l.wrap.parent&&l.wrap.parent.remove(l.wrap); const i=LARVA.list.indexOf(l); if(i>=0) LARVA.list.splice(i,1); const j=GUN.targets.indexOf(a.t); if(j>=0) GUN.targets.splice(j,1); } else if(a.kind==='o') a.o.parent&&a.o.parent.remove(a.o); });
    this.act=[]; this.fill=null; window.camHook=null; SHIP.view=null; camera.fov=this.fov; camera.updateProjectionMatrix(); renderer.setPixelRatio(this.pr); renderer.domElement.classList.remove('cctvc'); if(GUN.held) GUN.held.visible=this.gv!==false;
    this.hid.forEach(o=>o.visible=true); this.hid=[]; SHIP.dim=this.lit[0]; if(SHIP.hemi) SHIP.hemi.intensity=this.lit[1]; FLICKER.hold=false; LIGHTPOOL.mod=FLICKER.on?l=>FLICKER.mod(l):null; STORY.torch(this.torch||0); this.k=1; this.stopNoise=true; },
  // 카메라 자리 : 천장 구석에서 내려다본다 (조금씩 흔들 수 있다 — shakeA)
  cam(view,label,ts,[x,y,z],[tx,ty,tz],fov=64){ SHIP.view=view; camera.fov=fov; camera.updateProjectionMatrix(); if(!this.fill) this.fill=this.thing(new THREE.PointLight(0xdfe8ff,2,14,1.3)); this.fill.position.set(x,y-.4,z);      /* 4.43 : 카메라 옆 보조등 */ const q=new THREE.Vector3(tx,ty,tz), j=new THREE.Vector3();
    window.camHook=()=>{ camera.position.set(x,y,z); camera.lookAt(q); if(this.shakeA>0){ j.set(Math.random()-.5,Math.random()-.5,0).multiplyScalar(this.shakeA); camera.rotateX(j.y*.2); camera.rotateY(j.x*.2); camera.rotateZ(j.x*.3); } if(this.roll) camera.rotateZ(this.roll); };
    const e=this.e; e.querySelector('.cam').textContent=label; const sp=ts.lastIndexOf(' '), d=ts.slice(0,sp), [h,m]=ts.slice(sp+1).split(':').map(Number); this.t0=performance.now(); this.base=h*3600+m*60+Math.floor(Math.random()*40);
    const tk=()=>{ if(!this.e||this.stopNoise) return; const s=this.base+Math.floor((performance.now()-this.t0)/1000), hh=String(Math.floor(s/3600)%24).padStart(2,'0'), mm=String(Math.floor(s/60)%60).padStart(2,'0'), ss=String(s%60).padStart(2,'0'); e.querySelector('.ts').textContent=d+' '+hh+':'+mm+':'+ss; e.querySelector('.cf').textContent=PC.cur||''; };
    clearInterval(this.ti); this.ti=setInterval(tk,250); tk(); },
  // 지지직 : 영상 사이 · 끝 (화면 전체를 노이즈로)
  noiseLoop(){ this.stopNoise=false; const c=this.e.querySelector('.noise'), g=c.getContext('2d'), im=g.createImageData(160,90); const f=()=>{ if(this.stopNoise){ clearInterval(this.ti); return; } const d=im.data; for(let i=0;i<d.length;i+=4){ const v=Math.random()*255|0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; } g.putImageData(im,0,0); setTimeout(f,60); }; f(); },
  async noise(ms,sig=false){ const n=this.e.querySelector('.noise'); n.classList.add('on'); AUDIO.noise(ms/1000,.09,0,3800); if(sig) this.e.querySelector('.nosig').classList.add('on'); await sleep(ms); n.classList.remove('on'); },
  person(kind,x,z,yaw,o={}){ return PEOPLE.spawn({kind,name:'',at:{x,z,yaw},...o}).then(p=>{ p.watch=false; p.pick.visible=false; this.act.push({kind:'p',o:p}); return p; }); },
  beast(x,z,face,clip='idle',s=1){ return BEAST.spawn({at:{x,z},face,clip}).then(b=>{ b.wrap.scale.setScalar(s); this.act.push({kind:'b',o:b}); return b; }); },
  async larva(x,z,y){ const l=await LARVA.spawn(x,z,y); this.act.push({kind:'l',o:l,t:GUN.targets[GUN.targets.length-1]}); l.state='video'; return l; },
  thing(o){ WORLD.add(o); this.act.push({kind:'o',o}); return o; },
  lplay(l,k,{once=false,speed=1}={}){ const a=l.A[k]; if(!a) return; a.timeScale=speed; a.reset(); a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity); a.clampWhenFinished=once; a.play(); if(l.cur&&l.cur!==a) l.cur.crossFadeTo(a,.15,false); l.cur=a; },
  // 움직이기 : 시간 동안 f(k)
  over(d,f){ return new Promise(res=>{ let t=0; const fn=dt=>{ t+=dt; const k=Math.min(1,t/d); f(k); if(k>=1){ TICK.splice(TICK.indexOf(fn),1); res(); } }; TICK.push(fn); }); },
  // 불이 한순간 나간다 (그 사이에 무언가가 나타난다)
  async dip(ms){ const h=SHIP.hemi, h0=h&&h.intensity; if(h) h.intensity=.03; setTimeout(()=>{ if(h) h.intensity=h0; },ms); this.k=.03; AUDIO.tone(60,.12,'square',.03); await sleep(ms); this.k=1; AUDIO.tone(90,.05,'square',.03); },

  /* 1 · 연구실 : 알바레스의 가슴에서 — 애벌레는 환기구로 */
  async v1(){ PC.cur='CAM-07_연구실_205.mp4'; const bd=await loadGLB('bed'), [bx,bz]=freeSpot(34.6,3.2,{r:1,y1:.05,y2:1.4}), bed=bd.clone(true); bed.scale.setScalar(.01); bed.position.set(bx,floorAt(bx,bz),bz); this.thing(bed);
    const top=.62, vic=await this.person('seojun',bx,bz,0,{pose:'lie'}), w=vic.wrap; vic.sleep=false; w.rotation.order='YXZ'; w.rotation.set(-Math.PI/2,Math.PI/2,0); w.position.set(bx+.95,top,bz);
    const med=await this.person('daniel',bx-.2,bz+1.15,Math.PI); med.mood='nervous';
    // 4.34 점검 : 처음 자리(유리 칸막이 너머 · 벽 환기구)는 기둥과 수납장에 가려 침대가 손톱만 했다 → 침대 발치 위 천장 모서리 · 바닥 환기구
    const G={x:35.0,z:4.75}, vent=this.vent(G);
    this.cam('lab','CAM-07 · 연구실','임무 205일 03:12',[35.3,2.95,6.4],[34.5,.35,2.9],62);
    await sleep(2600); PEOPLE.walk(med,[[bx+1.5,bz+2.6],[37.43,7.6]],1.2); await sleep(3200);
    // 경련
    let sh=0; const shake=dt=>{ sh+=dt; const a=Math.min(1,sh/4)*.045; w.position.y=top+Math.abs(Math.sin(S.t*31))*a; w.rotation.z=Math.sin(S.t*27)*a*.8; }; TICK.push(shake); AUDIO.noise(1.2,.05,0,500);
    await sleep(3600); const chest=new THREE.Vector3(bx-.3,top+.25,bz);
    BLOOD.spray(chest,26,2.6); SFX.play('burst',{at:chest}); await sleep(420); BLOOD.spray(chest,40,3.2); const fl=new THREE.PointLight(0xff2010,6,5,1.6); fl.position.copy(chest); this.thing(fl); setTimeout(()=>fl.intensity=0,160);
    TICK.splice(TICK.indexOf(shake),1); w.position.y=top; w.rotation.z=0;
    const l=await this.larva(chest.x,chest.z,chest.y-.08); l.wrap.scale.setScalar(.25); l.wrap.rotation.y=-Math.PI/2; this.lplay(l,'bite',{once:true});
    await this.over(1.3,k=>l.wrap.scale.setScalar(.25+k*.4)); await sleep(500);
    // 침대에서 바닥으로 → 환기구로
    this.lplay(l,'crawl',{speed:1.5}); const fy=.065, p0=l.wrap.position.clone(), p1=new THREE.Vector3(bx+.35,fy,bz+.95), vp=new THREE.Vector3(G.x,fy,G.z-.32);
    await this.over(.8,k=>{ l.wrap.position.lerpVectors(p0,p1,k); l.wrap.position.y=p0.y+(p1.y-p0.y)*k*k; l.wrap.rotation.y=Math.atan2(p1.x-p0.x,p1.z-p0.z); });
    l.wrap.rotation.y=Math.atan2(vp.x-p1.x,vp.z-p1.z); SFX.play('larva_hiss',{at:p1});
    await this.over(Math.max(1.2,p1.distanceTo(vp)/1.8),k=>l.wrap.position.lerpVectors(p1,vp,k));
    SFX.play('locker_open',{at:vp,vol:.7}); await this.over(.35,k=>vent.grille.rotation.x=-1.25*k);
    const vin=new THREE.Vector3(G.x,-.3,G.z); l.wrap.rotation.x=.6; await this.over(.8,k=>{ l.wrap.position.lerpVectors(vp,vin,k); l.wrap.scale.setScalar(.65*(1-k*.5)); }); l.wrap.visible=false;
    await sleep(2600); },
  // 연구실 바닥 환기구 (영상 1 에서 애벌레가 들어간 곳 — 영상이 끝나도 뚜껑이 들린 채 남는다)
  vent(V){ if(CCTV._vent) return CCTV._vent; const g=new THREE.Group(), gm=new THREE.MeshStandardMaterial({color:0x3a4048,metalness:.6,roughness:.5}), grille=new THREE.Group();
    const fr=new THREE.Mesh(new THREE.BoxGeometry(.6,.02,.44),new THREE.MeshStandardMaterial({color:0x22272d,metalness:.5,roughness:.6})); fr.position.y=-.008;
    const hole=new THREE.Mesh(new THREE.PlaneGeometry(.5,.34),new THREE.MeshBasicMaterial({color:0x000000})); hole.rotation.x=-Math.PI/2; hole.position.y=.004;
    // 창살 뚜껑 : 앞(남쪽) 모서리를 경첩으로 — rotation.x 를 음수로 하면 들린다
    for(let i=0;i<7;i++){ const sl=new THREE.Mesh(new THREE.BoxGeometry(.5,.018,.024),gm); sl.position.set(0,0,-.15+i*.05+.17); grille.add(sl); } grille.position.set(0,.014,-.17);
    g.add(fr,hole,grille); g.position.set(V.x,.065,V.z); WORLD.add(g); return CCTV._vent={g,grille}; },

  /* 2 · 식당 → 중앙 복도 : 자란 것이 하나씩 */
  async v2(){ PC.cur='CAM-02_식당_214.mp4';
    const a=await this.person('daniel',14.3,1.2,0); a.mood='nervous'; const b=await this.beast(15.6,-.4,-2.4,'idle',.62); b.wrap.visible=false;
    this.cam('deck','CAM-02 · 식당','임무 214일 21:40',[18.4,3.0,6.9],[14.4,.9,.8],62);
    await sleep(2600); SFX.play('beast_growl',{at:b.wrap.position,vol:.5}); await sleep(1400); a.wrap.rotation.y=Math.PI*.8; await sleep(1100);
    await this.dip(650); b.wrap.visible=true; b.wrap.rotation.y=Math.atan2(14.3-15.6,1.2+.4); AUDIO.tone(1400,.4,'sawtooth',.05,0,-900); a.mood='scared'; await sleep(900);
    BEAST.play(b,'swipe',{once:true,fade:.08}); SFX.play('beast_roar',{at:b.wrap.position,vol:.8}); await this.over(.35,k=>b.wrap.position.set(15.6+(14.6-15.6)*k,0,-.4+(.7+.4)*k)); a.mood='struggle';      /* 5.0 사용자 : CCTV 에서 사람 비명은 모두 뺀다 — 괴물 소리만 */
    await sleep(500); await this.dip(200); await sleep(200);
    await this.noise(500); BEAST.remove(b); PEOPLE.remove(a);
    PC.cur='CAM-05_복도_226.mp4';
    const r=await this.person('seojun',30.5,10.5,-Math.PI/2), c=await this.beast(24.5,10.5,Math.PI/2,'run',.82);
    this.cam('hall','CAM-05 · 중앙 복도','임무 226일 02:17',[47.5,2.3,11.3],[34,.9,10.4],58);
    PEOPLE.walk(r,[[44.5,10.5]],3.4); BEAST.go(c,43.2,10.5,{speed:4.6,clip:'run'}); await sleep(600); SFX.play('beast_roar',{at:c.wrap.position,vol:.6});
    { const t0=S.t; await until(()=>c.wrap.position.x>r.wrap.position.x-1.4||r.wrap.position.x>43.8||S.t-t0>8); }
    BEAST.stop(c); BEAST.play(c,'swipe',{once:true,fade:.06}); r.path=null; r.mood='struggle'; this.shakeA=.04; await sleep(380); await this.dip(260); this.shakeA=0;
    r.wrap.visible=false; c.wrap.rotation.y=Math.atan2(46.6-c.wrap.position.x,10.9-c.wrap.position.z); BEAST.play(c,'roar',{once:true}); await sleep(1600); },

  /* 3 · 동면 구역 C : 레아 */
  async v3(){ PC.cur='CAM-11_동면C_239.mp4';
    const le=await this.person('maya',26.6,.6,Math.PI); le.armed=true; le.mood='aim'; const b=await this.beast(25.0,-6.6,0,'idle',1); b.wrap.visible=false;
    this.cam('cryo','CAM-11 · 동면 구역 C','임무 239일 04:40',[28.35,3.05,1.2],[25.4,.9,-4.6],64);
    await sleep(900); le.mood=null; PEOPLE.walk(le,[[25.6,-1.8],[24.9,-3.9]],.75); { const t0=S.t; await until(()=>!le.path||S.t-t0>9); } le.path=null; le.wrap.rotation.y=0; le.mood='aim';
    await sleep(700); for(let i=0;i<2;i++){ le.kick=.15; SFX.play('shot',{at:le.wrap.position}); const f=new THREE.PointLight(0xffa060,4,6,1.6); f.position.set(25,1.4,-3.3); this.thing(f); setTimeout(()=>f.intensity=0,70); await sleep(650); }
    await sleep(1200); THUD(.15); await sleep(900);
    // 그 뒤 천장에서
    b.wrap.visible=true; b.wrap.rotation.y=0; BEAST.play(b,'jump',{once:true,fade:0}); SFX.play('beast_growl',{at:b.wrap.position,vol:.9}); await this.over(.45,k=>b.wrap.position.y=2.8*(1-k*k)); FX.shake(.2,.02);
    await sleep(500); le.mood='scared'; le.wrap.rotation.y=Math.PI; SFX.play('beast_growl',{at:b.wrap.position,vol:.8}); await sleep(300);
    BEAST.play(b,'swipe',{once:true,fade:.06}); SFX.play('beast_roar',{at:b.wrap.position}); await this.over(.3,k=>b.wrap.position.z=-6.6+1.2*k); le.mood='struggle'; this.shakeA=.03; await sleep(600);
    await this.dip(400); le.wrap.visible=false; this.shakeA=0; b.wrap.rotation.y=Math.PI*.15; BEAST.play(b,'eat'); await sleep(2400); },

  /* 4 · 함교 통신석 : 그것이 MAYDAY 를 친다 → 카메라를 본다 → 부순다 */
  async v4(){ PC.cur='CAM-01_함교_241.mp4'; const C=CORE.CAM1, cx=C.x+.3, cy=C.y-.05, cz=C.z;
    const b=await this.beast(3.75,-3.3,Math.PI/2,'eat',1); (CORE.camParts||[]).forEach(o=>{ if(o.visible){ o.visible=false; this.hid.push(o); } });
    this.cam('bridge','CAM-01 · 함교','임무 241일 23:58',[cx,cy,cz],[3.3,1.3,-3.2],62);
    CORE.commsCV(''); await sleep(1600);
    // 모스 : 한 글자씩 화면에 찍힌다 (MAYDAY)
    const W='MAYDAY'; let code=''; for(const ch of W){ const m=MORSE.C[ch]; for(const s of m){ code+=s; CORE.commsCV(code); AUDIO.tone(760,s==='.'?.09:.26,'sine',.05); await sleep(s==='.'?190:420); } code+=' '; CORE.commsCV(code); await sleep(380); }
    await sleep(1400); BEAST.play(b,'idle',{fade:.4}); await sleep(900);
    // 고개를 돌려 카메라를 본다
    const y0=b.wrap.rotation.y, y1=Math.atan2(cx-3.75,cz+3.3); await this.over(1.1,k=>b.wrap.rotation.y=y0+(y1-y0)*k*k*(3-2*k)); await sleep(1300);
    BEAST.play(b,'roar',{once:true,fade:.1}); SFX.play('beast_roar',{at:b.wrap.position}); await sleep(1400);
    BEAST.go(b,cx+1.3,cz-1.2,{speed:5.4,clip:'run'}); { const t0=S.t; await until(()=>!b.path||S.t-t0>4); } BEAST.stop(b);
    BEAST.play(b,'jump',{once:true,fade:.05}); await this.over(.35,k=>{ b.wrap.position.y=k*1.2; }); BEAST.play(b,'swipe',{once:true,fade:.05}); SFX.play('beast_roar',{at:b.wrap.position,rate:1.3}); this.shakeA=.09; await sleep(300);
    this.e.querySelector('.crack').classList.add('on'); AUDIO.noise(.3,.4,0,5000,'highpass'); this.roll=.9; this.shakeA=.03; await sleep(700); this.shakeA=0;
    CORE.commsCV(); await this.noise(1600,true); this.roll=0; }
};
