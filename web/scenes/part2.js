/* ============================================================
   2부 「Mayday_The Atrox」 (4.13 · atrox.html) — 1호를 찾고 나서 돌아가기까지
   시작 화면 = 노란 변광성 곁에서 도는 죽은 1호 → [1호로 간다] → 지난 이야기 → 제목 → ① 1호 앞 640 m 에서 직접 몰아 도킹 · 우주복 · 1호의 문 (scenes/flight.js · 4.16 에 1부에서 옮김) → 1호를 불러온다 → 에어록
   ② 1호 : 암흑 · 손전등 · 찢긴 시신 · 피 · 첫 목표 = 1호 선장 레아 문 찾기 (4.24 — 에어록 바닥의 선장 신분증 → 칩의 출입 기록) → ③ 동면 구역 C 의 생명 신호 = 넉 달 전에 숨진 레아의 몸 안 (생존자는 없다 — 4.23) → 가슴에서 애벌레 → 첫 사격
   ⑥ 함교 : 통신 기록 — MAYDAY 의 마지막 송신은 사흘 전. 그 신호를 보낸 것은 사람이 아니었다
   ④ 애벌레 사냥 (시신마다 하나) → ⑤ 기관실 원자로 재가동 · 시신을 먹던 성체 → 숨고 · 도망쳐 ⑥ 함교 → 1호를 몰고 웜홀로 (다음 이야기 : 사용자 지시 대기)
   1부(회의 → 발사 → 웜홀 → 1호를 찾기까지)는 scenes/part1.js (index.html)
   저장 지점 : 죽으면 그 자리부터 (GAME.cp) · 제작용 바로 가기 atrox.html?s=cockpit(도킹) · board · survivor · hunt · engine · bridge · stalk
   ============================================================ */
'use strict';
// 시신 (애벌레가 든 몸) : 자리 · 모델(a 벽에 기대 앉은 방호복 — 등이 모델의 −z · b · c 대원복 차림으로 쓰러진 몸) · 방향
//   4.7 사용자 : 천에 덮여 있으면 안 된다 (덮어 줄 여유가 없었다) → 대원복(Tripo 비행복 모델)을 칠해 쓰러진 그대로 보이게 · 얼굴은 어둡게 · 돌려서
const BODIES=[[22,10.6,'b',1.57],[45,10.5,'c',.3],[35.5,9.4,'a',0],[16.6,-3.2,'b',1],[29.4,5.2,'c',0],[41,3.6,'b',.5],[9,9.3,'a',0],[2,-1.2,'b',.8],[24,21,'c',2]];
// 시신 칠하기 : 방호복의 샛노랑 · 파랑 장갑을 빼고 때 · 피 · 찢김 / 천에는 번진 피 (몸 상자 안 비율 — WEAR)
const WEARS={
  a:{grime:[.4,.38,.34],desat:.86,matte:true,blobs:[[.5,.62,.8,.2,'b'],[.42,.5,.85,.16,'o'],[.62,.72,.8,.12,'t'],[.34,.62,.8,.1,'t'],[.55,.42,.9,.12,'w'],[.2,.4,.7,.13,'b'],[.8,.45,.7,.14,'o'],[.5,.9,.7,.12,'o'],[.68,.2,.85,.14,'b'],[.3,.15,.9,.1,'t']]},
  b:{grime:[.62,.58,.54],matte:true,blobs:[[.5,.5,1,.17,'b'],[.3,.55,1,.12,'o'],[.72,.48,1,.14,'b'],[.45,.3,1,.1,'t'],[.6,.7,1,.1,'t'],[.2,.4,.5,.12,'o'],[.85,.6,.5,.1,'o']]},
  c:{grime:[.56,.5,.47],matte:true,blobs:[[.55,.5,.9,.14,'w'],[.35,.45,.9,.14,'b'],[.7,.6,.9,.1,'o'],[.25,.7,.6,.1,'t']]}};
const CREW_WEAR={grime:[.4,.38,.35],desat:.5,matte:true,blobs:[[.5,.64,.85,.11,'b'],[.44,.52,.85,.09,'o'],[.57,.7,.82,.06,'t'],[.4,.42,.8,.06,'t'],[.5,.6,.15,.12,'b'],[.42,.48,.15,.09,'o'],[.58,.7,.15,.06,'t'],[.6,.3,.5,.07,'t'],[.38,.2,.5,.06,'o'],
  [.03,.56,.5,.06,'o'],[.97,.56,.5,.06,'b'],[.5,.93,.8,.07,'o'],[.5,.93,.2,.07,'o'],[.5,.8,.5,.08,'o']]};
const CREW=[['seojun','lie'],['daniel','prone'],['maya','prone'],['daniel','lie'],['seojun','prone'],['maya','prone'],['seojun','lie']];
const RAGS={a:[[.3,.27,.1],[.16,.17,.24],[.3,.3,.28]],b:[[.42,.4,.37],[.2,.22,.26]],c:[[.44,.4,.36],[.24,.24,.25]]};
// 레아 : 1호 선장 (4.24 · 예전엔 생물학자) — 1호 대원복이 찢어지고 · 말라붙은 피 · 젖은 피 · 손에 피 · 얼굴에 때 (몸 상자 안 비율)
const LEAH_WEAR={grime:[.5,.46,.42],desat:.45,matte:true,blobs:[[.5,.66,.82,.075,'b'],[.45,.56,.85,.06,'o'],[.58,.62,.85,.07,'t'],[.4,.7,.8,.06,'t'],[.5,.5,.85,.09,'o'],[.62,.45,.7,.06,'t'],[.4,.3,.8,.07,'t'],[.6,.2,.8,.06,'o'],[.42,.13,.85,.05,'t'],
  [.03,.56,.5,.06,'b'],[.97,.56,.5,.06,'b'],[.1,.56,.5,.06,'o'],[.9,.56,.5,.06,'o'],[.5,.92,.85,.05,'o'],[.56,.9,.9,.035,'b'],[.5,.8,.5,.09,'o'],[.5,.5,.2,.1,'o']]};

const GAME={part:2, cp:null,
  stages:['cockpit','board','lea','pass','core','hunt','power','engine','bridge','stalk','lure','wormhole','home'],
  // 시작 화면 : 변광성 곁에서 도는 죽은 1호를 밖에서 본다 (도킹 장면을 그대로 쓴다)
  async title(){ await FLIGHT.build(); const c=new THREE.Vector3(), G=FLIGHT.G; FLIGHT.rig.visible=false; const zf=FLIGHT.hb.min.z; let t=0; const lamp=new THREE.SpotLight(0xe8f0ff,1.1,260,.3,.7,1); WORLD.add(lamp,lamp.target);
    TICK.push(dt=>{ if(S.phase!=='title'){ lamp.intensity=0; return; } t+=dt; G.rotation.z+=dt*FLIGHT.W; c.set(62+Math.sin(t*.05)*8,14,zf-34); camera.position.copy(c); camera.lookAt(12,0,zf+58); lamp.position.copy(c); lamp.target.position.set(0,0,zf+30+Math.sin(t*.3)*24); }); },
  // [1호로 간다] : 지난 이야기 → 2부 제목 → 도킹 → 1호 에어록
  async begin(){ S.phase='cut'; document.body.classList.add('overfade'); await fade(true,1200); MUSIC.play('derelict',{fade:4}); prefetch(SHIP.list().map(l=>l[0]).concat('corpse_a','larva','beast')); SHIP.preload();      /* 4.41 : 지난 이야기(검은 글 화면) · 도킹 동안 1호 방들을 미리 풀고 셰이더까지 데워 둔다 — 2부로 나뉜 뒤 빠져 있어 1호에 들어갈 때 검은 화면이 길었다 */      // 도킹하는 동안 1호 안을 받아 둔다 (푸는 것은 들어갈 때)
    await this.recap([['2091년, 목성 곁','웜홀이 열렸다'],['너머로 떠난 하위헌스 1호','대원 열두 명 · 312일째 끊긴 교신 — 그리고 일곱 달 동안 되풀이된 신호, MAYDAY'],['외부 은하 NGC 3500','전파를 거슬러, 별빛으로 거리를 재어 — 1호를 찾았다'],['1인 구조정 R-1','돌아가는 길은 하나 — 1호를 깨워, 1호를 몰고']]);
    await card('2부','Mayday_The Atrox','',4200);
    document.body.classList.remove('overfade'); FLIGHT.rig.visible=true; return this.dock(); },
  async dock(){ SAVE.at('cockpit'); SHIP.preload(); await FLIGHT.run(); await this.ship(); FLIGHT.free(); GUN.held.visible=true; HELMET.on(true); return this.board(); },
  // 지난 이야기 : 검은 화면에 한 장면씩 (화면을 누르거나 Space 로 건너뛴다)
  recap(list){ const e=document.createElement('div'); e.id='recap'; e.innerHTML='<p class="k">지난 이야기</p><h2></h2><p class="s"></p><button>건너뛰기</button>'; document.body.appendChild(e); requestAnimationFrame(()=>e.classList.add('on'));
    return new Promise(res=>{ let i=-1, tm=0, over=false; const end=()=>{ if(over) return; over=true; clearTimeout(tm); removeEventListener('keydown',kb); e.classList.remove('on'); setTimeout(()=>{ e.remove(); res(); },700); };
      const step=()=>{ clearTimeout(tm); if(over) return; if(++i>=list.length) return end(); e.classList.remove('show'); setTimeout(()=>{ if(over) return; e.querySelector('h2').textContent=list[i][0]; e.querySelector('.s').textContent=list[i][1]; e.classList.add('show'); },350); tm=setTimeout(step,4200); };
      const kb=ev=>{ if(ev.code==='Space'||ev.code==='Enter') step(); }; addEventListener('keydown',kb); e.addEventListener('pointerdown',step); e.querySelector('button').addEventListener('pointerdown',ev=>{ ev.stopPropagation(); end(); }); step(); }); },
  // 바로 가기
  async jump(key){ const f=S.flags; S.phase='cut'; P.free=false;
    if(key==='cockpit') return this.dock();
    if(key==='survivor') key='lea';      // 4.33 : 동면 구역 C 의 생존자 장면은 없어졌다 → 레아를 찾는 탐색으로
    if(key==='wormhole') return A3.wormhole(); if(key==='home') return A3.home();      // 4.36 : 바깥 장면은 배를 싣지 않는다
    const at=['board','lea','pass','core','hunt','power','engine','bridge','stalk','lure'].indexOf(key);
    if(at>=1) Object.assign(f,{chip:true,lockSeen:true}); if(at>=2) Object.assign(f,{cryoOpen:true,leahFound:true,card:true}); if(at>=3) Object.assign(f,{swiped:true,bridgeOpen:true});
    if(at>=4) Object.assign(f,{coreIn:true,argo:true,login:true,vega:true}); if(at>=5) f.dark=true;      // 4.34 : 중앙 컴퓨터 · 정전(손전등)
    if(at>=6) Object.assign(f,{panelSeen:true,panelFixed:true,mods:['med','lab','lounge']});      // 4.36 : 배전반을 이었다
    await this.ship();
    if(key==='board') return this.board();
    fade(false,1200);
    if(key==='lea'){ warp(50.4,10.5,Math.PI/2); return this.explore(); }
    if(key==='pass'){ warp(4,10.5,Math.PI/2); return this.explore(); }
    if(key==='core'){ warp(0,6.4,0); S.phase='play'; P.free=true; return this.bridgeIn(); }
    if(key==='hunt'){ warp(27,7,Math.PI); return this.hunt(); }
    Object.assign(f,{hunted:true}); LARVA.on=false; LARVA.hosts.forEach(h=>h.done=true);
    if(key==='stalk'){ warp(27,7,Math.PI); return this.sandbox(); }
    if(key==='power'){ warp(36,10.5,Math.PI/2); return A3.power(); }
    if(key==='lure'){ Object.assign(f,{power:true,ambushed:true}); this.lightsOn(); return A3.voyage(); }
    if(key==='engine'){ warp(46,10.5,-Math.PI/2); return this.engine(); }
    f.power=true; this.lightsOn(); warp(54,10.5,Math.PI/2); return this.escape(); },

  // 전력 복구 : 방 불빛 · 빛 띠 · 화면이 돌아온다 (손전등은 그대로 · 조금 약하게)
  lightsOn(){ ROOMS.power(); STORY.dark(false); $('#torch').classList.remove('deep'); $('#torch').classList.add('on'); STORY.torch(.5); SHIP.dim=.75; if(SHIP.hemi) SHIP.hemi.intensity=.38; },
  // 추격 시험 (?s=stalk · &vent 를 붙이면 처음부터 환풍구로) — 미션을 넣기 전의 빈 배에서 성체만 (scenes/stalk.js)
  async sandbox(){ S.phase='play'; P.free=true; goal('자유 탐색 — 성체가 찾아온다 (숨을 곳 : 옷장 · 침대 밑 · 화물 상자 · 동면 캡슐)'); this.save(27,7,Math.PI,async()=>STALK.reset(15));
    if(/[?&]vent/.test(location.search)) STALK.force='vent'; await STALK.start({first:12,onCatch:()=>this.died()}); },
  /* ---- 1호 불러오기 (어둠 · 시신 · 피) ---- */
  async ship({music=true}={}){ const f=S.flags; await SCENES.ship.enter(); if(music) MUSIC.play('derelict',{fade:3}); STORY.show('h1',true);
    // 4.34 : 불은 LIGHTS.apply (scenes/atrox2.js) — 비상등이 고장 난 건물처럼 깜빡이는 배(권총만) → 성체가 배전을 끊는다(손전등) → 원자로
    Object.entries(SHIP.doors).forEach(([k,d])=>{ if(!['airlock','bridge','cryo'].includes(k)) d.open(); });      // 전력이 없어 문은 열린 채 — 4.33 : 에어록(VEGA 칩) · 함교(비상 봉쇄) · 동면 구역 C(방향 자물쇠)만 닫혀 있다 (scenes/atrox1.js)
    // 시신 · 피 (gore) : CCTV 영상(지난 일)을 볼 때는 감춘다 (scenes/atrox2.js CCTV)
    let w0=new Set(WORLD.children); STALK.stop(); STALK.b=null; await this.bodies(); this.gore=WORLD.children.filter(o=>!w0.has(o));
    BEAST.vents(); STALK.vents(); await HIDE.setup(); TICK.push(dt=>HIDE.tick(dt)); await GUN.hold(); ME.heal(); ME.onDeath=()=>this.died(); DREAD.on(); LIGHTS.apply();
    w0=new Set(WORLD.children); this.leah=await this.leahBody(24.5,-5.0); BLOOD.pool(24.5,-6.0,1.8); this.gore.push(...WORLD.children.filter(o=>!w0.has(o))); await ATROX.setup(); await CORE.setup();      // 레아는 동면 구역 C 바닥에 (애벌레 없음 — 4.33)
    // 어둠 속 소리 : 몇 초마다 어딘가에서 (가끔 머리 위 쿵)
    let t=6; TICK.push(dt=>{ if(S.phase!=='play') return; t-=dt; if(t<=0){ t=7+Math.random()*8; Math.random()<.45?GROWL(.035):Math.random()<.5?THUD(.1):AUDIO.tone(2200+Math.random()*600,.6,'sine',.01,0,-400); } });
    // 입김 : 차가운 배
    { let b=0; TICK.push(dt=>{ b-=dt; if(b<=0&&S.phase==='play'&&!f.power){ b=3+Math.random(); const p=camera.getWorldPosition(new THREE.Vector3()).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(.35)); p.y-=.12; breath(p); } }); } },
  // 시신 놓기 : 바닥에 피 웅덩이 · 애벌레 등록
  // 대원복 차림의 몸 : 반듯이(lie) 또는 엎드려(prone) · (x,z) 가 몸 한가운데 · ry 로 머리 쪽 · 칠한 재질은 모델마다 한 번만 만들어 같이 쓴다
  async crewBody(x,z,ry,n){ const [kind,pose]=CREW[n%CREW.length], p=await PEOPLE.spawn({kind,name:'',pose,at:{x,z,yaw:0},clip:false}); p.sleep=true; p.watch=false; p.solid=false; p.pick.visible=false;
    const up=pose==='lie', w=p.wrap; w.rotation.order='YXZ'; w.rotation.set(up?-Math.PI/2:Math.PI/2,ry,0);      // 반듯이 : 머리가 −z 쪽 · 엎드려 : +z 쪽 (그다음 ry 만큼 돈다)
    const k=up?-1:1, dx=Math.sin(ry)*k, dz=Math.cos(ry)*k; w.position.set(x-dx*.85,floorAt(x,z)+.13,z-dz*.85); w.updateMatrixWorld(true);
    const C=this._crewMat||(this._crewMat={}); if(!C[kind]){ WEAR.paint(p.g,CREW_WEAR); C[kind]=[]; p.g.traverse(o=>{ if(o.isMesh&&o.material!==PICK) C[kind].push(o.material); }); } else { let i=0; p.g.traverse(o=>{ if(o.isMesh&&o.material!==PICK) o.material=C[kind][i++]||o.material; }); }
    return p; },
  async bodies(){ const M={a:loadGLB('corpse_a').then(s=>{ WEAR.paint(s,WEARS.a); return s; })}; this.hosts=[]; this._crewMat=null; let n=0;
    for(const [x0,z0,k,ry0] of BODIES){ let ry=ry0, [x,z]=freeSpot(x0,z0,k==='a'?{r:.42,y1:.05,y2:1.15}:{r:.55,y1:.05});
      if(k!=='a') await this.crewBody(x,z,ry,n++); else { const src=await M[k], o=src.clone();
      if(k==='a'){ const w=HIDE.wall(x,z); if(w&&!SOLID.hit(w.x,w.z,.05,1.15,.26)){ x=w.x+Math.sin(w.yaw)*.42; z=w.z+Math.cos(w.yaw)*.42; ry=w.yaw; } }      // 벽 쪽 큰 배관에 등을 기댄다 (바닥 가의 붉은 관을 뚫지 않게 그만큼 앞으로)
      const bb=new THREE.Box3().setFromObject(o), sz=bb.getSize(new THREE.Vector3()), s=k==='a'?1:1.8/Math.max(sz.x,sz.z);
      o.scale.setScalar(s); o.rotation.y=ry; const g=new THREE.Group(); g.add(o); const c=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); o.position.x-=c.x; o.position.z-=c.z; o.position.y-=bb.min.y*s;
      g.position.set(x,0,z); WORLD.add(g); }
      BLOOD.pool(x+(Math.random()-.5)*.4,z+(Math.random()-.5)*.4,2.2+Math.random()*.8);
      // 어디서 끌려왔나 : 가장 멀리 트인 쪽으로 핏줄기 · 둘레에 찢긴 옷 조각
      { let best=0, ang=0; for(let i=0;i<12;i++){ const a=i/12*6.283+ry; let t=.6; while(t<5.5&&!SOLID.hit(x+Math.sin(a)*t,z+Math.cos(a)*t,.05,.6,.2)) t+=.25; if(t>best){ best=t; ang=a; } } if(best>1.4) BLOOD.trail(x+Math.sin(ang)*.3,z+Math.cos(ang)*.3,ang,Math.min(best-.3,3.2+Math.random()*1.6),.5+Math.random()*.25); }
      BLOOD.scraps(x,z,8,RAGS[k]);
      this.hosts.push(LARVA.host({x,z,near:k==='a'?4.5:5.2})); } },
  // 죽으면 : 마지막 저장 지점부터 — 몸(눈높이 · 걸음) · 손전등 · 숨기 · 애벌레 · 성체를 모두 처음 상태로 (4.18)
  async died(){ if(this.dying) return; this.dying=true; S.phase='cut'; P.free=false; HIDE.n++; camAnim=null; SCREAM(.5); await fade(true,1400);
    const c=this.cp||{x:50.43,z:7,yaw:Math.PI}; HIDE.reset(); ME.setCrouch(false); P.eye=1.66; P.speed=2.2; P.look=false; P.jump=false; FX.black(0); GUN.aimT=0; LARVA.back(c); FXEL('grabfx').classList.remove('on'); GUN.face(false);
    warp(c.x,c.z,c.yaw); ME.heal();
    if(c.reset) await c.reset(); else if(STALK.on) STALK.reset(20);
    await sleep(500); camAnim=null; await fade(false,1200); toast('다시 — 마지막 저장 지점',2200); S.phase='play'; P.free=true; this.dying=false; },
  save(x,z,yaw,reset){ this.cp={x,z,yaw,reset}; },

  /* ---- ② 1호 에어록 → 복도 ---- */
  async board(){ SAVE.at('board'); const f=S.flags; warp(50.43,6.6,Math.PI); P.eye=1.66; P.look=false; P.pinY=false; this.save(50.43,6.6,Math.PI); await fade(false,1800); S.phase='play'; P.free=true;
    // 우주복을 입고 건너왔다 (scenes/flight.js) : VEGA 가 1호 안의 공기를 재고 → 헬멧을 벗는다 (그제야 입김이 보인다)
    if(HELMET.is){ await TALK.say([VG('기압 정상. 산소 19 퍼센트. 독성 기체 없음. 숨 쉴 수 있습니다, 크리스.'),I('…믿는다, VEGA.')]); SFX.play('airlock',{vol:.5}); SFX.play('cloth'); HELMET.on(false); await sleep(1100); }
    // 4.36 사용자 : 에어록 단말에 칩을 옮겨 꽂던 단계는 없앴다 — 칩은 곧장 함교 중앙 컴퓨터에 꽂는다 (scenes/atrox2.js) · 에어록 안쪽 문은 VEGA 가 R-1 에서 연다
    if(!f.chip){ await TALK.say([I('…춥다. 입김이 나.'),I('불은… 켜져 있긴 한데. 계속 깜빡인다.'),VG('1호 주 전원은 꺼져 있습니다. 비상 전력으로 불만 겨우 들어와 있습니다.'),
        VG('출발 전에 뽑아 드린 제 코어 칩을 함교 중앙 컴퓨터에 꽂아 주십시오. 그러면 1호 전체를 볼 수 있습니다.'),VG('에어록 안쪽 문은 여기서 열어 드리겠습니다.')]);
      f.chip=true; await SHIP.doors.airlock.open();
      await TALK.say([{...VG('…1호 선체가 두꺼워서 무전이 곧—'),fx:()=>AUDIO.noise(1.8,.08,0,2600)},I('VEGA? …끊겼다.'),I('함교. 중앙 컴퓨터.')]); }
    return this.explore(); },
  // 4.33 사용자 : 2부 앞부분은 습격 없이 — 각 구역의 처참한 모습을 보며 1호에 무슨 일이 있었는지 알아 간다 (scenes/atrox1.js)
  //   함교 비상 봉쇄 → 선장 레아의 출입증 (어디 있는지는 알려 주지 않는다) → 동면 구역 C 방향 자물쇠 → 레아 → 출입증 → 함교 2차 암호 → 함교 → (중간 지점) 애벌레
  async explore(){ const f=S.flags; S.phase='play'; P.free=true; this.save(P.x,P.z,P.yaw);
    STORY.once(45,9.7,3.2,()=>TALK.say([I('…사람이다. 아니, 사람이었던 것.'),I('…1호 대원복. 여기까지 끌려왔다. 그리고… 뭔가에 뜯긴 자국.')]));
    STORY.once(36,10.5,2.4,()=>{ THUD(.3); AUDIO.noise(1.5,.08,0,400); TALK.say([I('…위에서 뭔가 지나갔다.'),I('덕트 안이다. 쥐는 아니야. 훨씬… 커.')]); });
    STORY.once(30,10.5,2.4,()=>TALK.say([I('끌고 간 자국. 손톱으로 바닥을 긁은 자국.'),I('다들… 어디로 끌려간 거지.')]));
    await ATROX.bridgeLock(); if(!f.card) await ATROX.findLea(); await ATROX.bridgeOpen(); return this.bridgeIn(); },
  // 함교에 들어서면 : 기록은 원자로를 살려야 열린다 → 시신 쪽 생체 반응 (중간 지점 — 애벌레 습격이 시작된다)
  async bridgeIn(){ const f=S.flags; goal('함교로 들어간다'); await until(()=>SHIP.zoneAt(P.x,P.z)==='bridge'&&S.phase==='play');
    if(!f.coreIn){ S.phase='cut'; P.free=false; goal(''); await TALK.say([I('…함교.'),I('왼쪽 벽 항법석 — 저게 중앙 컴퓨터다. VEGA 를 여기에.')]); S.phase='play'; P.free=true; }
    // 4.34 : 중앙 컴퓨터에 VEGA 칩 → ARGO 포맷 → 색 픽셀 로그인(HYHS) → 1호의 기록 · CCTV 영상 넷 → VEGA 전환 완료 (scenes/atrox2.js)
    if(!f.vega) await CORE.run();
    return this.hunt(); },
  // 선장 출입증 그림 (에어록 바닥 카드 · 레아의 옷 속 카드)
  cardCV(){ const cv=document.createElement('canvas'); cv.width=512; cv.height=322; const g=cv.getContext('2d');
    g.fillStyle='#e9ecef'; g.fillRect(0,0,512,322); g.fillStyle='#1c2a44'; g.fillRect(0,0,512,74); g.fillStyle='#ff6a2a'; g.fillRect(0,74,512,6);
    g.fillStyle='#fff'; g.font='700 30px sans-serif'; g.fillText('HUYGENS-1',24,47); g.font='500 17px sans-serif'; g.fillText('NASA · 승무원 출입증',300,47);
    g.fillStyle='#b9c0c8'; g.fillRect(24,100,136,170); g.fillStyle='#7d8691'; g.beginPath(); g.arc(92,160,34,0,7); g.fill(); g.fillRect(48,206,88,64);
    g.fillStyle='#1c2a44'; g.font='700 40px sans-serif'; g.fillText('레아 문',184,140); g.font='500 20px sans-serif'; g.fillStyle='#55606c'; g.fillText('LEAH MOON',186,170);
    g.fillStyle='#c8382a'; g.font='700 26px sans-serif'; g.fillText('선장 · CAPTAIN',184,214); g.fillStyle='#1c2a44'; g.font='500 18px sans-serif'; g.fillText('출입 등급 A · 함교',184,250);
    g.fillStyle='#c9a227'; g.fillRect(420,240,58,44);
    for(let i=0;i<14;i++){ g.fillStyle='rgba('+(80+Math.random()*40|0)+',8,6,'+(.25+Math.random()*.4)+')'; g.beginPath(); g.ellipse(330+Math.random()*170,180+Math.random()*130,6+Math.random()*24,4+Math.random()*12,Math.random()*3,0,7); g.fill(); }
    return cv; },

  /* ---- ② 첫 목표 : 선장 레아 문을 찾는다 (4.24 사용자) — 에어록 바닥에 떨어진 선장의 신분증 → 줍고 보고 → VEGA 가 칩의 출입 기록을 읽는다 → 동면 구역 C ---- */
  idCard(){ const f=S.flags, x=50.25, z=7.75;
    // 카드 그림 (바닥의 카드 · 문서 창에 같은 그림)
    const cv=document.createElement('canvas'); cv.width=512; cv.height=322; const g=cv.getContext('2d');
    g.fillStyle='#e9ecef'; g.fillRect(0,0,512,322); g.fillStyle='#1c2a44'; g.fillRect(0,0,512,74); g.fillStyle='#ff6a2a'; g.fillRect(0,74,512,6);
    g.fillStyle='#fff'; g.font='700 30px sans-serif'; g.fillText('HUYGENS-1',24,47); g.font='500 17px sans-serif'; g.fillText('NASA · 승무원 신분증',300,47);
    g.fillStyle='#b9c0c8'; g.fillRect(24,100,136,170); g.fillStyle='#7d8691'; g.beginPath(); g.arc(92,160,34,0,7); g.fill(); g.fillRect(48,206,88,64);
    g.fillStyle='#1c2a44'; g.font='700 40px sans-serif'; g.fillText('레아 문',184,140); g.font='500 20px sans-serif'; g.fillStyle='#55606c'; g.fillText('LEAH MOON',186,170);
    g.fillStyle='#c8382a'; g.font='700 26px sans-serif'; g.fillText('선장 · CAPTAIN',184,214); g.fillStyle='#1c2a44'; g.font='500 18px sans-serif'; g.fillText('출입 등급 A · 위치 칩 내장',184,250);
    g.fillStyle='#c9a227'; g.fillRect(420,240,58,44);
    for(let i=0;i<14;i++){ g.fillStyle='rgba('+(80+Math.random()*40|0)+',8,6,'+(.25+Math.random()*.4)+')'; g.beginPath(); g.ellipse(330+Math.random()*170,180+Math.random()*130,6+Math.random()*24,4+Math.random()*12,Math.random()*3,0,7); g.fill(); }      // 말라붙은 피
    const tex=new THREE.CanvasTexture(cv); tex.encoding=THREE.sRGBEncoding;
    const card=new THREE.Mesh(new THREE.BoxGeometry(.086,.003,.054),[0,0,new THREE.MeshStandardMaterial({map:tex,roughness:.45,emissive:new THREE.Color(.05,.05,.05)}),0,0,0].map(m=>m||new THREE.MeshStandardMaterial({color:0xdfe3e7,roughness:.5})));
    card.position.set(x,floorAt(x,z)+.003,z); card.rotation.y=.6; WORLD.add(card);
    const pick=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.5),PICK); pick.position.set(x,floorAt(x,z)+.15,z); WORLD.add(pick);
    const glint=new THREE.PointLight(0xffffff,.0,1.2,2); glint.position.set(x,floorAt(x,z)+.25,z); WORLD.add(glint);      // 손전등이 닿으면 반짝
    const tw=dt=>{ if(!card.parent) return TICK.splice(TICK.indexOf(tw),1); const d=Math.hypot(P.x-x,P.z-z); glint.intensity=d<5?.25+.2*Math.max(0,Math.sin(S.t*4)):0; }; TICK.push(tw);
    goal('1호의 선장 레아 문을 찾는다 — 에어록부터 살펴본다');
    STORY.once(x,z,3.4,()=>TALK.say([I('…바닥에 뭔가 반짝인다. 카드?')]));
    return new Promise(res=>interact(pick,'줍는다 · 신분증 카드',async()=>{ if(f.idCard) return; f.idCard=true; S.phase='cut'; P.free=false; goal('');
      await camTo({x:x,z:z-.75,yaw:yawTo(x,z),pitch:-.95,eye:1.2},.8); SFX.play('cloth',{vol:.4}); WORLD.remove(card,pick,glint); await camTo({eye:1.66,pitch:-.1},.6);
      await doc('승무원 신분증','<img src="'+cv.toDataURL()+'" style="width:100%;max-width:420px;border-radius:10px;display:block;margin:0 auto 10px;box-shadow:0 8px 24px #000"><p class="dim">모서리에 말라붙은 피. 뒷면에 손글씨 — “문을 닫아.”</p>','하위헌스 1호 · 에어록 바닥');
      await TALK.say([I('…레아 문. 1호 선장. 선장 카드가 왜 에어록 바닥에.'),VG('카드 칩을 읽겠습니다.')]);
      AUDIO.tone(880,.06,'square',.03); AUDIO.tone(1320,.06,'square',.03,.08);
      await doc('선장 카드 · 출입 기록','<p>2091.03.14 &nbsp;02:12 — 함교</p><p>2091.03.14 &nbsp;02:40 — 연구실</p><p>2091.03.15 &nbsp;23:46 — 에어록</p><p><b>2091.03.15 &nbsp;23:51 — 동면 구역 C</b> &nbsp;<span style="color:#ff5a36">(나간 기록 없음)</span></p><p class="dim">그 뒤로 기록 없음 · 지금 2091.07.21</p>','VEGA · 칩 판독');
      await TALK.say([VG('선장의 마지막 출입은 넉 달 전, 동면 구역 C 입니다. 나간 기록은 없습니다.'),I('넉 달…'),VG('그리고 크리스. 같은 곳에서 생명 신호가 하나 잡힙니다.'),I('…선장이 살아 있다는 거야?')]);
      S.phase='play'; P.free=true; res(); },{range:2.4})); },

  /* ---- ③ 동면 구역 C 의 생존자 ---- */
  // 4.23 사용자 : 1호에 생존자는 없다 — 생명 신호는 넉 달 전에 숨진 레아의 몸 안에서 나온다
  async survivor(){ SAVE.at('survivor'); const f=S.flags; S.phase='play'; P.free=true;
    goal('선장 레아 문을 찾는다 — 동면 구역 C (복도 서쪽)');
    const lx=24.5, lz=-5.0, le=this.leah=await this.leahBody(lx,lz);
    BLOOD.pool(lx,lz-1,1.8); le.wear.add([[.5,.6,.85,.1,'o']]);
    // 가까이 갈수록 생명 신호 탐지음이 빨라진다
    { let cd=0; const fn=dt=>{ if(f.leahFound||!PEOPLE.list.includes(le)) return TICK.splice(TICK.indexOf(fn),1); cd-=dt; if(cd>0) return; const d=Math.hypot(P.x-lx,P.z-lz); if(d<14&&S.phase==='play'){ cd=.25+d*.12; AUDIO.tone(1320,.05,'sine',.03); } }; TICK.push(fn); }
    await new Promise(res=>interact(le.pick,'살펴본다 · 레아 문 (1호 선장)',()=>{ if(f.leahFound) return; f.leahFound=true; res(); },{range:3.2}));
    this.save(28.5,10.5,.69);      // 문 앞 복도 — 방 안이면 되살아나자마자 옆(3 m) 시신에서 깨어났다 (4.18)
    S.phase='cut'; P.free=false; ME.setCrouch(false); await camTo({x:lx+.9,z:lz-.6,yaw:yawTo(lx,lz-1.3),pitch:-.75,eye:1.55},1); P.look=true;
    await TALK.say([I('…레아 문. 1호 선장.'),VG('맥박 없음. 체온은 주변 온도와 같습니다. 숨진 지… 넉 달이 넘었습니다.'),I('넉 달? 그럼 지금까지 온 MAYDAY 는… 누가 보낸 거야.'),
      VG('크리스. 생명 신호는… 이 몸 안에서 나옵니다.'),I('…뭐?')]);
    const larva=await this.birth(le); P.look=false;
    // 첫 사격 : 덮쳐 오는 애벌레
    await TALK.say([VG('크리스! 쏘십시오!')]); goal(byDevice('쏴라 — F 또는 [사격]','쏴라 — [사격]')); P.eye=1.66; S.phase='play'; P.free=true;
    LARVA.on=true; await new Promise(r=>{ LARVA.onKill=()=>r(); });
    goal(''); await sleep(600);
    await TALK.say([I('…하아… 하아…'),VG('생체 반응… 늘어납니다. 일곱, 여덟… 1호 곳곳의 시신마다 하나씩입니다.'),
      I('시신마다… 안에 하나씩. 전부 깨어나고 있다.'),VG('원자로가 있는 기관실까지 가려면 복도를 지나야 합니다. 그것들을 그냥 두면 따라옵니다.')]);
    return this.hunt(); },
  // 레아의 몸 : 대원복(Tripo) 을 칠해 찢고 더럽힌다 · 바닥에 누워 (발이 남 · 머리가 북쪽 벽)
  async leahBody(lx,lz){ const le=await PEOPLE.spawn({kind:'maya',name:'레아 문',role:'1호 선장',pose:'lie',at:{x:lx,z:lz,yaw:0}}); le.watch=false; le.solid=false; le.sleep=true;
    le.wrap.rotation.set(-Math.PI/2,0,0); le.wrap.position.y=.1; le.wrap.updateMatrixWorld(true); le.wear=WEAR.paint(le.g,LEAH_WEAR); BLOOD.scraps(lx,lz-.9,7,[[.2,.21,.23],[.12,.13,.15]],1); return le; },
  // 가슴에서 애벌레 : 경련 · 피 · 붉은 섬광 → 내 쪽으로 뛰어든다
  async birth(le){ const w=le.wrap.position, chest=new THREE.Vector3(w.x,.3,w.z-1.25);
    let shake=true; const sh=()=>{ if(shake){ le.wrap.position.y=.1+Math.abs(Math.sin(S.t*31))*.05; le.wrap.rotation.y=Math.sin(S.t*27)*.05; } }; TICK.push(sh); AUDIO.noise(1.6,.12,0,500);
    await TALK.say([I('…몸이, 움직인다.')]);
    BLOOD.spray(chest,30,3); SFX.play('burst',{at:chest}); await sleep(500); BLOOD.spray(chest,40,3.6); AUDIO.noise(.6,.3,0,900); await sleep(400);
    const fl=new THREE.PointLight(0xff2010,8,6,1.6); fl.position.copy(chest); WORLD.add(fl); setTimeout(()=>WORLD.remove(fl),160);
    BLOOD.spray(chest,70,5); AUDIO.tone(1100,.5,'sawtooth',.07,0,700); STING(.8); FX.flash('#ff2010',300); FX.shake(.5,.05);
    shake=false; TICK.splice(TICK.indexOf(sh),1); le.wrap.rotation.set(-Math.PI/2+.12,0,0); le.wrap.position.y=.1; le.wear&&le.wear.add([[.5,.68,.9,.11,'w'],[.5,.6,.85,.13,'b']]);
    const l=await LARVA.spawn(chest.x,chest.z,0); l.state='rise'; l.t=1.4; l.wrap.rotation.y=Math.atan2(P.x-chest.x,P.z-chest.z); l.wrap.position.y=.0;
    LARVA.hosts.push({x:chest.x,z:chest.z,done:true}); await sleep(900); return l; },
  leahDead(){ const lx=24.5, lz=-5.0; this.leahBody(lx,lz).then(le=>{ le.wear.add([[.5,.68,.9,.11,'w'],[.5,.6,.85,.13,'b']]); le.wrap.rotation.x=-Math.PI/2+.12; }); BLOOD.pool(lx,lz-1,2.2); S.flags.leahFound=true; },

  /* ---- ④ 애벌레 사냥 ---- */
  async hunt(){ SAVE.at('hunt'); const f=S.flags; S.phase='play'; P.free=true; LARVA.on=true; this.save(28.5,10.5,.69);
    const show=n=>goal(n>0?'애벌레를 모두 없앤다 — 남은 생체 반응 '+n:'');
    show(LARVA.left()); toast('시신에 다가가면 깨어난다 — 쏴라',3000);
    await new Promise(res=>{ LARVA.onKill=n=>{ show(n); if(n===0) res(); else if(n===4) TALK.say([VG('절반입니다. 남은 반응 넷.')]); };
      TICK.push(function chk(){ if(LARVA.left()===0){ TICK.splice(TICK.indexOf(chk),1); res(); } }); });
    LARVA.on=false; f.hunted=true; await sleep(800);
    await TALK.say([VG('…1호 안의 작은 생체 반응, 모두 사라졌습니다.'),I('끝났나.'),VG('아닙니다. 반응 하나가 남았습니다. 아주 큽니다. 기관실 쪽입니다.'),
      I('…원자로도 기관실에 있다.'),VG('원자로를 다시 켜야 1호를 움직일 수 있습니다. 제어 콘솔 둘입니다.')]);
    // 4.34 : 그것이 배전을 끊는다 → 손전등을 꺼내 든다
    if(!f.dark) await LIGHTS.blackout();
    return A3.power(); },      // 4.36 결말 A : 뜯긴 배전반 → 예비 모듈 셋 → 기관실

  /* ---- ⑤ 기관실 : 원자로 재가동 · 시신을 먹던 성체 ---- */
  async engine(){ SAVE.at('engine'); const f=S.flags, R=SHIP.rooms.engine; S.phase='play'; P.free=true; this.save(46,10.5,-Math.PI/2);
    goal('기관실로 — 원자로를 다시 켠다 (복도 동쪽 끝)');
    // 원자로 옆에서 시신을 먹고 있다 (등을 돌린 채)
    const [ex,ez]=freeSpot(59.2,19.3,{r:.6}); await this.crewBody(ex+1.15,ez,Math.PI/2,3); BLOOD.pool(ex+.9,ez,2.6);
    let b=STALK.b&&BEAST.list.includes(STALK.b)?STALK.b:null; STALK.stop();      // 4.36 : 배전반 때 돌아다니던 그것 — 하나뿐이다
    if(b){ BEAST.reset(b); b.wrap.position.set(ex,0,ez); b.wrap.rotation.y=Math.PI/2; b.low=false; BEAST.play(b,'eat'); } else b=await BEAST.spawn({at:{x:ex,z:ez},face:Math.PI/2,clip:'eat'});      // 원자로 남쪽 바닥 · 입구(서쪽)에 등을 돌리고
    this.beast=b; if(typeof TRACK!=='undefined'&&TRACK.on) TRACK.b=b;
    let chomp=0; const eat=dt=>{ if(b.cur!==b.A.eat) return; chomp-=dt; if(chomp<=0){ chomp=2.6+Math.random()*1.5; SFX.play('beast_eat',{at:b.wrap.position}); } }; TICK.push(eat);
    // 문 앞 : 아직 보이지 않는다 — 소리만 (4.7 : 보이기도 전에 VEGA 와 '저것' 이야기를 하던 것)
    STORY.once(54.6,10.5,1.6,()=>TALK.say([I('…안에서 소리가 난다. 뭔가를… 씹는 소리.')]));
    // 들키면 덤빈다 · 잡히면 처음부터 (먹던 자리로)
    let stop=null; const wake=()=>{ if(stop) return; stop=true; const i=TICK.indexOf(eat); if(i>=0) TICK.splice(i,1); STALK.start({beast:b,onCatch:()=>this.died(),engage:true}); };      // 들켰다 : 눈앞에서 덤빈다 (약점 다섯 발 · 아니면 안 보이는 데로 달아나 숨는다)
    // 처음 눈에 들어온 순간 (손전등 빛 안 · 가리는 것 없음) : 그때 멈춰 서서 본다 — 이미 깨어 쫓아오는 중이면 말할 틈이 없다
    { const seen=()=>{ if(stop){ TICK.splice(TICK.indexOf(seen),1); return; } if(S.phase!=='play'||TALK.on||!P.free) return; const c=camera.getWorldPosition(new THREE.Vector3()), t=new THREE.Vector3(ex,1.1,ez), d=t.clone().sub(c), L=d.length();
        if(L>13||d.normalize().dot(camera.getWorldDirection(new THREE.Vector3()))<.88||!clearShot(c,t,.25)) return; TICK.splice(TICK.indexOf(seen),1);
        (async()=>{ S.phase='cut'; P.free=false; await lookAt(ex,1.2,ez,1); P.look=true;
          await TALK.say([I('…'),VG('(작게) 움직이지 마십시오. 저것이… 1호 대원들을…'),I('먹고 있다.'),VG('원자로 콘솔 둘은 입구 왼쪽과 오른쪽입니다. 웅크리면 덜 보입니다. 저것에게 들키면—'),I('알아.')]);
          P.look=false; S.phase='play'; P.free=true; ME.setCrouch(true); })(); }; TICK.push(seen); }
    // 달리는 소리 : 기관실 안에서 실제로 뛰어 움직일 때만 (달리기 단추가 켜져 있기만 해도 먼 복도에서 깨던 것 — 4.18)
    const watch=()=>{ if(stop||S.phase!=='play'||TALK.on) return; const D=Math.hypot(P.x-ex,P.z-ez), run=(S.run||keys.ShiftLeft||keys.ShiftRight)&&Math.hypot(P.vx,P.vz)>2.6&&SHIP.zoneAt(P.x,P.z)==='engine'&&D<11;
      if(BEAST.sees(b)&&D<6||b.stun>0||run) wake(); }; TICK.push(watch);
    this.save(54,10.5,-Math.PI/2,async()=>{ STALK.stop(); stop=null; BEAST.reset(b); b.wrap.position.set(ex,0,ez); b.wrap.rotation.y=Math.PI/2; BEAST.play(b,'eat'); if(!TICK.includes(eat)) TICK.push(eat); });
    const cons=(R.consoles&&R.consoles.length?R.consoles:[]).slice(0,2); let done=0;
    goal('원자로 제어 콘솔 둘을 켠다 — 0 / 2');
    await Promise.all(cons.map((c,i)=>STORY.at(c,'원자로 제어 콘솔 — 켠다','',{range:2.4}).then(async()=>{ done++; AUDIO.tone(300+i*200,.4,'square',.05); AUDIO.noise(.8,.3,0,500); goal('원자로 제어 콘솔 둘을 켠다 — '+done+' / 2');
      if(done===1){ await TALK.say([VG('첫 번째 콘솔 응답. …소리가 컸습니다.')]); wake(); b.heard={x:P.x,z:P.z}; } })));
    TICK.splice(TICK.indexOf(watch),1);
    this.lightsOn(); FX.shake(1.2,.03); AUDIO.tone(55,4,'sawtooth',.08,0,40);
    await TALK.say([VG('원자로 재점화! 1호 전력 복구 — 12%, 30%…'),VG('함교 조종석으로 가십시오, 크리스. 거기서 1호를 움직일 수 있습니다!'),VG('전력이 돌아와 문이 움직입니다. 함교에 들어가면 문부터 닫아 잠그십시오 — 문 안쪽 제어판입니다.')]);
    if(!stop) wake();
    return this.escape(); },

  /* ---- ⑥ 함교로 → 1호를 몰고 웜홀로 ---- */
  async escape(){ SAVE.at('bridge'); const f=S.flags; S.phase='play'; P.free=true;
    if(!this.beast) this.beast=await BEAST.spawn({at:{x:57,z:18.5},face:-Math.PI/2,clip:'idle'});
    if(!STALK.on) await STALK.start({beast:this.beast,first:16,onCatch:()=>this.died()});      // 함교까지 가는 동안에도 찾아온다 — 소리가 나면 숨는다
    TRACK.start(this.beast); A3.ambush();      // 4.36 : 복도 가운데에서 한 번은 덕트로 앞질러 온다 — 숨어서 보낸다
    this.save(50,10.5,Math.PI/2,async()=>STALK.reset(18));
    // 함교 : 들어가서 문을 직접 닫아 잠가야 안전하다 (4.8 — 문도 안 닫았는데 '밀폐' 라던 것) → 그다음 함장석
    const d=SHIP.doors.bridge, b=this.beast, DZ=SHIP.DOORZ, cs=SHIP.rooms.bridge.spots.captain||{x:0,z:-1};
    const pn=new THREE.Group(), scr=new THREE.Mesh(new THREE.PlaneGeometry(.2,.26),new THREE.MeshBasicMaterial({color:0x6dffb0,toneMapped:false})); pn.add(new THREE.Mesh(new THREE.BoxGeometry(.3,.42,.06),new THREE.MeshStandardMaterial({color:0x20252b,metalness:.6,roughness:.5})),scr);
    scr.position.z=-.032; scr.rotation.y=Math.PI; pn.position.set(1.42,1.3,DZ-.2); WORLD.add(pn); const panel=new THREE.Mesh(new THREE.BoxGeometry(.6,.8,.5),PICK); panel.position.set(1.42,1.3,DZ-.35); WORLD.add(panel);
    for(;;){ await STORY.at(panel,'문 제어판 — 함교 문을 닫아 잠근다','함교로 — 들어가서 문을 닫아 잠근다 (복도 서쪽 끝 · 문 안쪽 제어판)',{range:2.6,up:.5});
      const w=b.wrap.position; if(P.z>DZ-.35){ toast('함교 안으로 들어가서 잠가야 한다',2400); await sleep(600); continue; }
      if(b.wrap.visible&&!b.duct&&SHIP.zoneAt(w.x,w.z)==='bridge'){ toast('저것이 함교 안에 있다 — 쫓아내거나, 숨어서 보낸 뒤에',3200); await sleep(1500); continue; }
      break; }
    STALK.stop(); S.phase='cut'; P.free=false; ME.setCrouch(false); goal(''); await lookAt(0,1.3,DZ,.6);
    await d.close(); SHIP.lock.bridge=()=>'열면 안 됩니다. 저것이 문 밖에 있습니다.'; scr.material.color.setHex(0xff5a36); AUDIO.tone(90,.35,'square',.08); AUDIO.tone(70,.5,'square',.06,.2);
    BEAST.reset(b); b.wrap.position.set(0,0,10.8); b.wrap.rotation.y=Math.PI; BEAST.rest(b);
    await sleep(900); for(let i=0;i<3;i++){ await sleep(650); THUD(.55); GROWL(.12); FX.shake(.3,.04); toast(['쾅!','쾅!!','쾅!!!'][i],600); }
    await TALK.say([I('…잠겼다. 문 하나 사이다.'),VG('오래 버티지 못합니다. 함장석으로 — 1호를 움직이십시오.')]);
    S.phase='play'; P.free=true;
    const seat=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.4,12),PICK); seat.position.set(cs.x,.7,cs.z); WORLD.add(seat);
    await STORY.at(seat,'함장석 — 1호를 움직인다','함장석으로 — 1호를 움직인다',{range:2.6});
    S.phase='cut'; P.free=false; goal('');
    await camTo({x:cs.x,z:cs.z+.1,yaw:0,pitch:.02,eye:1.22},1.2); P.look=true; THUD(.55); GROWL(.12); FX.shake(.3,.04);
    await TALK.say([VG('함교 문 밀폐. 1호 조종권 확보. 항로… 웜홀 입구까지 사흘.'),I('사흘 동안 저것과 같은 배에.'),
      {...VG('…통신석 송신기가 혼자 켜집니다. 자동 반복 — MAYDAY.'),fx:()=>MORSE.play('MAYDAY',{vol:.05})},I('끄지 마. …저건 이제 아무도 못 부른다.'),I('저게 우리를 불러들였어. 이번엔 우리가 데리고 간다. 웜홀 안에서 끝낸다.'),
      {...VG('…1호, 출발합니다.'),fx:()=>{ THUD(.6); GROWL(.14); FX.shake(.3,.04); }}]);
    AUDIO.hum(1.4,34); FX.shake(2,.03); await sleep(1500); AUDIO.hum(.3,34);
    return A3.voyage(); },      // 4.36 : 사흘 뒤 — MAYDAY 미끼 · R-1 분리 · 귀환
};
// 입김 : 작은 흰 안개가 퍼지며 사라진다
function breath(p){ const t=BREATH_TEX(); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:.0})); sp.position.copy(p); sp.scale.setScalar(.15); WORLD.add(sp);
  let k=0; const f=dt=>{ k+=dt; sp.material.opacity=Math.sin(Math.min(1,k/1.6)*Math.PI)*.18; sp.scale.setScalar(.15+k*.25); sp.position.y+=dt*.05; if(k>1.6){ WORLD.remove(sp); TICK.splice(TICK.indexOf(f),1); } }; TICK.push(f); }
const BREATH_TEX=()=>BREATH_TEX.t||(BREATH_TEX.t=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(230,236,245,.9)'); r.addColorStop(1,'rgba(230,236,245,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })());
