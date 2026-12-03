/* ============================================================
   소행성 지대 (4.17) — 주름길에서 튕겨 나온 곳 : 1호 앞을 막은 돌의 무리 (1부 · scenes/seek.js 의 도약과 1호 사이)
   ① 비행 : 화면을 끌어 기수를 돌려 돌을 피한다 (부딪히면 선체가 깎이고 밀려난다) — 4.26 : 붉은 고리 없음 · 돌이 빽빽 · 빠르게 날아드는 돌(쫓아오지 않는다 — 빨리 틀면 피한다) · 다섯 번 맞거나 90초를 버티면 큰 충돌
   ② 충돌 : 앞에서 큰 돌 둘이 부서진다 → 파편 하나가 R-1 을 친다 → 불이 나가고 배가 돈다 → 별이 흐르는 쪽으로 끌어 멈춘다
   ③ 나갈 채비 : 홀로그램의 붉은 점 = 엔진 냉각관 → 우주복 → 칸막이를 닫고 공기를 뺀다 → 외부 해치
   ④ 선체 위 : 안전줄을 걸고 손잡이를 하나씩 잡아 옮겨 간다 (손이 실제로 잡는다)
      4.26 : 1인칭 터치 · 아무것도 알려 주지 않는다 — 고리 · 손잡이 · 고장 난 곳을 스스로 찾아 누른다 (BELT.nav)
        고리 둘 (해치 옆 A1 · 선체 위 가운데 A2) — A1 에만 걸면 줄이 손잡이 5 까지 · 고리 없이 해치를 벗어나면 떠내려가 '우주 미아' → 해치로
        산소는 선외 활동 동안 초당 0.2 % (약 8분 · 대화 중엔 멈춤) — 바닥나면 해치 앞(site)부터 다시 · 놀라면 숨이 가빠진다 (HELMET.rate)
   ⑤ 수리 앞 절반 : 밸브를 잠근다 → 박힌 것을 좌우로 흔들어 헐겁게 → (4.25) 화면을 위로 끌어 뽑는다 = 돌이 아니라 1호의 외판
   ⑥ 돌 무리 : 방열판 뒤에 숨는다 → (4.25) 숨자마자 쏟아진다 · 20초 버티면 → 큰 돌이 방열판을 치고 → 내던져진다 → 안전줄을 당겨 돌아온다
   ⑦ 수리 뒤 절반 : 찢어진 끝을 떼고 → 새 관을 맞춰 끼우고 → 볼트 둘을 알맞게 조이고 → 밸브를 연다 (압력계가 초록으로)
   ⑧ 돌아와 공기를 채우고 → 엔진을 켜고 → 지대를 벗어난다 → 1호 (SEEK.found)
   모델 : web/assets/r1_ext.glb(R-1 겉모습 · 손잡이 HR_00~09 · 밸브 · 조각 · 새 관 · 공구) · rocks.glb(돌 넷) ← blender/12_구조정겉_소행성.blend
   좌표 : 모두 R-1 안의 좌표 g (앞 +z · 위 +y · 외부 해치 z −11.9 · 선체 위 y 2.88). 밖에서도 P(x, z, eye = 눈높이)를 그대로 쓴다
   ============================================================ */
'use strict';
const BELT={
  V:t=>({who:'VEGA',ch:'구조정 AI',kind:'vega',t}), C:t=>({kind:'me',t}),
  SUN:new THREE.Vector3(-.5,.36,.8).normalize(),
  objs:[], fns:[],
  add(o,p=WORLD){ p.add(o); this.objs.push(o); return o; },
  tick(f){ TICK.push(f); this.fns.push(f); return f; },
  off(f){ let i=TICK.indexOf(f); if(i>=0) TICK.splice(i,1); i=this.fns.indexOf(f); if(i>=0) this.fns.splice(i,1); },
  thud(v=.25){ AUDIO.noise(.22,v,0,150); AUDIO.tone(52,.3,'sine',v*.4,0,-18); },      // 진공 : 몸으로 전해지는 낮은 울림만
  shake(a,d=.6){ this.sh=Math.max(this.sh||0,a); this.sd=d; this.s0=this.sh; },

  async run(from='fly'){ await this.setup(); if(SEEK.E) SEEK.E.querySelector('.rec').classList.remove('on'); const {J}=this;
    if(from==='fly'){ await this.fly(); await this.crash(); } else { J.head.y=0; this.J.rig.rotation.set(.1,.5,.06); this.red(true); SEEK.dim(.05,0); this.lamp.intensity=0; await this.calm(); fade(false,800); $('#fade').style.background=''; }
    if(from==='fly'||from==='crash') await this.damage();
    if(from==='fly'||from==='crash'||from==='prep') await this.prep(); else { await R1.stand(J.head); this.door(1); this.vacuum(true); HELMET.on(true); HANDS.suit=true; warp(0,-10.9,0); R1.hatchOpen=true; R1.items.hatchdoor.position.x+=1.45; this.ext.visible=true; fade(false,600);
      { let n=0; const hide=()=>{ const sp=DO.D&&DO.D.suits&&DO.D.suits[0]; if(sp) sp.visible=false; else if(n++<40) setTimeout(hide,250); }; hide(); } }      // 4.30 : 입고 나왔으니 보관함엔 한 벌만 (예전 : 두 벌이 그대로 걸려 있었다)
    await this.out(from); await this.back(); await this.leave(); this.clean(); },

  /* ---- 장면 만들기 ---- */
  // 겉모습 재질 손보기 (셰이더 열쇠가 바뀌니 미리 데울 때도 같게)
  prepExt(ext){ if(ext.userData.prep) return ext; ext.userData.prep=true; ext.traverse(o=>{ if(!o.isMesh) return; const m=o.material; m.metalness=Math.min(.3,m.metalness); if(/hull|foil|strip|rad|steel|rail|org|red/.test(m.name)) m.side=THREE.FrontSide; }); return ext; },
  // 4.41 : 도약(주름길) 하는 동안 소행성 지대의 셰이더를 미리 — 들어갈 때 검은 화면 5.8 초 → 짧게 (빛 개수 : 지난번 소행성 지대에서 적어 둔 것 · 처음엔 스폿 2 · 점 9 · 반구 2 · 해 2)
  prewarm(){ if(this._pw) return this._pw; this._pe=this._pe||loadGLB('r1_ext').then(e=>this.prepExt(e)); const rk=this._rkp=this._rkp||loadGLB('rocks').then(r=>this._rk=r);
    return this._pw=Promise.all([this._pe,rk]).then(([e,r])=>LEVEL.prewarm([R1.g,e,r,HANDS.src],savedSpec('belt',{SpotLight:2,PointLight:9,HemisphereLight:2,DirectionalLight:2}))).catch(e=>console.warn('belt prewarm',e)); },
  async setup(){ const J=this.J=SEEK.J, {rig,head}=J; const [ext,rk]=await Promise.all([this.ext||this._pe||loadGLB('r1_ext'),this._rk||this._rkp||loadGLB('rocks')]); this._rk=rk; S.phase='cut'; P.free=false; R1.follow(false); R1.seated=true;
    await SKY.space({dir:[0,0,-1],R:.0001,jupiter:false,sunDir:[0,0,1],far:true,sunI:.03}); scene.background=new THREE.Color(0x000000); rig.position.set(0,0,0); rig.quaternion.set(0,0,0,1); head.y=0; head.p=-.02; head.sx=head.sy=0; renderer.toneMappingExposure=1;
    // 별 S-09 : 먼 노란 빛 (여드레에 한 번 숨을 쉰다 — 지금은 천천히)
    const star=this.star=this.add(new THREE.Group()), sp=(c,s,o)=>{ const m=new THREE.Sprite(SEEK.smat(c,{depthTest:true,opacity:o})); m.scale.setScalar(s); m.renderOrder=-1; star.add(m); return m; }; const a=sp(0xffffff,64,1), b=sp(0xffc24a,170,.9), c=sp(0xff9a2e,520,.32); sp(0xffe2a0,86,1);
    const sun=this.sun=this.add(new THREE.DirectionalLight(0xffdcab,1.75)); sun.position.copy(this.SUN).multiplyScalar(400); const hemi=this.add(new THREE.HemisphereLight(0x7a7468,0x2a2420,.26)); this.sk=1;
    const lamp=this.lamp=this.add(new THREE.SpotLight(0xe8f0ff,1,260,.5,.7,1),rig); lamp.position.set(0,.2,1.6); lamp.target.position.set(0,0,40); this.add(lamp.target,rig);
    this.breath=1; this.tick(()=>{ star.position.copy(camera.position).addScaledVector(this.SUN,880); const k=this.breath*(1+.05*Math.sin(S.t*.6)); b.scale.setScalar(170*k); c.material.opacity=.32*k; sun.intensity=1.75*k*this.sk; hemi.intensity=.26*(.15+.85*this.sk); });
    // 돌
    this.geo=[0,1,2,3].map(i=>{ let g=null; rk.traverse(o=>{ if(o.isMesh&&o.name==='rock'+i) g=o.geometry; if(o.isMesh) this.rmat=o.material; }); return g; }); this.rmat.metalness=0; this.rmat.roughness=1; this.rmat.color.setScalar(1.35);
    this.pebG=this.pebG||new THREE.DodecahedronGeometry(1,0);      // 잔돌은 면이 적은 것으로 (디벗)
    this.near=this.field(LITE?130:220); /* 4.26 : 더 빽빽하게 */ this.far=this.field(LITE?40:64);
    this.tick(dt=>{ this.upd(this.near,dt); this.upd(this.far,dt); });
    // 먼지
    { const N=LITE?400:900, pos=new Float32Array(N*3); for(let i=0;i<N*3;i++) pos[i]=(Math.random()-.5)*90; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pt=this.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xc9b48e,size:.08,transparent:true,opacity:.5,depthWrite:false}))); pt.frustumCulled=false;
      this.tick(()=>{ const c=camera.position, o=[c.x,c.y,c.z]; for(let i=0;i<N*3;i++){ const d=pos[i]-o[i%3]; if(d>45) pos[i]-=90; else if(d<-45) pos[i]+=90; } g.attributes.position.needsUpdate=true; }); }
    // 겉모습
    if(!this.ext) this.ext=this.prepExt(ext);
    R1.g.add(ext); this.objs.push(ext); ext.visible=false; const N=n=>ext.getObjectByName(n); this.N=N; N('anchor').position.set(1.24,1.78,-12.02); if(!N('anchor2')){ const a2=N('anchor').clone(); a2.name='anchor2'; a2.position.set(.42,2.9,-9.0); a2.rotation.set(-Math.PI/2,0,0); ext.add(a2); }      /* 4.26 : 선체 위 가운데 두 번째 고리 (BELT.A2) */
    if(!N('anchor3')){ const a3=N('anchor').clone(); a3.name='anchor3'; a3.position.set(.3,2.9,-7.65); a3.rotation.set(-Math.PI/2,0,0); ext.add(a3); }      /* 4.30 : 냉각관 옆 세 번째 고리 (BELT.A3) — 직접 건다 */ this.reset();
    // 붉은 비상등 · 헬멧 등 (빛은 처음에 다 만들어 둔다 — 나중에 더하면 화면이 멈칫한다)
    this.rl=new THREE.PointLight(0xff2a12,0,9,1.4); this.rl.userData.holo=true; this.rl.position.set(0,2.0,-5.2); this.add(this.rl,R1.g);
    this.hl=new THREE.SpotLight(0xeaf2ff,0,11,.55,.7,1.2); this.hl.position.set(0,.12,0); this.hl.target.position.set(0,-.25,-3); this.add(this.hl,camera); this.add(this.hl.target,camera);
    this.tick(dt=>{ if(this.sh>0){ this.sh=Math.max(0,this.sh-this.s0*dt/this.sd); } const k=this.sh||0; head.sx=(Math.random()-.5)*k; head.sy=(Math.random()-.5)*k; });
    this.buildDoor(); let e=$('#belt'); if(!e){ e=document.createElement('div'); e.id='belt'; e.innerHTML='<p class="k"></p><b class="d"></b><div class="bar"><i></i></div><p class="h"></p>'; document.body.appendChild(e); } this.E=e;
    ext.visible=true; LEVEL.warm(); ext.visible=false; setTimeout(()=>lightSpec('belt'),1500); },
  reset(){ const N=this.N, P0=this._p0||(this._p0={}); ['shard','valve','torn','sleeve','bolt0','bolt1','cover','tool','hook'].forEach(n=>{ const o=N(n); if(!P0[n]) P0[n]=[o.position.clone(),o.quaternion.clone()]; this.ext.attach(o); this.ext.add(o); o.position.copy(P0[n][0]); o.quaternion.copy(P0[n][1]); o.visible=true; }); ['sleeve','bolt0','bolt1','tool','hook'].forEach(n=>N(n).visible=false); },
  clean(){ this.alarm=false; this.fns.slice().forEach(f=>this.off(f)); this.objs.forEach(o=>o.parent&&o.parent.remove(o)); this.objs=[]; this._rf=this._lk=this.hf=this._of=this._os=this.H=null; this._sd=false; this.gm=null; this.atK=8; HANDS.list.slice().forEach(h=>HANDS.remove(h)); if(this.tb){ PEOPLE.remove(this.tb); this.tb=null; } this.tp=null; document.body.classList.remove('tp'); { const u=$('#evaui'); if(u) u.classList.remove('on'); const h=$('#holdbtn'); if(h) h.remove(); } R1.follow(false); P.pinY=false; document.body.classList.remove('eva'); { const ar=$('#ringarrow'); if(ar) ar.classList.remove('on'); } this.E.classList.remove('on'); if(this._listen) this._listen(); },

  /* ---- 돌 무리 : 모양 넷을 여러 개씩 한 번에 그린다 ---- */
  field(n){ const per=Math.ceil(n/4), I=this.geo.map(g=>{ const m=new THREE.InstancedMesh(g,this.rmat,per); m.frustumCulled=false; this.add(m); return m; }), L=[]; for(let i=0;i<per*4;i++) L.push({k:i%4,j:i/4|0,p:new THREE.Vector3(0,0,-9999),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random()*6,Math.random()*6,0)),ax:new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),ws:.1+Math.random()*.5,r:3,v:new THREE.Vector3()}); return {I,L}; },
  _m:new THREE.Matrix4(), _q:new THREE.Quaternion(), _s:new THREE.Vector3(),
  upd(F,dt){ const kc=this.keepOut&&F===this.near&&R1.g?R1.g.localToWorld(V3(0,1,-5)):null; for(const o of F.L){ o.p.addScaledVector(o.v,dt);
      if(kc){ const d=o.p.clone().sub(kc), L=d.length(), mn=o.r+16; if(L<mn){ d.divideScalar(L||1); o.p.copy(kc).addScaledVector(d,mn); const vn=o.v.dot(d); if(vn<0) o.v.addScaledVector(d,-2*vn); } } o.q.premultiply(this._q.setFromAxisAngle(o.ax,o.ws*dt)); F.I[o.k].setMatrixAt(o.j,this._m.compose(o.p,o.q,this._s.setScalar(o.r))); } F.I.forEach(m=>m.instanceMatrix.needsUpdate=true); },

  /* ============ ① 비행 ============ */
  // 4.23 사용자 : 조종은 온전히 내 손에 — 저절로 끌려가거나 되돌아오지 않는다 · 다섯 번 부딪히면 끝 · 시간이 갈수록 돌이 빽빽해져 결국 부딪힌다
  async fly(){ SAVE.at('belt'); const {V,C}=this, {rig,head}=this.J, R=Math.random, g3=()=>(R()+R()+R()-1.5)/1.5; S.phase='cut'; stamp('구조정 R-1 · 조종석','2091.07.22 · 도약 중단'); SEEK.dim(.5,0);
    for(const o of this.far.L){ const a=R()*6.28, d=150+R()*420; o.r=14+R()*R()*52; o.p.set(Math.cos(a)*d,Math.sin(a)*d*.55,-150+R()*1500); o.ws=.02+R()*.06; o.v.set(0,0,0); if(Math.hypot(o.p.x,o.p.y)<o.r*1.5+70) o.p.multiplyScalar(1.8); }
    let dens=0;      // 0 → 1 : 시간이 갈수록 앞길에 놓이는 돌이 늘고 커진다
    const fw=new THREE.Vector3(0,0,1), rt=new THREE.Vector3(), up=new THREE.Vector3();
    const place=(o,z0,z1)=>{ const aim=R()<.3+.6*dens; o.r=aim?2+R()*(3.5+3*dens):1.2+R()*R()*8; const z=z0+R()*(z1-z0), w=aim?10+14*(1-dens):105; rt.set(1,0,0).applyQuaternion(rig.quaternion); up.set(0,1,0).applyQuaternion(rig.quaternion);
      o.p.copy(rig.position).addScaledVector(fw,z).addScaledVector(rt,g3()*w).addScaledVector(up,g3()*w*.8); o.v.set(g3()*1.6,g3()*1.2,g3()*1.2); o.ws=.1+R()*.5; };
    this.near.L.forEach(o=>place(o,130,560));
    let v=0, yaw=0, pit=0, wy=0, wp=0, hits=0, live=false, cool=0, pb=1, t=0, exiting=false;      // exiting : 50초를 버텨 지대를 빠져나가는 중 (기수는 별 쪽으로 · 돌을 다시 앞에 놓지 않는다)
    let amb=6;      // 4.26 : 빠르게 날아드는 돌 — 지금 배가 갈 자리를 겨눠 곧게 온다 (쫓아오지 않는다 · 재빨리 기수를 틀면 피한다)
    const E=this.E; E.className=''; E.querySelector('.k').textContent='선체 충돌'; const de=E.querySelector('.d'), be=E.querySelector('.bar i'), he=E.querySelector('.h');
    // 끌기 : 끈 만큼 기수가 돈다 (손을 떼면 그 방향 그대로 — 되돌아가지 않는다)
    window.dragHook=(dx,dy)=>{ if(!live||TALK.on) return; const k=IS_TOUCH?.0042:.003; wy-=dx*k; wp+=dy*k; };
    const a=new THREE.Vector3(), c=new THREE.Vector3();
    const f=this.tick(dt=>{ const K=keys; if(live&&!TALK.on){ t+=dt; dens=Math.min(1,t/35); wy+=((K.ArrowLeft||K.KeyA?1:0)-(K.ArrowRight||K.KeyD?1:0))*1.1*dt; wp+=((K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0))*.9*dt; }
      if(!exiting){ const y0=yaw; yaw=lerp(yaw,wy,Math.min(1,dt*7)); wp=clamp(wp,-1.25,1.25); pit=lerp(pit,wp,Math.min(1,dt*7)); const bank=clamp((yaw-y0)/Math.max(dt,.001)*-.25,-.4,.4); rig.rotation.set(pit,yaw,lerp(rig.rotation.z,bank,Math.min(1,dt*3)),'YXZ'); }
      fw.set(0,0,1).applyQuaternion(rig.quaternion); rig.position.addScaledVector(fw,v*dt); cool-=dt;
      // 갑자기 날아드는 돌 : 옆 · 위에서 나타나 배를 쫓아온다 (피하려 해도 늦다)
      if(live&&!TALK.on&&t>=amb&&hits<5){ amb=t+5+R()*4; let o=null, far=-1; for(const q of this.near.L){ if(q.fast) continue; const d=q.p.distanceToSquared(rig.position); if(d>far){ far=d; o=q; } }
        if(o){ rt.set(1,0,0).applyQuaternion(rig.quaternion); up.set(0,1,0).applyQuaternion(rig.quaternion); const sd=R()<.5?-1:1, T=1.5+R()*.6; o.r=2.4+R()*2.4; o.p.copy(rig.position).addScaledVector(fw,70+R()*30).addScaledVector(rt,sd*(30+R()*25)).addScaledVector(up,(R()-.5)*40);
          c.copy(rig.position).addScaledVector(fw,v*T); o.v.copy(c).sub(o.p).divideScalar(T); o.fast=true; AUDIO.noise(.5,.18,0,1800,'highpass'); AUDIO.tone(1400,.35,'sawtooth',.03,0,-900); } }
      // 뒤로 지나갔거나 옆으로 멀어진 돌은 다시 앞에 (지금 가는 쪽으로)
      for(const o of this.near.L){ a.copy(o.p).sub(rig.position); const al=a.dot(fw), lat=Math.sqrt(Math.max(0,a.lengthSq()-al*al)); if(!exiting&&(al<-40||lat>220||al>720)){ o.fast=false; place(o,330-200*dens,640); } }
      // 부딪힘 : 배 = 코(+2 m)에서 꼬리(−12 m)까지의 막대
      let th=[]; if(live) for(const o of this.near.L){ a.copy(o.p).sub(rig.position); const z=clamp(a.dot(fw),-11,1.5); c.copy(rig.position).addScaledVector(fw,z); const d=c.distanceTo(o.p), hit=o.r*.92+1.9;
          if(d<hit&&cool<=0){ cool=1.8; hits++; o.fast=false; const n=o.p.clone().sub(c).normalize(); o.p.addScaledVector(n,hit-d+.8); o.v.addScaledVector(n,9).addScaledVector(fw,v*.7); this.shake(.06+.012*o.r,.8); this.thud(.6); AUDIO.noise(.6,.4,0,700); FX.flash('#ff2a10',300); E.classList.add('bad'); setTimeout(()=>E.classList.remove('bad'),700);
            he.textContent=hits>=5?'':['','선체에 부딪혔다','또 부딪혔다 — 선체가 깎인다','선체 손상이 크다','한 번만 더 맞으면 위험하다'][hits]; if(hits===3) toast('VEGA · 선체 손상 60 %. 조심하십시오',2200); }
          const tt=a.dot(fw)/Math.max(v,1); if(tt>.3&&tt<5.5){ const miss=Math.sqrt(Math.max(0,a.lengthSq()-a.dot(fw)**2)); if(miss<o.r+4.2) th.push([tt,o]); } }
      pb-=dt; if(live&&pb<0){ pb=.5+R()*1.6; AUDIO.noise(.05,.08+R()*.1,0,2600+R()*2000); if(R()<.4) AUDIO.tone(900+R()*900,.04,'triangle',.03); }
      if(live&&cool<-.8) he.textContent='';
      de.textContent=hits+' / 5'; be.style.width=(100-hits*20)+'%'; this.J.cam(); });
    SEEK.L.forEach(l=>{ if(l.isHemisphereLight) l.color.set(0xffd9a8); }); AUDIO.hum(.5,42); MUSIC.play('space',{fade:2});
    await fade(false,1200); $('#fade').style.background=''; this.shake(.09,1.2); AUDIO.noise(1.2,.3,0,400); S.phase='play'; over(2.5,e=>v=20*e);
    await TALK.say([V('도약 중단. 예정보다 앞에서 주름길 밖으로 튕겨 나왔습니다.'),C('뭐에 걸린 거야?'),V('돌입니다. 별을 두르는 소행성 지대 — 1호는 이 지대 바로 너머에 있습니다.'),C('소행성대는 원래 텅 비어 있잖아. 돌과 돌 사이가 수십만 킬로미터는 된다고.'),V('보통은 그렇습니다. 이곳은 큰 천체 하나가 부서진 지 얼마 되지 않았습니다. 조각들이 아직 흩어지지 못했습니다.'),
      V(byDevice('자동 회피는 이 밀도를 감당하지 못합니다. 직접 모십시오 — 화면을 끌거나 방향키로 기수를 돌립니다.','자동 회피는 이 밀도를 감당하지 못합니다. 직접 모십시오 — 화면을 끌어 기수를 돌립니다.')),V('선체는 다섯 번까지 버팁니다. 빠르게 날아드는 돌도 있습니다.'),C('…지나간다.')]);
    live=true; E.classList.add('on'); goal(byDevice('돌을 피해 간다 — 화면을 끌거나 방향키로 기수를 돌린다','돌을 피해 간다 — 화면을 끌어 기수를 돌린다')); over(3,e=>v=20+14*e);
    await until(()=>{ if(t>25&&!this._dsay){ this._dsay=1; toast('VEGA · 돌이 점점 빽빽해집니다',2200); } return hits>=5||t>=50; });
    // 4.32 : 50초를 버텼다 → 지대를 빠져나온다 (기수가 별 쪽으로 · 돌이 옆으로 비켜 뒤로 사라진다) → 안심한 순간 위에서 큰 돌이 내리꽂힌다 → 충돌 장면
    //   (예전 : 90초를 버텨야 끝나 잘 피하는 아이들은 너무 오래 피했다 · 다섯 번 맞으면 그대로 충돌 장면)
    if(hits<5){ live=false; exiting=true; this.near.L.forEach(o=>o.fast=false); window.dragHook=()=>{}; goal(''); E.classList.remove('on');
      this.near.L.forEach(o=>{ a.copy(o.p).sub(rig.position); const al=a.dot(fw); c.copy(a).addScaledVector(fw,-al); const L=c.length()||1; o.v.copy(c).multiplyScalar((16+R()*16)/L); });      // 길에서 비켜난다
      const q0=rig.quaternion.clone(), q1=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),this.SUN); over(3.2,e=>rig.quaternion.copy(q0).slerp(q1,e*e*(3-2*e))); over(3,e=>v=34+26*e);
      AUDIO.noise(1.2,.12,0,900); await TALK.say([V('소행성 지대를 벗어납니다. 앞이 트였습니다.'),C('…빠져나왔다.')]); await sleep(900);
      // 위에서 큰 돌 : 짧은 경고 → 앞 위쪽에서 기수로 내리꽂힌다
      const bg=new THREE.Mesh(this.geo[1],this.rmat); bg.scale.setScalar(10); this.add(bg); const o0=new THREE.Vector3(); up.set(0,1,0).applyQuaternion(rig.quaternion); o0.copy(up).multiplyScalar(80).addScaledVector(fw,55);
      for(let i=0;i<3;i++) AUDIO.tone(1250,.12,'square',.07,i*.18); toast('VEGA · 위에서 —',1400); this.shake(.02,1.6);
      await over(1.7,(e,k)=>{ const q=Math.pow(k,1.35); bg.position.copy(rig.position).addScaledVector(fw,3).addScaledVector(o0,1-q); bg.rotation.set(k*2.2,k*1.4,0); });
      bg.parent&&bg.parent.remove(bg); }
    // 다섯 번째 : 큰 충돌
    live=false; this.near.L.forEach(o=>o.fast=false); this.off(f); window.dragHook=()=>{}; goal(''); this.near.L.forEach(o=>{ o.lock=false; o.v.multiplyScalar(.12); }); E.classList.remove('on'); },
  ringTex(){ return this._rt||(this._rt=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.strokeStyle='#fff'; x.lineWidth=7; x.beginPath(); x.arc(64,64,52,0,7); x.stroke(); return new THREE.CanvasTexture(c); })()); },

  /* ============ 충돌 → 도는 배를 멈춘다 ============ */
  red(on){ this.alarm=on; if(on&&!this._rf) this._rf=this.tick(dt=>{ this.rl.intensity=this.alarm&&!document.body.classList.contains('eva')?.35+.5*Math.max(0,Math.sin(S.t*3.6)):0; this._at=(this._at||0)-dt; if(this.alarm&&this._at<=0&&!this.vac){ this._at=1.75; AUDIO.tone(740,.22,'square',.028); AUDIO.tone(560,.28,'square',.028,.24); } }); },
  // 둘레의 돌을 천천히 떠 있게 (배 가까이는 비운다)
  scatter(){ const R=Math.random, g3=()=>(R()+R()+R()-1.5)/1.5, c=this.J.rig.position; for(const o of this.near.L){ o.lock=true; const a=R()*6.28, z=2*R()-1, d=36+R()*R()*210, s=Math.sqrt(1-z*z); o.p.set(c.x+Math.cos(a)*s*d,c.y+z*d*.7,c.z+Math.sin(a)*s*d); o.r=.4+R()*R()*(d*.05+1.5); o.v.set(g3(),g3(),g3()).multiplyScalar(.5); o.ws=.05+R()*.25; }
    for(const o of this.far.L){ const a=R()*6.28, d=190+R()*460; o.r=8+R()*R()*44; o.p.set(c.x+Math.cos(a)*d,c.y+(R()-.5)*d*.7,c.z+Math.sin(a)*d); o.v.set(0,0,0); } },
  calm(){ this.scatter(); const {rig}=this.J; this.drift=this.tick(dt=>{ rig.rotateY(.012*dt); rig.rotateX(.004*dt); if(R1.seated) this.J.cam(); }); return Promise.resolve(); },
  async crash(){ SAVE.at('crash'); const {V,C}=this, {rig,head}=this.J; S.phase='cut'; FX.flash('#ffffff',900); this.shake(.34,1.8); AUDIO.noise(1.6,.7,0,520); AUDIO.tone(44,1.8,'sawtooth',.16,0,-14); this.thud(.8); SEEK.dim(.02,.12); this.lamp.intensity=0; MUSIC.play(null,{fade:.4}); AUDIO.hum(0,30); this.scatter();
    const av=new THREE.Vector3(.42,-1.7,0); let roll=.9, idle=0, on=false; const f=this.tick(dt=>{ if(on){ const K=keys, ky=((K.ArrowLeft||K.KeyA?1:0)-(K.ArrowRight||K.KeyD?1:0)), kx=((K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0)); av.y+=ky*.5*dt; av.x+=kx*.4*dt; if(ky||kx) idle=0; roll*=1-Math.min(1,dt*.5); } rig.rotateX(av.x*dt); rig.rotateY(av.y*dt); rig.rotateZ(roll*dt); this.J.cam(); });
    await sleep(1500); this.red(true); SEEK.dim(.05,.6); AUDIO.noise(.8,.2,0,900); await sleep(700);
    S.phase='play'; await TALK.say([V('충돌. 엔진 정지. 자세 제어 장치 손상. 배가 돌고 있습니다.'),V(byDevice('보조 분사기는 살아 있습니다. 별이 흐르는 쪽으로 화면을 끌어(또는 방향키) 회전을 멈추십시오.','보조 분사기는 살아 있습니다. 별이 흐르는 쪽으로 화면을 끌어 회전을 멈추십시오.'))]);
    goal(byDevice('회전을 멈춘다 — 별이 흐르는 쪽으로 화면을 끈다 (또는 방향키)','회전을 멈춘다 — 별이 흐르는 쪽으로 화면을 끈다')); on=true; let pf=0; const E=this.E; E.className='on spin'; E.querySelector('.k').textContent='배의 회전'; const de=E.querySelector('.d'), be=E.querySelector('.bar i'), he=E.querySelector('.h');
    const ar=document.createElement('div'); ar.className='arrow'; ar.innerHTML='<i></i>'; E.appendChild(ar);
    window.dragHook=(dx,dy)=>{ if(TALK.on) return; const k=IS_TOUCH?.0013:.00095; av.y-=clamp(dx,-60,60)*k; av.x+=clamp(dy,-60,60)*k; idle=0; if(S.t>pf&&Math.hypot(dx,dy)>3){ pf=S.t+.28; SFX.play('thruster',{vol:.5}); AUDIO.noise(.2,.08,0,1500); } };
    // 별은 기수가 도는 반대쪽으로 흐른다 : 화면에서 (av.y, −av.x) … 그쪽으로 끌면 회전이 준다
    await until(dt=>{ idle+=dt; const w=Math.hypot(av.x,av.y); de.textContent=w<.1?'거의 멈췄다':(w*57.3).toFixed(0)+'° / 초'; be.style.width=Math.min(100,w/1.8*100)+'%'; ar.style.transform=`translate(-50%,-50%) rotate(${Math.atan2(-av.x,av.y)}rad)`; ar.style.opacity=w>.12?1:0; if(w<.12) av.multiplyScalar(1-Math.min(1,dt*2.5)); return w<.03; });
    ar.remove(); E.classList.remove('on','spin'); goal(''); this.off(f); window.dragHook=()=>{}; await this.calm(); this.ok(); toast('회전 정지',1600); },
  ok(){ AUDIO.tone(880,.12,'sine',.06); AUDIO.tone(1320,.18,'sine',.05,.1); },
  // 오른쪽 아래 큰 단추 : 누르고 있는 동안 on · 누를 때마다 fn (4.23 — '아래로 끌기' 대신)
  holdBtn(text,fn){ const b=document.createElement('button'); b.id='holdbtn'; b.textContent=text; document.body.appendChild(b); const o={el:b,on:false,remove(){ b.remove(); }};
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); o.on=true; b.classList.add('on'); fn&&fn(); }); ['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>{ o.on=false; b.classList.remove('on'); })); requestAnimationFrame(()=>b.classList.add('show')); return o; },

  /* ============ ③ 무엇이 망가졌나 (홀로그램) → 나갈 채비 ============ */
  // 해가 벽을 뚫고 배 안을 밝히지 않게 (그림자 계산이 없다) : 안을 걸을 때는 햇빛을 줄인다
  shade(k,d=1.2){ const a=this.sk; return over(d,e=>this.sk=a+(k-a)*e); },
  async damage(){ const {V,C}=this, {head}=this.J; S.phase='play'; { const y0=head.y,p0=head.p; await over(.6,e=>{ head.y=y0*(1-e); head.p=p0+(-.02-p0)*e; }); }
    // 배의 홀로그램 : 겉모습을 푸른 선으로 · 붉은 점 = 망가진 곳
    const H=new THREE.Group(), s=.058, M=new THREE.Group(); this.add(H,R1.g); H.position.set(0,1.05,.05); H.rotation.y=Math.PI; H.add(M); const mw=new THREE.MeshBasicMaterial({color:SEEK.lin(0x4fb4ea),transparent:true,opacity:.16,wireframe:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}), mf=new THREE.MeshBasicMaterial({color:SEEK.lin(0x2a78b0),transparent:true,opacity:.1,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,side:THREE.DoubleSide});
    this.ext.traverse(o=>{ if(!o.isMesh||/^(tool|sleeve|hook|bolt)/.test(o.name)) return; [mf,mw].forEach((mt,i)=>{ if(i&&!/hull|pipe|dark|rad/.test(o.material.name)) return; const m=new THREE.Mesh(o.geometry,mt); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.renderOrder=8; m.frustumCulled=false; M.add(m); }); });
    M.scale.setScalar(s); M.position.set(0,0,0); const inner=new THREE.Group(); while(M.children.length) inner.add(M.children[0]); inner.position.set(0,-1.2,5); M.add(inner);
    const dots=[[0,3.1,-6.4],[.4,3.1,-6.2],[-.5,3.1,-6.5]].map((p,i)=>{ const d=new THREE.Sprite(SEEK.smat(0xff3a20)); d.scale.setScalar(i?1:2.2); d.position.set(...p); d.renderOrder=12; inner.add(d); d.visible=false; return d; }); const lb=SEEK.label('엔진 냉각관 파열',{h:.07,color:'#ff9a80'}); lb.position.set(0,.36,0); H.add(lb); lb.visible=false;
    const f=this.tick(dt=>{ M.rotation.y+=dt*.35; dots.forEach(d=>d.material.opacity=.5+.5*Math.sin(S.t*7)); }); M.rotation.set(.42,-.7,0,'XYZ');
    await TALK.say([{...V('손상을 띄웁니다.'),fx:()=>{ SEEK.hum(); SEEK.show(H,true); }},{...V('선체 위쪽. 무언가 박히면서 엔진 냉각관이 끊어졌습니다.'),fx:()=>{ dots.forEach(d=>d.visible=true); lb.visible=true; AUDIO.tone(220,.3,'square',.04); }},C('엔진은?'),V('멀쩡합니다. 하지만 냉각 없이 켜면 40초 만에 녹습니다.'),C('안에서 고칠 방법은.'),V('없습니다. 밖에서 관을 갈아 끼워야 합니다.'),C('…나가야 한다는 거군.'),V('다음 돌 무리까지 스무 분쯤 남았습니다. 해치 방에서 우주복을 입으십시오.')]);
    SEEK.hum(); await SEEK.show(H,false,.6); this.off(f); R1.g.remove(H); },
  // 칸막이 문 (로비 ↔ 해치 방) : 두 짝이 옆에서 나와 닫힌다
  buildDoor(){ const g=new THREE.Group(), m=new THREE.MeshStandardMaterial({color:0x4a5058,roughness:.6,metalness:.25}), y=new THREE.MeshStandardMaterial({color:0xb87a14,roughness:.7}); this.dl=[-1,1].map(s=>{ const l=new THREE.Group(), p=new THREE.Mesh(new THREE.BoxGeometry(.53,2.06,.07),m), st=new THREE.Mesh(new THREE.BoxGeometry(.06,2.06,.076),y); p.position.set(0,1.03,0); st.position.set(-s*.21,1.03,0); l.add(p,st); l.userData.s=s; g.add(l); return l; }); g.position.set(0,0,-9.62); this.add(g,R1.g); this.door(0); this.closed=false; addBox(-.8,-9.72,.8,-9.52,()=>this.closed); },
  door(k){ this.dl.forEach(l=>{ l.position.x=l.userData.s*(.26+.54*(1-k)); l.visible=k>0; }); this.closed=k>.5; },
  vacuum(on){ this.vac=on; AUDIO.hum(0,30); if(on) MUSIC.play(null,{fade:2}); },
  look(){ window.dragHook=(dx,dy,e)=>{ if(R1.seated){ const h=this.J.head,k=IS_TOUCH?.004:.003; h.y=clamp(h.y-dx*k,-1.1,1.1); h.p=clamp(h.p-dy*k,-.6,.5); return; } if(!P.free&&!P.look) return; const k=e&&e.pointerType==='touch'?.0048:.0032; P.yaw-=dx*k; P.pitch=clamp(P.pitch-dy*k,-1.35,1.35); }; },
  async prep(){ SAVE.at('eva'); const {V,C}=this; this.shade(.03); this.look(); R1.view='…창밖으로 돌이 천천히 지나간다. 소리 하나 없이.'; await R1.stand(this.J.head);
    R1.on.hatch=()=>TALK.say([V('우주복부터 입으십시오.')]); await R1.task('locker','우주복을 입는다 — 해치 방(맨 뒤) 보관함'); delete R1.on.hatch;
    // 우주복
    S.phase='cut'; P.free=false; goal(''); await camTo({x:0,z:-10.6,yaw:Math.PI/2,pitch:-.1,eye:1.5},.8); await DO.doors(true); SFX.play('cloth'); const hs=[HANDS.make('R'),HANDS.make('L')], sp=DO.D.suits&&DO.D.suits[0]; if(sp){ const c=DO.gp(sp,V3(0,.15,.1)); await Promise.all(hs.map((h,i)=>HANDS.enter(h,R1.g,c.clone().add(V3(0,0,i?.16:-.16)),V3(0,1,0),.6))); }
    await fade(true,700); hs.forEach(h=>HANDS.remove(h)); if(sp) sp.visible=false; SFX.play('cloth'); await sleep(900); SFX.play('cloth'); await sleep(600); DO.leaf(0); DO.D.il.intensity=0; SFX.play('locker_close',{vol:.6}); await sleep(400); HANDS.suit=true; this.o2=100; HELMET.on(true); this.hl.intensity=.6; this.o2hud(); await fade(false,1000);
    await TALK.say([V('우주복 기밀 정상. 산소 100 퍼센트.'),C('출발 전에 점검해 두길 잘했군.'),V('칸막이를 닫고, 해치 방의 공기를 빼겠습니다.')]);
    S.phase='cut'; await camTo({x:0,z:-10.5,yaw:Math.PI,pitch:0,eye:1.66},.8); SFX.play('airlock',{vol:.6}); await over(1.3,e=>this.door(e)); THUD(.3); await sleep(300);
    AUDIO.noise(4.6,.3,0,2600,'highpass'); AUDIO.noise(4.6,.2,0,500); const b=FXEL('belt-air'); let t=0; toast('감압',2200); await until(dt=>{ t+=dt; if(this.alarm) this._at=.5+t; return t>4.4; }); this.vacuum(true);
    await TALK.say([C('…소리가 사라졌다. 내 숨소리밖에 안 들린다.')]); S.phase='play'; P.free=true; await R1.task('hatch','외부 해치를 연다'); await DO.wheel(-1,1.25);
    S.phase='cut'; P.free=false; goal(''); this.ext.visible=true; this.shade(.3,2.5); await camTo({x:0,z:-10.95,yaw:0,pitch:0,eye:1.55},.6); const d=R1.items.hatchdoor, x0=d.position.x; R1.hatchOpen=true; AUDIO.tone(48,1.8,'sine',.1); await over(2.2,e=>{ d.position.x=x0+1.45*e; DO.D.W.position.x=1.45*e; }); this.thud(.3); },
  O2R:.2,      /* 4.26 : 선외 활동 중 산소 초당 0.2 % — 약 8분 (대화 중에는 줄지 않는다) */
  o2hud(){ const h=document.querySelector('#helmet .hud'); if(!h||this._of) return; this._of=this.tick(dt=>{ if(!HELMET.is) return;
      if(this.o2run&&!this.dead&&!TALK.on){ this.o2=Math.max(0,this.o2-dt*this.O2R); if(this.o2<=0) this.suffocate(); }
      const base=this.o2run&&this.o2<25?1.8:1; HELMET.rate=Math.max(base,HELMET.rate+(base-HELMET.rate)*Math.min(1,dt*.09));      // 헐떡임은 천천히 가라앉는다
      const s=Math.round(this.o2); if(s!==this._os){ this._os=s; h.firstChild.textContent='EVA 우주복 · 산소 '+s+' %'; h.querySelector('i').style.width=s+'%'; h.classList.toggle('low',s<25); if(this.o2run&&s<=25&&s%5===0) AUDIO.tone(880,.12,'square',.04); } }); },
  pant(r){ HELMET.rate=Math.max(HELMET.rate,r); HELMET.t=Math.min(HELMET.t,.25); },
  // 산소가 바닥났다 → 고치러 나가는 처음(해치 앞)부터 다시
  async suffocate(){ if(this.dead) return; this.dead=true; S.phase='cut'; P.free=false; goal(''); this.pant(4.5); SFX.play('gasp',{vol:.9}); this.shake(.02,2); await sleep(2200); fade.next='산소가 바닥났다…'; await fade(true,2600); await sleep(1800); SAVE.at('site'); try{ sessionStorage.setItem('mayday.auto','1'); }catch(_){} const q=new URLSearchParams(location.search); if(q.has('s')){ q.delete('s'); location.replace(location.pathname+(String(q)?'?'+q:'')); } else location.reload(); },      // 주소의 바로 가기(?s=)는 지우고 — 남아 있으면 해치 앞이 아니라 그 장면으로 돌아갔다 (4.27)
  // 선외 이동 (4.26) : 손잡이 · 고리를 직접 눌러 옮겨 간다 — 표시 · 안내 없음 · 손이 닿는 데(2.6 m)만
  A1:V3(1.24,1.78,-12.06), A2:V3(.42,2.98,-9.0), A3:V3(.3,3.0,-7.65),
  navT(){ const T=[]; for(let k=0;k<10;k++) T.push({k,p:this.N('HR_0'+k).position.clone()}); T.push({ring:0,p:this.A1},{ring:1,p:this.A2},{ring:2,p:this.A3}); return T; },
  // 4.29 : 눈에서 그곳까지 선체 몸통 안(채운 칸)을 지나면 가려진 것 — 해치 안에서 천장을 누르면 지붕 위 손잡이가 골라져 그리로 옮겨 갔다
  hidden(p){ const st=this.rst; if(!st) return false; const e=R1.g.worldToLocal(camera.position.clone()), d=p.clone().sub(e), L=d.length(); if(L<.3) return false; d.divideScalar(L);
    for(let t=.12;t<L-.2;t+=.08){ const g=this.gidx(e.x+d.x*t,e.y+d.y*t,e.z+d.z*t); if(g>=0&&st[g]===0) return true; } return false; },
  // 누른 곳이 해치 문 구멍인가 (R-1 뒤판 · 가로 ±0.5 m · 높이 0 ~ 2.3 m)
  hatchHit(cx,cy){ const rc=this._rc||(this._rc=new THREE.Raycaster()); rc.setFromCamera(new THREE.Vector2(cx/innerWidth*2-1,-(cy/innerHeight)*2+1),camera); const inv=new THREE.Matrix4().copy(R1.g.matrixWorld).invert(), o=rc.ray.origin.clone().applyMatrix4(inv), d=rc.ray.direction.clone().transformDirection(inv);
    if(Math.abs(d.z)<1e-4) return false; const t=(-11.95-o.z)/d.z; if(t<=0||t>4) return false; const x=o.x+d.x*t, y=o.y+d.y*t; return Math.abs(x)<.5&&y>-.1&&y<2.3; },
  tapAt(){ return new Promise(res=>{ const el=$('#c'); let d=null; const dn=e=>{ d=TALK.on?null:[e.clientX,e.clientY]; }, up=e=>{ if(!d) return; const mv=Math.hypot(e.clientX-d[0],e.clientY-d[1]); d=null; if(mv>14||TALK.on||S.phase!=='play') return;
      let best=null, bd=Math.max(60,Math.min(innerWidth,innerHeight)*.09); for(const t of this.navT()){ const v=R1.g.localToWorld(t.p.clone()).project(camera); if(v.z>1) continue; const dd=Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY); if(dd<bd&&!this.hidden(t.p)){ bd=dd; best=t; } }
      if(!best&&this.ret&&this.hatchHit(e.clientX,e.clientY)) best={hatch:true,p:V3(0,1.2,-11.95)};
      if(best){ el.removeEventListener('pointerdown',dn); removeEventListener('pointerup',up); res(best); } }; el.addEventListener('pointerdown',dn); addEventListener('pointerup',up); }); },
  async nav(done){ const E=()=>V3(P.x,P.eye,P.z), far=p=>E().distanceTo(p)>2.6; this.look(); P.look=true; S.phase='play'; goal('');
    for(;;){ const t=await this.tapAt();
      if(t.hatch){ if(this.atK>2){ toast('손이 닿지 않는다',1000); continue; } if(this.clips.length){ this.thud(.14); this.shake(.012,.35); continue; } return 'hatch'; }      // 줄이 걸려 있으면 몸이 끌려 멈춘다 (글은 없다)
      // 4.30 : 안전줄은 하나 — 고리를 누르면 건다 · 걸어 둔 고리를 누르면 푼다 · 다른 고리에 걸려 있으면 아무 일도 없다 (먼저 풀어야 새로 건다 · 알려 주지 않는다)
      if(t.ring!==undefined){ if(far(t.p)){ toast('손이 닿지 않는다',1000); continue; } const on=this.clips.findIndex(c=>c.distanceTo(t.p)<.3); if(on<0&&this.clips.length){ this.thud(.05); continue; }
        S.phase='cut'; if(on>=0) await this.unclip(on); else await this.clip(t.p,'R'); await this.rest('R'); if(this.ret&&this.atK>=0) await camTo(this.down(this.atK),.6); S.phase='play'; P.look=true; continue; }      // 돌아가는 길이면 다시 발밑을 본다
      if(t.k===this.atK) continue; if(far(t.p)){ toast('손이 닿지 않는다',1000); continue; }      // 4.30 : 줄 없이도 나아간다 (대신 돌 무리에 내던져지면 우주 미아)
      // 줄 길이 : 걸어 둔 고리에서 3.3 m (A1 이면 손잡이 5 까지 · A2 면 9 까지 · A3 는 냉각관 둘레)
      const last=this.clips[0]; if(last&&last.distanceTo(t.p)>3.3){ this.thud(.14); this.shake(.012,.35); toast('안전줄이 팽팽하다',1200); continue; }
      await this.moveTo(t.k,.9); this.atK=t.k; S.phase='play'; P.look=true; if(done(t.k)) return t.k; } },
  // 4.29 : 해치 문턱에서 몸을 반쯤 내민 자리 — 바깥 벽의 고리(A1) · 첫 손잡이가 보이게 (예전 : 문틀 안이라 고리가 가려져 벽을 마구 눌렀다)
  door0(){ const x=.15, z=-12.45; return {x,z,eye:1.5,yaw:Math.atan2(-(this.A1.x-x),-(this.A1.z-z))+.35,pitch:-.05}; },
  // 고리 없이 해치를 벗어났다 : 손이 미끄러져 배에서 멀어진다 → 우주 미아 → 해치로
  async lost(){ S.phase='cut'; goal(''); for(const s of ['R','L']){ const o=this.H[s]; o.on=false; HANDS.pose(o.h,'open',.15); } SFX.play('gasp',{vol:.8}); this.pant(3.6); this.thud(.08);
    let t=0; await until(dt=>{ t+=dt; P.z-=dt*(.8+t*.5); P.eye+=dt*.35; P.x+=dt*.3; P.yaw+=dt*.3; P.pitch=clamp(P.pitch+dt*.12,-1.2,1.2); this.roll+=dt*.25; return t>6.5; });
    fade.next='우주 미아가 되었다…'; await fade(true,1800); await sleep(2200); for(const s of ['R','L']) HANDS.remove(this.H[s].h); this.hands(); this.roll=0; Object.assign(P,this.door0()); this.atK=-1; await fade(false,1400); S.phase='play'; P.look=true; },
  /* ============ ④ 선체 위로 ============ */
  // 손잡이마다 : 눈 자리 · 고개 (k ≥ 3 은 선체 위 — 손잡이에서 0.75 m 뒤)
  node(k){ const h=this.N('HR_0'+k).position, pi=Math.PI; if(k===0) return {x:1.0,z:-12.92,eye:1.42,yaw:pi+.45,pitch:-.12}; if(k===1) return {x:.62,z:-12.92,eye:1.98,yaw:pi,pitch:.12}; if(k===2) return {x:.1,z:-12.86,eye:2.62,yaw:pi,pitch:-.02}; if(k===3) return {x:0,z:-12.1,eye:3.4,yaw:pi,pitch:-.3}; if(k===8) return {x:0,z:-7.14,eye:3.62,yaw:pi,pitch:-.6}; if(k===9) return {x:0,z:-5.72,eye:3.42,yaw:pi,pitch:-.08}; return {x:0,z:h.z-.8,eye:3.5,yaw:pi,pitch:-.36}; },
  // 손 : 쥔 자리를 g 좌표로 들고 있다가 매 프레임 팔을 어깨에 맞춘다
  // 놓기 : 팔뚝이 늘 어깨를 향하게 — 엄지 방향 x 를 팔뚝에 수직으로 바로잡는다 (HANDS.put 은 그 반대라 옆으로 쥘 때 팔이 꺾였다)
  put(h,p,x){ const z=HANDS.shoulder(h.side).sub(p).normalize(), X=x.clone().addScaledVector(z,-x.dot(z)); if(X.lengthSq()<.01) X.set(0,1,0).addScaledVector(z,-z.y); HANDS.put(h,p,X.normalize(),z); },
  hands(){ this.H={R:{h:HANDS.make('R','open')},L:{h:HANDS.make('L','open')}}; this.last='L'; this.hf=this.hf||this.tick(()=>{ if(!this.H) return; for(const s of ['R','L']){ const o=this.H[s]; if(o.on&&o.h.g.parent) this.put(o.h,o.p,o.x); } }); },
  grabAt(k,s){ const h=this.N('HR_0'+k).position, f=this.ret&&k>=3?-1:1; if(k===0) return {p:V3(h.x,h.y+(s==='R'?.12:-.12),h.z),x:V3(0,1,0)}; return {p:V3(h.x+(s==='R'?-.15:.15)*f,h.y,h.z),x:V3((s==='R'?1:-1)*f,.12,0)}; },
  // 4.30 : 돌아갈 때의 눈 — 지붕(k ≥ 3)에선 꼬리 쪽을 보고 발밑으로 · 뒤판(k ≤ 2)에선 배를 보고 아래로 (예전 : 몸을 돌려 뒤를 보며 눌러야 했다)
  down(k){ const h=this.N('HR_0'+k).position, n=this.node(k); if(k>=3) return {x:0,z:h.z+.35,eye:3.45,yaw:0,pitch:-.7}; if(k===0) return Object.assign(n,{yaw:Math.atan2(n.x,-(-11.95-n.z)),pitch:-.3}); return Object.assign(n,{pitch:k===1?-.8:-.9}); },      // 손잡이 0 : 해치 문을 본다
  async hold(s,k,dur=.32){ const o=this.H[s], {p,x}=this.grabAt(k,s); o.on=false; if(!o.h.g.parent) await HANDS.enter(o.h,R1.g,p.clone().add(V3(0,.1,-.06)),x,.45); else { HANDS.pose(o.h,'open',.12); const m=o.h.g.position.clone().lerp(p,.5).add(V3(0,.13,-.1)); await HANDS.to(o.h,m,x,dur*.6); await HANDS.to(o.h,p.clone().add(V3(0,.06,-.02)),x,dur*.5); } HANDS.pose(o.h,'grip',.16); await HANDS.to(o.h,p,x,.14); o.p=p; o.x=x; o.on=true; this.thud(.07); },
  async moveTo(k,dur=1.0){ S.phase='cut'; const a=this.last==='R'?'L':'R', b=this.last; await this.hold(a,k); SFX.play('cloth',{vol:.22}); const m=camTo(this.ret?this.down(k):this.node(k),dur); await sleep(dur*430); await this.hold(b,k,.3); await m; this.last=b; S.phase='play'; },
  // 빛나는 고리를 눌러 그것을 잡는다 (화면을 끌면 둘러본다 · W / E / 스페이스)
  //   고리가 화면 밖이면 그쪽으로 고개를 돌려 준다 · 그래도 밖이면(다른 데를 보면) 화면 가장자리에 화살표 (4.19 : 디벗에서는 고리를 못 찾아 나아갈 수 없었다)
  next(p,text){ if(text!==undefined) goal(text); const s=this.mark; s.position.copy(p); s.visible=true; P.look=true; S.phase='play'; let d=null; { const v=R1.g.localToWorld(p.clone()).project(camera); if((v.z>1||Math.abs(v.x)>.72||Math.abs(v.y)>.66)&&!camAnim) camTo({yaw:yawTo(p.x,p.z),pitch:clamp(pitchTo(p.x,p.y,p.z),-1.2,1.2)},.7); }
    let ar=$('#ringarrow'); if(!ar){ ar=document.createElement('div'); ar.id='ringarrow'; document.body.appendChild(ar); }
    if(this._af) this.off(this._af); const af=this._af=this.tick(()=>{ if(!s.visible){ this.off(af); ar.classList.remove('on'); return; } const v=camera.worldToLocal(R1.g.localToWorld(p.clone())), n=v.clone().applyMatrix4(camera.projectionMatrix), out=v.z>0||Math.abs(n.x)>.94||Math.abs(n.y)>.9; ar.classList.toggle('on',out&&!TALK.on); if(!out) return; const a=Math.atan2(-v.y,v.x); ar.style.left=(50+Math.cos(a)*42)+'%'; ar.style.top=(50+Math.sin(a)*38)+'%'; ar.style.transform=`translate(-50%,-50%) rotate(${a}rad)`; });
    return new Promise(res=>{ const el=$('#c');
      const sc=()=>{ const v=R1.g.localToWorld(p.clone()).project(camera); return v.z>1?null:[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; };
      const fin=()=>{ if(TALK.on) return; this._listen(); s.visible=false; P.look=false; AUDIO.tick(); res(); }, dn=e=>d=TALK.on?null:[e.clientX,e.clientY], up=e=>{ if(!d) return; const mv=Math.hypot(e.clientX-d[0],e.clientY-d[1]); d=null; if(mv>14) return; const q=sc(); if(q&&Math.hypot(q[0]-e.clientX,q[1]-e.clientY)<Math.max(96,Math.min(innerWidth,innerHeight)*.16)) fin(); else toast('빛나는 고리를 누른다',1200); }, kd=e=>{ if(['KeyW','KeyE','Space','ArrowUp'].includes(e.code)&&!e.repeat) fin(); };
      this._listen=()=>{ el.removeEventListener('pointerdown',dn); removeEventListener('pointerup',up); removeEventListener('keydown',kd); this._listen=null; }; el.addEventListener('pointerdown',dn); addEventListener('pointerup',up); addEventListener('keydown',kd); }); },
  rail(k,text){ const h=this.N('HR_0'+k).position; return this.next(h.clone(),text).then(()=>this.moveTo(k)); },
  // 밖의 눈 : 떠 있는 몸의 흔들림 · 기울기 (R1.follow 위에 덧붙인다)
  eva(){ document.body.classList.add('eva'); P.pinY=true; P.y=0; R1.follow(true); const base=window.camHook, q=new THREE.Quaternion(), e=new THREE.Euler(); this.roll=0; this.sway=1; window.camHook=()=>{ camera.position.x+=Math.sin(S.t*.7)*.012*this.sway+(Math.random()-.5)*(this.sh||0); camera.position.y+=Math.sin(S.t*.93+1)*.014*this.sway+(Math.random()-.5)*(this.sh||0); base(); camera.quaternion.multiply(q.setFromEuler(e.set(Math.sin(S.t*.61)*.008*this.sway,0,this.roll+Math.sin(S.t*.43)*.02*this.sway))); };
    const m=this.mark=new THREE.Sprite(new THREE.SpriteMaterial({map:this.ringTex(),color:SEEK.lin(0xffc24a),transparent:true,depthTest:false,depthWrite:false,toneMapped:false})); m.renderOrder=20; this.add(m,R1.g); m.visible=false; this.tick(()=>{ m.scale.setScalar(.36+.05*Math.sin(S.t*5)); m.material.opacity=.65+.35*Math.sin(S.t*5); });
    this.fpHook=window.camHook; this.hl.intensity=.8; this.rope(); },
  /* 안전줄 (4.27) : 걸린 곳들 → 허리. 줄 마디(구간마다 MS 개)를 매 프레임 당겨 곧게 하고(장력), 배 겉면 칸(SOLID 일꾼 · 0.1 m)에 들어간 마디는 밖으로 밀어낸다
     → 선체 · 배관 · 난간 · 방열판을 휘감아 돌아간다 (예전엔 선체 단면 근사식만 피해 배관 · 고리 · 모서리를 뚫었다) */
  async ropeVox(){ if(this.rv) return this.rv; const rig=this.J.rig, q=rig.quaternion.clone(), p=rig.position.clone(); rig.quaternion.identity(); rig.position.set(0,0,0); rig.updateMatrixWorld(true);
    const v=this.ext.visible; this.ext.visible=true; const pk=SOLID.pack([this.ext]); this.ext.visible=v; rig.quaternion.copy(q); rig.position.copy(p); rig.updateMatrixWorld(true);
    const c=await SOLID.run(pk), S=new Set(), G=this.RG, st=new Uint8Array(G.nx*G.ny*G.nz);
    for(let t=0;t<c.length;t+=3){ const i=c[t], j=c[t+1]>>1, k=c[t+2]; S.add((i+2048)*16777216+(j+2048)*4096+(k+2048)); const gi=this.gidx(i*.1+.05,j*.1+.05,k*.1+.05); if(gi>=0) st[gi]=1; }
    // 바깥 : 상자 모서리에서부터 막히지 않은 칸으로 번진다 → 번지지 못한 빈 칸 = 선체 안쪽 (st 0 안쪽 · 1 겉면 · 2 바깥)
    const Q=new Int32Array(st.length); let h=0, t2=0; Q[t2++]=0; st[0]=2; const {nx,ny,nz}=G;
    while(h<t2){ const a=Q[h++], x=a%nx, y=((a/nx)|0)%ny, z=(a/(nx*ny))|0; for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){ const X=x+dx, Y=y+dy, Z=z+dz; if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz) continue; const b=X+Y*nx+Z*nx*ny; if(st[b]) continue; st[b]=2; Q[t2++]=b; } }
    // 해치가 열려 있으면 안쪽까지 바깥으로 번진다 → 선체 몸통(단면 근사) 안은 막는다
    for(let k=0;k<nz;k++){ const z=G.z0+(k+.5)*G.c; if(z<=-11.9||z>=2.4) continue; for(let j=0;j<ny;j++){ const y=G.y0+(j+.5)*G.c; if(y<-.3) continue; for(let i=0;i<nx;i++){ const x=G.x0+(i+.5)*G.c; if(Math.abs(x)<3.3&&y<this.hullTop(x)-.05){ const b=i+j*nx+k*nx*ny; if(st[b]===2) st[b]=0; } } } }
    this.rst=st; return this.rv=S; },
  RG:{x0:-6,y0:-4,z0:-17,c:.2,nx:60,ny:62,nz:112},
  gidx(x,y,z){ const G=this.RG, i=Math.floor((x-G.x0)/G.c), j=Math.floor((y-G.y0)/G.c), k=Math.floor((z-G.z0)/G.c); return i<0||j<0||k<0||i>=G.nx||j>=G.ny||k>=G.nz?-1:i+j*G.nx+k*G.nx*G.ny; },
  // (x,y,z) 둘레 r 안에 배 겉면이 있거나 · 그 자리가 선체 안쪽이면 막힘
  rhit(x,y,z,r=.07){ const S=this.rv; if(!S) return false; if(this.rst){ const g=this.gidx(x,y,z); if(g>=0&&this.rst[g]===0) return true; } const a=Math.floor((x-r)/.1), b=Math.floor((x+r)/.1), c=Math.floor((y-r)/.1), d=Math.floor((y+r)/.1), e=Math.floor((z-r)/.1), f=Math.floor((z+r)/.1);
    for(let i=a;i<=b;i++) for(let j=c;j<=d;j++) for(let k=e;k<=f;k++) if(S.has((i+2048)*16777216+(j+2048)*4096+(k+2048))) return true; return false; },
  // 막힌 마디를 밖으로 : 둘레 26 방향 중 비어 있는 쪽들의 평균으로 조금씩
  rfree(o){ for(let t=0;t<6&&this.rhit(o.x,o.y,o.z);t++){ let dx=0,dy=0,dz=0; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) for(let c=-1;c<=1;c++){ if(!a&&!b&&!c) continue; if(!this.rhit(o.x+a*.18,o.y+b*.18,o.z+c*.18)){ dx+=a; dy+=b; dz+=c; } }
      let L=Math.hypot(dx,dy,dz); if(L<1e-6){ dx=o.x; dy=o.y-1.4; dz=0; L=Math.hypot(dx,dy)||1; } o.x+=dx/L*.06; o.y+=dy/L*.06; o.z+=dz/L*.06; } return o; },
  // 줄의 첫 모양 : 바깥 칸만 지나는 가장 짧은 길 (걸린 곳이 바뀔 때만) → 마디 n 개로 고르게
  rpath(A,B,n){ const G=this.RG, st=this.rst, line=()=>{ const o=[...Array(n)].map((_,i)=>V3(0,0,0).lerpVectors(A,B,(i+1)/(n+1))); o.len=A.distanceTo(B); return o; };
    if(!st) return line();
    // 곧은 줄이 바깥 칸만 지나면 길을 찾을 필요가 없다 (배에서 떨어져 있을 때 · 대부분)
    { const d=B.clone().sub(A), L=d.length(); let clear=true; for(let t=.25;t<L-.25;t+=.1){ const g=this.gidx(A.x+d.x*t/L,A.y+d.y*t/L,A.z+d.z*t/L); if(g>=0&&st[g]!==2){ clear=false; break; } } if(clear) return line(); }
    const {nx,ny}=G, snap=p=>{ const g0=this.gidx(p.x,p.y,p.z); if(g0>=0&&st[g0]===2) return g0; for(let r=1;r<5;r++) for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++) for(let c=-r;c<=r;c++){ const g=this.gidx(p.x+a*G.c,p.y+b*G.c,p.z+c*G.c); if(g>=0&&st[g]===2) return g; } return -1; };
    // 4.29 : A* (26 방향 · 곧은 거리) — 예전 너비 우선 탐색은 한 번에 46~150 ms (PC) 라 디벗에서 줄이 길을 다시 찾을 때마다 멈칫했다
    const s0=snap(A), s1=snap(B); if(s0<0||s1<0) return line(); const nz=G.nz, NN=nx*ny*nz, HS=1<<19, W=this._as||(this._as={g:new Float32Array(NN),pv:new Int32Array(NN),op:new Uint32Array(NN),cl:new Uint32Array(NN),gen:0,hf:new Float32Array(HS),hi:new Int32Array(HS)});
    const gen=++W.gen, g=W.g, pv=W.pv, op=W.op, cl=W.cl, hf=W.hf, hi=W.hi, tx=s1%nx, ty=((s1/nx)|0)%ny, tz=(s1/(nx*ny))|0, H=c=>{ const x=c%nx-tx, y=((c/nx)|0)%ny-ty, z=((c/(nx*ny))|0)-tz; return Math.sqrt(x*x+y*y+z*z); };
    let hn=0; const push=(f,c)=>{ if(hn>=HS) return; let i=hn++; while(i>0){ const q=(i-1)>>1; if(hf[q]<=f) break; hf[i]=hf[q]; hi[i]=hi[q]; i=q; } hf[i]=f; hi[i]=c; },
      pop=()=>{ const top=hi[0], f=hf[--hn], c=hi[hn]; let i=0; for(;;){ let k=2*i+1; if(k>=hn) break; if(k+1<hn&&hf[k+1]<hf[k]) k++; if(hf[k]>=f) break; hf[i]=hf[k]; hi[i]=hi[k]; i=k; } hf[i]=f; hi[i]=c; return top; };
    const NB=this._nb||(this._nb=(()=>{ const o=[]; for(let dz=-1;dz<=1;dz++) for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) if(dx||dy||dz) o.push([dx,dy,dz,Math.hypot(dx,dy,dz)]); return o; })());
    g[s0]=0; pv[s0]=-1; op[s0]=gen; push(H(s0),s0); let ok=false, it=0;
    while(hn&&it++<90000){ const c=pop(); if(cl[c]===gen) continue; cl[c]=gen; if(c===s1){ ok=true; break; } const x=c%nx, y=((c/nx)|0)%ny, z=(c/(nx*ny))|0, gc=g[c];
      for(const [dx,dy,dz,w] of NB){ const X=x+dx, Y=y+dy, Z=z+dz; if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz) continue; const b=X+Y*nx+Z*nx*ny; if(st[b]!==2||cl[b]===gen) continue; const gb=gc+w; if(op[b]===gen&&gb>=g[b]) continue; op[b]=gen; g[b]=gb; pv[b]=c; push(gb+H(b),b); } }
    if(!ok) return line(); const pts=[A.clone()]; for(let a=s1;a>=0;a=pv[a]){ const x=a%nx, y=((a/nx)|0)%ny, z=(a/(nx*ny))|0; pts.splice(1,0,V3(G.x0+(x+.5)*G.c,G.y0+(y+.5)*G.c,G.z0+(z+.5)*G.c)); } pts.push(B.clone());
    let L=0; const cum=[0]; for(let i=1;i<pts.length;i++){ L+=pts[i].distanceTo(pts[i-1]); cum.push(L); }
    const out=[...Array(n)].map((_,i)=>{ const d=L*(i+1)/(n+1); let k=1; while(k<cum.length-1&&cum[k]<d) k++; const f=(d-cum[k-1])/Math.max(1e-6,cum[k]-cum[k-1]); return V3(0,0,0).lerpVectors(pts[k-1],pts[k],f); }); out.len=L; return out; },
  // 겉면의 바깥쪽 : 둘레에서 비어 있는 방향들의 평균
  rnorm(p){ let dx=0,dy=0,dz=0; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) for(let c=-1;c<=1;c++){ if(!a&&!b&&!c) continue; if(!this.rhit(p.x+a*.2,p.y+b*.2,p.z+c*.2,.05)){ dx+=a; dy+=b; dz+=c; } } const L=Math.hypot(dx,dy,dz)||1; return V3(dx/L,dy/L,dz/L); },
  // 줄이 선체 속(비어 있는 안쪽)을 지나는 첫 모양을 겉면 밖으로 — 처음 걸 때 · 걸린 곳이 바뀔 때만
  hullTop(x){ const a=Math.abs(x); return a<1?2.88:a<1.74?2.88-(a-1)*.51:a<3.45?2.5-(a-1.74)*.88:-9; },
  hullOut(o){ if(o.z<=-11.95||o.z>=2.6||o.y<-.4) return o; const top=this.hullTop(o.x); if(o.y>=top+.04) return o; if(o.z<-11.5&&(o.z+11.95)<(top-o.y)) o.z=-12.0; else o.y=top+.05; return o; },
  /* 안전줄 (4.29) : 진짜 줄처럼 — 마디(0.12 m 간격)가 관성으로 떠다니고, 줄 길이보다 벌어질 때만 당긴다(느슨하면 휘어 뜬다) · 조금씩 펴지는 힘
     · 배 겉면 칸에 닿은 마디는 밖으로 밀고 미끄러진다 · 줄 길이 = 겉면을 돌아가는 가장 짧은 길 × 여유(slack — 내던져질 땐 0 = 팽팽)
     · 그리기 : 마디를 Catmull-Rom 으로 부드럽게 이은 관 하나 (예전 : 막대 토막을 이어 붙여 마디마다 꺾이고, 마디가 듬성해 모서리를 뚫었다) */
  rope(){ const RAD=.012, SIDES=8, MAXV=440, pos=new Float32Array(MAXV*SIDES*3), nor=new Float32Array(MAXV*SIDES*3), idx=new Uint16Array((MAXV-1)*SIDES*6);
    for(let i=0,o=0;i<MAXV-1;i++) for(let j=0;j<SIDES;j++){ const a=i*SIDES+j, b=i*SIDES+(j+1)%SIDES; idx[o++]=a; idx[o++]=a+SIDES; idx[o++]=b; idx[o++]=b; idx[o++]=a+SIDES; idx[o++]=b+SIDES; }
    const geo=new THREE.BufferGeometry(), pa=new THREE.BufferAttribute(pos,3), na=new THREE.BufferAttribute(nor,3); pa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position',pa); geo.setAttribute('normal',na); geo.setIndex(new THREE.BufferAttribute(idx,1)); geo.setDrawRange(0,0);
    const mesh=this.ropeM=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xdfe2e4,roughness:.75,metalness:0,side:THREE.DoubleSide})); mesh.frustumCulled=false; this.add(mesh,R1.g); this.clips=[]; this.clipM=[]; this.ropeVox();
    const SP=.12, segs=new Map(), tmp=V3(0,0,0), mid=V3(0,0,0), T=V3(0,0,0), N=V3(0,0,0), Bn=V3(0,0,0), nv=V3(0,0,0), cnt=L=>clamp(Math.round(L/SP),6,60);
    const resample=(pts,n)=>{ const cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+pts[i].distanceTo(pts[i-1])); const L=cum[cum.length-1]||1e-6, out=[]; let k=1;
      for(let i=1;i<=n;i++){ const d=L*i/(n+1); while(k<cum.length-1&&cum[k]<d) k++; out.push(V3(0,0,0).lerpVectors(pts[k-1],pts[k],(d-cum[k-1])/Math.max(1e-6,cum[k]-cum[k-1]))); } return out; };
    // 구간 하나 (A 걸린 곳 → B : 다음 고리 또는 허리)
    const seg=(A,B,key)=>{ let S=segs.get(key);
      const init=()=>{ const r=this.rpath(A,B,10); S={A:A.clone(),Bp:B.clone(),Bl:B.clone(),tgt:r.len,rest:r.len*1.04}; S.P=resample([A,...r,B],cnt(S.rest)); S.Q=S.P.map(p=>p.clone()); segs.set(key,S); };
      if(!S||S.A.distanceTo(A)>.01||S.Bl.distanceTo(B)>.8) init();
      if(S.Bp.distanceTo(B)>.35){ S.tgt=this.rpath(A,B,10).len; S.Bp.copy(B); } S.Bl.copy(B);
      const k=this.slack, dAB=A.distanceTo(B), want=Math.max(S.tgt*(1+.07*k)+.15*k,dAB*1.01); S.rest+=(want-S.rest)*.12; if(S.rest<dAB) S.rest=dAB;
      const n=cnt(S.rest); if(n!==S.P.length){ S.P=resample([A,...S.P,B],n); S.Q=S.P.map(p=>p.clone()); }
      const P_=S.P, Q=S.Q, l=S.rest/(n+1);
      for(let i=0;i<n;i++){ const p=P_[i], q=Q[i]; tmp.subVectors(p,q).multiplyScalar(.93); q.copy(p); p.add(tmp); }
      for(let it=0;it<6;it++){
        for(let i=0;i<=n;i++){ const a=i?P_[i-1]:A, b=i<n?P_[i]:B, wa=i?1:0, wb=i<n?1:0; if(!wa&&!wb) continue; tmp.subVectors(b,a); const d=tmp.length(); if(d<=l||d<1e-6) continue; const c=(d-l)/d/(wa+wb); if(wa) a.addScaledVector(tmp,c*wa); if(wb) b.addScaledVector(tmp,-c*wb); }
        for(let i=0;i<n;i++){ const a=i?P_[i-1]:A, b=i<n-1?P_[i+1]:B; mid.addVectors(a,b).multiplyScalar(.5); P_[i].lerp(mid,.06); }
        if(it&1) for(let i=0;i<n;i++){ const p=P_[i]; if(this.rhit(p.x,p.y,p.z,.05)){ this.rfree(p); Q[i].lerp(p,.7); } } }
      return [A,...P_,B]; };
    // 부드러운 관 : 점 사이에 Catmull-Rom 가운데 점 (-p0 + 9p1 + 9p2 - p3) / 16 을 넣고 · 평행 이동 틀로 둘레를 돈다
    const tube=pts=>{ const m=pts.length, C=[]; for(let i=0;i<m;i++){ C.push(pts[i]); if(i+1<m){ const p0=pts[Math.max(0,i-1)], p1=pts[i], p2=pts[i+1], p3=pts[Math.min(m-1,i+2)]; C.push(V3((-p0.x+9*p1.x+9*p2.x-p3.x)/16,(-p0.y+9*p1.y+9*p2.y-p3.y)/16,(-p0.z+9*p1.z+9*p2.z-p3.z)/16)); } }
      const c=Math.min(C.length,MAXV); if(c<2){ geo.setDrawRange(0,0); return; }
      T.subVectors(C[1],C[0]).normalize(); N.set(0,1,0); if(Math.abs(T.y)>.9) N.set(1,0,0); N.addScaledVector(T,-N.dot(T)).normalize();
      for(let i=0;i<c;i++){ T.subVectors(C[Math.min(c-1,i+1)],C[Math.max(0,i-1)]); if(T.lengthSq()<1e-10) T.set(0,0,1); T.normalize(); N.addScaledVector(T,-N.dot(T)); if(N.lengthSq()<1e-8){ N.set(1,0,0).addScaledVector(T,-T.x); } N.normalize(); Bn.crossVectors(T,N);
        for(let j=0;j<SIDES;j++){ const a=j/SIDES*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a); nv.set(N.x*ca+Bn.x*sa,N.y*ca+Bn.y*sa,N.z*ca+Bn.z*sa); const o=(i*SIDES+j)*3; nor[o]=nv.x; nor[o+1]=nv.y; nor[o+2]=nv.z; pos[o]=C[i].x+nv.x*RAD; pos[o+1]=C[i].y+nv.y*RAD; pos[o+2]=C[i].z+nv.z*RAD; } }
      pa.needsUpdate=true; na.needsUpdate=true; geo.setDrawRange(0,(c-1)*SIDES*6); };
    this.waist=V3(0,0,0); this.slack=1; this.tick(()=>{ if(!this.clips.length){ geo.setDrawRange(0,0); segs.clear(); return; } const sn=Math.sin(P.yaw), cs=Math.cos(P.yaw); this.waist.set(P.x+sn*.06,P.eye-.62,P.z+cs*.06);      /* 4.30 : 허리는 눈보다 0.62 m 아래 · 조금 뒤 — 줄 끝이 눈앞에 떠 납작한 띠처럼 보였다 */ if(this.ropeEnd) this.waist.copy(this.ropeEnd); this.rfree(this.waist);
      const path=[...this.clips,this.waist], all=[]; for(let i=0;i+1<path.length&&i<3;i++){ const q=seg(path[i],path[i+1],i+':'+(i+2===path.length?'w':'c')); if(all.length) q.shift(); all.push(...q); }
      for(const k of [...segs.keys()]) if(+k.split(':')[0]>=path.length-1) segs.delete(k);
      tube(all); }); },
  // 4.30 : 고리를 걸거나 푼 손을 거둬들인다 — 예전엔 고리 앞에 편 채로 떠 있었다
  async rest(s){ const o=this.H[s]; if(this.atK>=0) return this.hold(s,this.atK,.25); o.on=false; if(!o.h.g.parent) return; HANDS.pose(o.h,'open',.15); await HANDS.to(o.h,HANDS.shoulder(o.h.side).add(V3(0,-.3,0)),V3(0,1,0),.4); if(o.h.g.parent) o.h.g.parent.remove(o.h.g); },
  // 4.29 : 걸어 둔 고리를 푼다 — 손이 가서 집어 뺀다
  async unclip(i,s='R'){ const p=this.clips[i], o=this.H[s], m=this.clipM[i]; o.on=false; if(!o.h.g.parent) await HANDS.enter(o.h,R1.g,p.clone().add(V3(0,.12,-.2)),V3(0,1,0),.5); else await HANDS.to(o.h,p.clone().add(V3(0,.1,-.12)),V3(0,1,0),.35);
    HANDS.pose(o.h,'pinch',.12); await HANDS.to(o.h,p.clone().add(V3(0,.02,-.03)),V3(0,1,0),.22); AUDIO.tone(1100,.04,'square',.05); AUDIO.tone(760,.05,'square',.04,.06); this.thud(.08);
    if(m){ const f=this.tick(()=>m.position.copy(o.h.g.position)); await HANDS.to(o.h,p.clone().add(V3(0,.16,-.18)),V3(0,1,0),.3); this.off(f); if(m.parent) m.parent.remove(m); }
    this.clips.splice(i,1); this.clipM.splice(i,1); HANDS.pose(o.h,'open',.15); await sleep(150); },
  // 걸쇠를 건다 : 오른손이 걸쇠를 들고 가 문다
  async clip(p,s='R'){ const o=this.H[s], k=this.N('hook'); k.visible=true; o.on=false; if(!o.h.g.parent) await HANDS.enter(o.h,R1.g,p.clone().add(V3(0,.12,-.2)),V3(0,1,0),.6); HANDS.pose(o.h,'pinch',.15); this.ext.add(k); const f=this.tick(()=>k.position.copy(o.h.g.position)); await HANDS.to(o.h,p.clone().add(V3(0,.02,-.03)),V3(0,1,0),.5); this.off(f); const kk=k.clone(); this.add(kk,R1.g); kk.position.copy(p); k.visible=false; this.clips.push(p.clone()); this.clipM.push(kk); AUDIO.tone(1500,.04,'square',.05); this.thud(.1); HANDS.pose(o.h,'open',.15); await sleep(250); },

  async out(from){ const {V,C}=this; if(this.o2===undefined||from!=='fly') this.o2=this.o2||100; this.o2hud(); this.scatter(); S.phase='cut'; P.free=false; P.look=false; this.look(); this.eva(); this.hands(); stamp('구조정 R-1 · 선체 밖','2091.07.22 · 선외 활동');
    this.shade(.72,2.5); this.keepOut=true; this.ret=false; await camTo(this.door0(),1.6); S.phase='play'; this.o2run=true; this.dead=false; this.atK=-1; this.lastRing=-1; SAVE.at('site');
    await TALK.say([C('…발밑이 없다.'),C('냉각관이 끊어진 곳은 선체 위 어딘가. …가 보자.')]);
    // 4.26 : 어디를 누를지 알려 주지 않는다 — 고리 · 손잡이 · 새는 곳을 스스로 찾는다 (새는 냉각제가 멀리서도 보인다)
    this.leak(true); await this.nav(k=>k>=8); S.phase='cut';
    await TALK.say([C('찾았다. 관이 완전히 끊어졌어.'),V('냉각제가 새고 있습니다. 먼저 오른쪽 붉은 밸브를 잠그십시오.')]);
    await this.crank(-1); await this.pull(); while(await this.storm()==='lost'); await this.tether(); await this.fit(); },

  /* ---- 새는 냉각제 : 흰 얼음 알갱이 ---- */
  leak(on){ this.leakK=on?1:0; if(this._lk) return; const n=LITE?120:220, pos=new Float32Array(n*3).fill(-999), L=[...Array(n)].map(()=>({t:9,v:V3(0,0,0),p:V3(0,0,0)})), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pt=this.add(new THREE.Points(g,new THREE.PointsMaterial({map:SEEK.glowTex(),color:0xdfeeff,size:.05,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending})),R1.g); pt.frustumCulled=false; const R=Math.random, g3=()=>R()-.5; let acc=0;
    this._lk=this.tick(dt=>{ acc+=dt*n*.8*this.leakK; for(let i=0;i<n;i++){ const o=L[i]; o.t+=dt; if(o.t>1.2){ if(acc>=1){ acc--; const s=R()<.6?-1:1; o.t=R()*.1; o.p.set(s*.1,3.06,-6.4); o.v.set(-s*(1+R()*1.2)+g3(),.6+R()*1.8,g3()*1.6-.5); } else { pos[i*3+1]=-999; continue; } } o.p.addScaledVector(o.v,dt); pos.set([o.p.x,o.p.y,o.p.z],i*3); } acc=Math.min(acc,20); g.attributes.position.needsUpdate=true; }); },

  /* ---- 밸브 : 쥐고 돌린다 (화면에서 시계 방향 = 잠금 −1 · 반대 = 열기 +1) ---- */
  async crank(dir,turns=1.5,onK){ const v=this.N('valve'), c=v.position, T=turns*Math.PI*2, Rr=.13, o=this.H.R; S.phase='cut'; goal(''); await camTo({x:-.26,z:-6.98,eye:3.74,yaw:Math.PI-.3,pitch:-.72},.8);
    const at=(ph,out=0)=>V3(c.x-Math.cos(ph)*(Rr+out*.4),c.y+out,c.z+Math.sin(ph)*(Rr+out*.4)), tan=ph=>V3(Math.sin(ph),0,Math.cos(ph)); let phi=-.9; const hc=-.9; o.on=false; HANDS.pose(o.h,'open',.15); await HANDS.to(o.h,at(phi,.12),tan(phi),.45); HANDS.pose(o.h,'grip',.2); await HANDS.to(o.h,at(phi),tan(phi),.25); this.thud(.08);
    goal(byDevice(dir<0?'밸브를 잠근다(↻) — 둥글게 끌기 또는 D':'밸브를 연다(↺) — 둥글게 끌기 또는 A',dir<0?'밸브를 잠근다(↻) — 둥글게 끌어 돌린다':'밸브를 연다(↺) — 둥글게 끌어 돌린다')); S.phase='play'; const dh=window.dragHook; window.dragHook=()=>{};
    let pend=0, t=0, last=null, hold=0, re=0, a0=0, a1=0, clk=0, warn=0; const ctr=()=>{ const n=R1.g.localToWorld(c.clone()).project(camera); return [(n.x+1)/2*innerWidth,(1-n.y)/2*innerHeight]; }, el=$('#c'), ang=e=>{ const [x,y]=ctr(); return Math.atan2(e.clientY-y,e.clientX-x); };
    const dn=e=>{ if(!TALK.on) last=ang(e); }, mv=e=>{ if(last===null) return; const a=ang(e), d=Math.atan2(Math.sin(a-last),Math.cos(a-last)); last=a; pend=clamp(pend+d,-.9,.9); }, up=()=>last=null; el.addEventListener('pointerdown',dn); addEventListener('pointermove',mv); addEventListener('pointerup',up); addEventListener('pointercancel',up);
    const ui=document.createElement('div'); ui.id='wheelui'; ui.innerHTML='<button data-d="-1" aria-label="시계 반대 방향">↺</button><button data-d="1" aria-label="시계 방향">↻</button>'; document.body.appendChild(ui); ui.querySelectorAll('button').forEach(b=>{ b.addEventListener('pointerdown',e=>{ e.preventDefault(); hold=+b.dataset.d; }); ['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>hold=0)); });
    await until(dt=>{ const key=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0)||hold; if(key) pend=clamp(pend+key*2.6*dt,-.3,.3); const sp=(re>0?1.3:2.6)*dt, st=clamp(pend,-sp,sp); pend-=st; pend*=1-Math.min(1,dt*1.5); const want=-dir; let nt=t+st*want; warn-=dt; if(nt<-.2){ nt=-.2; if(warn<=0){ warn=1.4; this.thud(.15); toast(dir<0?'반대쪽이다 — 시계 방향(↻)으로':'반대쪽이다 — 시계 반대 방향(↺)으로',1400); } }
      nt=Math.min(nt,T); const dA=-(nt-t)*want; t=nt; v.rotation.y+=dA; const k=Math.max(0,t)/T; onK&&onK(k); if(dir<0) this.leakK=1-k; clk+=Math.abs(dA); if(clk>.3){ clk=0; this.thud(.05); }
      if(re>0){ re-=dt; const q=1-Math.max(0,re)/.34, e=q*q*(3-2*q); phi=a0+(a1-a0)*e; this.put(o.h,at(phi,.07*Math.sin(Math.min(1,q)*Math.PI)),tan(phi)); if(re<=.12&&o.h.cur==='open') HANDS.pose(o.h,'grip',.12); } else { phi+=dA; this.put(o.h,at(phi),tan(phi)); const off=phi-hc; if(Math.abs(off)>.9&&off*dA>0){ re=.34; a0=phi; a1=hc-Math.sign(off)*.6; HANDS.pose(o.h,'open',.1); } }
      return t>=T; });
    el.removeEventListener('pointerdown',dn); removeEventListener('pointermove',mv); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); ui.remove(); window.dragHook=dh; goal(''); this.thud(.3); this.ok(); HANDS.pose(o.h,'open',.2); await sleep(250); },

  /* ============ ⑤ 박힌 것 뽑기 ============ */
  decal(sh){ if(sh.userData.dec) return; const c=document.createElement('canvas'); c.width=c.height=512; const x=c.getContext('2d'); x.fillStyle='#16233a'; x.font='700 190px "IBM Plex Sans KR","Arial Narrow",sans-serif'; x.textBaseline='middle'; x.save(); x.translate(40,190); x.scale(.92,1); x.fillText('HUYGE',-8,0); x.restore(); x.fillRect(0,300,512,16); x.font='600 44px "IBM Plex Mono",monospace'; x.fillText('HUY-1  /  B-07',60,352);
    for(let k=0;k<3;k++){ const X=150+k*92, pts=[[X+128,14],[X+92,120],[X+62,230],[X+38,340],[X+26,470+k*14]], w=[1,7+k,10+k,7,1]; const draw=(col,s)=>{ x.fillStyle=col; x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a-w[i]*s,b):x.moveTo(a-w[i]*s,b)); pts.slice().reverse().forEach(([a,b],i)=>x.lineTo(a+w[4-i]*s,b)); x.fill(); }; draw('rgba(225,224,216,.95)',1.7); draw('#08090b',1); }
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; const g=sh.geometry.clone(), p=g.attributes.position, uv=new Float32Array(p.count*2), nr=g.attributes.normal; for(let i=0;i<p.count;i++){ uv[i*2]=(.31-p.getX(i))/.62; uv[i*2+1]=(p.getY(i)+.1)/.66; if(nr.getZ(i)>0){ uv[i*2]=uv[i*2+1]=-9; } } g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false})); sh.add(m); sh.userData.dec=m; },
  async pull(){ const {V,C}=this, sh=this.N('shard'), {R,L}=this.H; this.decal(sh); sh.userData.dec.visible=false; S.phase='cut'; await camTo({x:0,z:-6.96,eye:3.7,yaw:Math.PI,pitch:-.52},.8); await TALK.say([V('누출이 멎었습니다. 이제 박힌 것을 뽑아야 합니다.')]); S.phase='cut';
    const q0=sh.quaternion.clone(), p0=sh.position.clone(), qt=new THREE.Quaternion(), ax=V3(0,0,1), gp=(s,o)=>{ sh.updateWorldMatrix(true,false); return R1.g.worldToLocal(sh.localToWorld(V3(s==='R'?-.27:.27,.34,.02).add(o||V3(0,0,0)))); }, X=s=>V3(s==='R'?.25:-.25,1,0);
    for(const s of ['R','L']) this.H[s].on=false; await Promise.all(['R','L'].map(async s=>{ const h=this.H[s].h; HANDS.pose(h,'open',.12); await HANDS.to(h,gp(s,V3(s==='R'?-.1:.1,.05,-.1)),X(s),.5); HANDS.pose(h,'grip',.2); await HANDS.to(h,gp(s),X(s),.25); })); this.thud(.12);
    goal(byDevice('좌우로 흔들어 헐겁게 한다 — 화면을 좌우로 끈다 (또는 A · D)','좌우로 흔들어 헐겁게 한다 — 화면을 좌우로 끈다')); S.phase='play'; const dh=window.dragHook; let tilt=0, want=0, side=0, n=0, lift=0, mode=0, acc=0; const chips=this.chips();
    window.dragHook=(dx,dy)=>{ if(TALK.on) return; if(!mode) want+=dx*(IS_TOUCH?.0016:.0012); else if(dy<0) acc-=dy*(IS_TOUCH?1.4:1.1); };      // 4.25 : 위로 끌어 뽑는다
    const f=this.tick(dt=>{ if(!mode){ const k=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0); want+=k*2.4*dt; const lim=.05+.022*n; want=clamp(want,-lim,lim); if(!k) want*=1-Math.min(1,dt*.5); tilt=lerp(tilt,want,Math.min(1,dt*11));
        const sd=tilt>lim*.62?1:tilt<-lim*.62?-1:0; if(sd&&sd!==side){ side=sd; n++; this.thud(.16+.02*n); AUDIO.tone(120+40*Math.random(),.18,'sawtooth',.03,0,-40); this.shake(.008,.25); chips(5+n); } }
      else { if(keys.KeyW||keys.ArrowUp) acc+=260*dt; const g=Math.min(1,acc/420); lift=lerp(lift,g*.16,Math.min(1,dt*8)); acc=Math.max(0,acc-dt*60); tilt=Math.sin(S.t*31)*.012*g; }
      sh.quaternion.copy(qt.setFromAxisAngle(ax,tilt)).multiply(q0); sh.position.set(p0.x,p0.y+lift,p0.z-lift*.4); for(const s of ['R','L']) this.put(this.H[s].h,gp(s),X(s)); });
    await until(()=>n>=8); goal(byDevice('뽑아낸다 — 화면을 위로 힘껏 끌어 올린다 (또는 W 를 누르고 있는다)','뽑아낸다 — 화면을 위로 힘껏 끌어 올린다 (여러 번)')); toast('헐거워졌다',1200); mode=1; const ua=document.createElement('div'); ua.id='uparrow'; ua.innerHTML='<i></i><i></i><i></i>'; document.body.appendChild(ua); await until(()=>lift>.13); ua.remove(); goal(''); this.off(f); window.dragHook=dh; S.phase='cut'; this.thud(.5); this.shake(.02,.4); chips(26);
    // 뽑혀 나온다 → 눈앞으로 돌려 본다
    sh.userData.dec.visible=true; const a=sh.position.clone(), qa=sh.quaternion.clone(), b=V3(.02,3.26,-6.42), qb=new THREE.Quaternion().setFromEuler(new THREE.Euler(.42,0,.04)); await over(1.5,e=>{ sh.position.lerpVectors(a,b,e); sh.quaternion.copy(qa).slerp(qb,e); for(const s of ['R','L']) this.put(this.H[s].h,gp(s),X(s)); }); const hv=this.tick(()=>{ sh.position.y=b.y+Math.sin(S.t*.9)*.008; for(const s of ['R','L']) this.put(this.H[s].h,gp(s),X(s)); });
    S.phase='play'; await TALK.say([C('…이건 돌이 아니다.'),C('선체 외판이야. 글자가 남아 있어. H, U, Y, G…'),V('하위헌스 1호의 외판입니다. 이 지대에 1호의 조각이 섞여 있습니다.'),C('이 자국은 뭐지. 세 줄… 나란히.'),V('돌에 맞은 자국이 아닙니다. 금속이 안쪽에서 바깥쪽으로 휘었습니다.'),C('…안에서?')]);
    // 놓아 준다 → 떠내려간다
    this.off(hv); S.phase='cut'; ['R','L'].forEach(s=>HANDS.pose(this.H[s].h,'open',.25)); await sleep(250); const v=V3(.12,.3,.16), w=V3(.2,.1,.35), dq=new THREE.Quaternion(); this.sf=this.tick(dt=>{ sh.position.addScaledVector(v,dt); sh.quaternion.premultiply(dq.setFromEuler(new THREE.Euler(w.x*dt,w.y*dt,w.z*dt))); }); await this.hold('R',8); await this.hold('L',8); await camTo(this.node(8),.6); },
  chips(){ const n=40, im=new THREE.InstancedMesh(this.pebG,this.rmat,n); im.frustumCulled=false; this.add(im,R1.g); const L=[...Array(n)].map(()=>({p:V3(0,-99,0),v:V3(0,0,0),r:0,q:new THREE.Quaternion(),a:V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize()})); let j=0; this.tick(dt=>{ L.forEach((o,i)=>{ o.p.addScaledVector(o.v,dt); o.q.premultiply(this._q.setFromAxisAngle(o.a,3*dt)); im.setMatrixAt(i,this._m.compose(o.p,o.q,this._s.setScalar(o.r))); }); im.instanceMatrix.needsUpdate=true; }); return k=>{ while(k--){ const o=L[j++%n], R=Math.random; o.p.set((R()-.5)*.3,2.92,-6.3+(R()-.5)*.2); o.v.set((R()-.5)*.7,.3+R()*.8,(R()-.5)*.7); o.r=.006+R()*R()*.03; } }; },

  /* ============ ⑥ 돌 무리 → 내던져진다 ============ */
  async storm(){ const {V,C}=this, E=this.E; AUDIO.radio(.8); AUDIO.tone(980,.14,'square',.06); AUDIO.tone(980,.14,'square',.06,.22); S.phase='play'; await TALK.say([V('크리스. 돌 무리가 방향을 틀었습니다. 25초 뒤 이쪽을 지납니다.'),V('앞쪽 방열판 뒤로. 몸을 숨기십시오.')]);
    const sn={f:new Set(this.fns),o:new Set(this.objs),cp:this.N('cover').position.clone(),cr:this.N('cover').rotation.clone()};
    let left=25, hid=false, hurt=false; E.className='on cnt'; E.querySelector('.k').textContent='돌 무리'; E.querySelector('.h').textContent=''; const de=E.querySelector('.d'), be=E.querySelector('.bar i'); let bt=0; const cf=this.tick(dt=>{ if(TALK.on) return; left=Math.max(0,left-dt); de.textContent=left.toFixed(0)+' 초'; be.style.width=left/25*100+'%'; bt-=dt; if(bt<=0){ bt=left<8?.4:1; AUDIO.tone(left<8?1200:800,.05,'square',.03); if(left<8) SFX.play('heartbeat',{vol:.4}); }
      if(left<=0&&!hid&&!hurt){ hurt=true; FX.flash('#ff2a10',500); this.thud(.7); this.shake(.06,.8); this.o2=Math.max(40,this.o2-12); toast('헬멧에 맞았다 — 산소가 샌다',2200); } });
    const pb=this.pebbles(); const rate={k:0}; this.tick(dt=>pb(dt,rate.k)); this.tick(()=>{ if(!this._sd){ const u=clamp(1-left/25,0,1); rate.k=Math.max(rate.k,u>.6?(u-.6)*.25:0); } });
    this.pant(1.8); await this.nav(k=>k===9); hid=true; this.off(cf); goal(''); S.phase='cut'; await camTo({x:0,z:-6.35-Math.max(0,1.6-camera.aspect)*.7,eye:3.3,pitch:.34},.7);
    // 4.25 : 숨자마자 쏟아진다 → 20초를 버티면 큰 돌이 방열판을 친다 (예전엔 남은 시간을 다 기다려야 해 멈춘 것처럼 보였다)
    goal('방열판 뒤에 붙어 버틴다'); S.phase='play'; P.look=true; this.look(); this._sd=true; rate.k=.35; E.className='on cnt'; E.querySelector('.k').textContent='버틴다'; AUDIO.noise(1.4,.3,0,600); this.shake(.03,.6);
    let t=0, n=0; await until(dt=>{ if(TALK.on) return false; t+=dt; rate.k=Math.min(1,.35+t*.05); de.textContent=Math.max(0,20-t).toFixed(0)+' 초'; be.style.width=Math.max(0,1-t/20)*100+'%'; n-=dt; if(n<=0){ n=.1+Math.random()*.35; this.shake(.012+Math.random()*.02,.25); } return t>20; }); E.classList.remove('on','cnt');
    // 큰 돌이 방열판을 친다
    P.look=false; S.phase='cut'; goal(''); const big=new THREE.Mesh(this.geo[2],this.rmat), cv=this.N('cover'); big.scale.setScalar(.95); this.add(big,R1.g); const b0=V3(-3.4,6.4,18), b1=V3(-.75,4.0,-4.4); camTo({yaw:Math.PI-.15,pitch:.22},.5); let hit=false; this.breath=.8; await over(1.1,(e,k)=>{ big.position.lerpVectors(b0,b1,k); big.rotation.set(k*4,k*3,0); });
    FX.flash('#ffffff',500); this.thud(1); AUDIO.noise(1,.5,0,320); this.shake(.2,1.2); this.pant(4); for(const s of ['R','L']){ const o=this.H[s]; o.on=false; HANDS.remove(o.h); } rate.k=.5;
    const cp=cv.position.clone(), cw=V3(1.3,-.4,1.9); this.ropeEnd=null; this.slack=.2; const w0={x:P.x,z:P.z,eye:P.eye}, to={x:4.6,z:-14.6,eye:10.2}; let u=0, ry=2.6, rr=1.7; SFX.play('gasp',{vol:.8});
    await until(dt=>{ u=Math.min(1,u+dt/2.6); const e=1-Math.pow(1-u,1.7); P.x=lerp(w0.x,to.x,e); P.z=lerp(w0.z,to.z,e); P.eye=lerp(w0.eye,to.eye,e); P.yaw+=ry*dt; P.pitch=clamp(P.pitch+.5*dt*Math.sin(u*9),-1,1); this.roll+=rr*dt; cv.position.addScaledVector(V3(1.6,1.3,-3.2),dt); cv.rotation.x+=cw.x*dt; cv.rotation.z+=cw.z*dt; big.position.addScaledVector(V3(2,-.2,-9),dt); big.rotation.x+=2*dt; return u>=1; });
    if(!this.clips.length) return this.adrift(sn);      // 4.30 : 안전줄이 없었다
    this.cvf=this.tick(dt=>{ cv.position.addScaledVector(V3(.8,.7,-1.6),dt); cv.rotation.x+=.5*dt; big.position.addScaledVector(V3(1,-.1,-4.5),dt); }); this.thud(.8); this.shake(.12,.8); this.slack=0; FX.flash('#101820',400); rate.k=.12;      // 줄이 팽팽해진다
    // 빙글빙글 돌다 잦아든다 → 배 쪽을 본다
    let w=1; await until(dt=>{ w=Math.max(0,w-dt/3.2); P.yaw+=ry*w*dt; this.roll+=rr*w*dt; return w<=0; }); this.roll=Math.atan2(Math.sin(this.roll),Math.cos(this.roll)); const r0=this.roll, c=(this.clips[0]||this.A3).clone(), yw=Math.atan2(-(c.x-P.x),-(c.z-P.z)), pt=Math.atan2(c.y-P.eye,Math.hypot(c.x-P.x,c.z-P.z)); over(1.6,e=>this.roll=r0*(1-e)); await camTo({yaw:yw,pitch:pt},1.7); rate.k=0; this.breath=1; },
  // 4.30 : 안전줄 없이 내던져졌다 → 멀어져 우주 미아 (힌트는 이때만 : 안전장치가 필요하다) → 돌 무리가 오기 전(손잡이 8)부터 다시
  async adrift(sn){ const cv=this.N('cover'); SFX.play('gasp',{vol:.9}); this.pant(4.2); let t=0; await until(dt=>{ t+=dt; P.z-=dt*(1.4+t*.7); P.eye+=dt*.9; P.x+=dt*.6; P.yaw+=dt*.7; this.roll+=dt*.45; return t>4.2; });
    fade.next='우주 미아가 되었다…'; await fade(true,1800);
    this.fns.filter(f=>!sn.f.has(f)).forEach(f=>this.off(f)); this.objs=this.objs.filter(o=>{ if(sn.o.has(o)) return true; if(o.parent) o.parent.remove(o); return false; });
    cv.position.copy(sn.cp); cv.rotation.copy(sn.cr); this._sd=false; this.slack=1; this.ropeEnd=null; this.roll=0; this.breath=1; this.E.classList.remove('on','cnt'); goal('');
    for(const s of ['R','L']) if(this.H&&this.H[s]) HANDS.remove(this.H[s].h); this.hands(); Object.assign(P,this.node(8)); this.atK=8; await sleep(1800); await fade(false,1200);
    await this.hold('R',8); await this.hold('L',8); this.last='L'; await TALK.say([this.C('…안전장치가 필요하다.')]); return 'lost'; },
  // 잔돌 줄기 : 앞(+z)에서 뒤로 쏟아진다 · 방열판 그늘(|x|<1.05 · y<4.2)에 든 것은 판에 부딪혀 번쩍한다
  //   배 겉면(칸)에 맞은 잔돌은 튕긴다 — 옆면 · 아래도 (4.27 : 윗면만 막아 옆으로는 뚫고 지나갔다)
  pebbles(){ const n=LITE?140:260, im=new THREE.InstancedMesh(this.pebG,this.rmat,n); im.frustumCulled=false; this.add(im,R1.g); const R=Math.random, L=[...Array(n)].map(()=>({p:V3(0,0,-99),v:V3(0,0,0),r:.1,q:new THREE.Quaternion(),a:V3(R()-.5,R()-.5,R()-.5).normalize(),on:false,sh:false})); let acc=0, cov=this.N('cover'); const tp=new Float32Array(n*6), tg=new THREE.BufferGeometry(); tg.setAttribute('position',new THREE.BufferAttribute(tp,3)); const tl=new THREE.LineSegments(tg,new THREE.LineBasicMaterial({color:0xd8b888,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})); tl.frustumCulled=false; this.add(tl,R1.g); const fl=[0,1,2,3,4].map(()=>{ const s=new THREE.Sprite(SEEK.smat(0xffb060)); s.visible=false; this.add(s,R1.g); s.userData.t=0; return s; }); let fi=0;
    return (dt,k)=>{ acc+=dt*n*1.1*k; for(let i=0;i<n;i++){ const o=L[i]; if(!o.on){ if(acc>=1){ acc--; o.on=true; o.t=0; o.p.set((R()-.5)*(R()<.5?7:16),2.4+R()*R()*7,24+R()*16); o.v.set((R()-.5)*1.6,-.4-R(),-26-R()*20); o.r=.05+R()*R()*.34; o.sh=cov.position.y<3; } else { im.setMatrixAt(i,this._m.makeScale(0,0,0)); tp.fill(0,i*6,i*6+6); continue; } }
        const z0=o.p.z; o.t+=dt; o.p.addScaledVector(o.v,dt); o.q.premultiply(this._q.setFromAxisAngle(o.a,6*dt)); if(o.sh&&z0>-4.7&&o.p.z<=-4.7&&Math.abs(o.p.x)<1.05&&o.p.y<4.25){ o.on=false; const s=fl[fi++%5]; s.position.set(o.p.x,o.p.y,-4.8); s.visible=true; s.userData.t=.22; s.scale.setScalar(.22+o.r*2.2); cov.rotation.x=(R()-.5)*.03; cov.rotation.z=(R()-.5)*.012; this.thud(.1+o.r*.8); } if(this.rv&&this.rhit(o.p.x,o.p.y,o.p.z,.06)){ const nn=this.rnorm(o.p), vn=o.v.dot(nn); if(vn<0) o.v.addScaledVector(nn,-1.5*vn); o.v.multiplyScalar(.55); o.v.x+=(R()-.5)*3; if(o.v.z>-6) o.v.z=-6-R()*6; o.p.addScaledVector(nn,.15); } if(o.p.z<-46||o.t>3.5) o.on=false;      /* 4.30 : 튕긴 잔돌이 선체 곁에 갇혀 계속 부딪히며 떨었다(엔진을 켠 뒤에도 배 둘레에) → 뒤로 흘려보내고 3.5초면 사라진다 */ if(o.on) tp.set([o.p.x,o.p.y,o.p.z,o.p.x-o.v.x*.11,o.p.y-o.v.y*.11,o.p.z-o.v.z*.11],i*6); else tp.fill(0,i*6,i*6+6); im.setMatrixAt(i,this._m.compose(o.p,o.q,this._s.set(o.r,o.r,o.r).multiplyScalar(o.on?1:0))); }
      fl.forEach(s=>{ if(s.visible){ s.userData.t-=dt; s.material.opacity=Math.max(0,s.userData.t/.22); if(s.userData.t<=0) s.visible=false; } }); tg.attributes.position.needsUpdate=true; acc=Math.min(acc,14); im.instanceMatrix.needsUpdate=true; }; },
  // 안전줄을 당겨 돌아온다
  async tether(){ const {V,C}=this; S.phase='play'; P.look=false; window.dragHook=()=>{}; AUDIO.radio(1.2); await TALK.say([V('크리스! 응답하십시오, 크리스!'),C('…살아 있어. 줄 하나에 매달려 있다.'),V('안전줄 정상. 줄을 당겨 돌아오십시오.')]); S.phase='play';
    this.hands(); const {R,L}=this.H, c=(this.clips[0]||this.A3).clone(), d=V3(0,0,0), sd=()=>V3(P.x,P.eye-.2,P.z), dir=()=>d.copy(c).sub(sd()).normalize().clone(), X=()=>V3(0,1,0), off={R:.62,L:.42}, at=s=>{ const q=dir(), r=V3(Math.cos(P.yaw),0,-Math.sin(P.yaw)); return sd().addScaledVector(q,off[s]).addScaledVector(r,.02).add(V3(0,-.1,0)); };
    R.on=L.on=false; await Promise.all(['R','L'].map(s=>HANDS.enter(this.H[s].h,R1.g,at(s),X(),.7))); ['R','L'].forEach(s=>HANDS.pose(this.H[s].h,'grip',.25)); this.ropeEnd=V3(0,0,0);
    const D0=sd().distanceTo(c), stop=1.55, N=7; let acc=0, pulls=0, busy=false, act='R'; goal('줄을 당긴다 — 화면을 아래로 끌어 당긴다'); const tb={remove(){}}; /* 4.26 : 단추 없이 스와이프로만 */ const E=this.E; E.className='on cnt'; E.querySelector('.k').textContent='R-1 까지'; const de=E.querySelector('.d'), be=E.querySelector('.bar i');
    const kd=()=>{}; window.dragHook=(dx,dy)=>{ if(dy>0&&!busy) acc+=dy; };
    const f=this.tick(()=>{ if(!R.h.g.parent) return; const L2=sd().distanceTo(c); de.textContent=Math.max(0,L2-stop).toFixed(1)+' m'; be.style.width=clamp((1-(L2-stop)/(D0-stop))*100,0,100)+'%'; ['R','L'].forEach(s=>this.put(this.H[s].h,at(s),X())); this.ropeEnd.copy(sd()).addScaledVector(dir(),.3).add(V3(0,-.14,0)); });
    const need=Math.max(90,innerHeight*.16); while(pulls<N){ await until(()=>acc>need); acc=0; busy=true; const s=act, o=s==='R'?'L':'R', p0=V3(P.x,P.eye,P.z), L2=sd().distanceTo(c), go=Math.min(L2-stop,(D0-stop)/N), q=dir(); HANDS.pose(this.H[o].h,'open',.1); over(.3,e=>off[o]=lerp(off[o],.74,e)).then(()=>HANDS.pose(this.H[o].h,'grip',.1)); this.thud(.1); SFX.play('cloth',{vol:.3}); this.pant(2.6);
      const a0=off[s]; await over(.75,e=>{ off[s]=lerp(a0,.34,e); const p=p0.clone().addScaledVector(q,go*e); P.x=p.x; P.eye=p.y; P.z=p.z; }); act=o; pulls++; busy=false; acc=0; }
    goal(''); tb.remove(); E.classList.remove('on','cnt'); removeEventListener('keydown',kd); this.off(f); S.phase='cut'; this.ropeEnd=null; this.slack=1; ['R','L'].forEach(s=>{ this.H[s].on=false; HANDS.pose(this.H[s].h,'open',.15); }); const m=camTo(this.node(8),1.8); await sleep(900); await Promise.all([this.hold('R',8),sleep(200).then(()=>this.hold('L',8))]); await m; this.last='L'; this.look(); S.phase='play';
    await TALK.say([C('…돌아왔다.'),V('심박 168. 숨을 고르십시오. 무리는 지나갔습니다.')]); },

  /* ============ ⑦ 새 관 끼우기 ============ */
  async fit(){ const {V,C}=this, N=this.N, {R,L}=this.H, PY=3.06, PZ=-6.4; S.phase='cut';
    // 찢어진 끝을 떼어 낸다
    const tr=N('torn'); tr.visible=true; await TALK.say([V('찢어진 끝을 떼어 내고, 새 관을 끼우십시오.')]); await this.next(V3(0,PY,PZ),'찢어진 끝을 떼어 낸다'); S.phase='cut'; R.on=false; HANDS.pose(R.h,'open',.12); await HANDS.to(R.h,V3(-.1,PY+.07,PZ-.04),V3(1,0,.1),.5); HANDS.pose(R.h,'grip',.18); await sleep(200); this.thud(.2); const t0=tr.position.clone(); const h0=R.h.g.position.clone(); let k=0; await over(.8,e=>{ const o=V3(-.12*e,.26*e,-.2*e); tr.position.copy(t0).add(o); tr.rotation.y=e*.5; this.put(R.h,h0.clone().add(o),V3(1,0,.1)); }); HANDS.pose(R.h,'open',.2); const tv=V3(-.5,.6,.25); this.tick(dt=>{ tr.position.addScaledVector(tv,dt); tr.rotation.x+=dt; tr.rotation.z+=.6*dt; });
    // 새 관 : 두 손으로 들고 자리에 맞춘다
    const sl=N('sleeve'); sl.visible=true; sl.rotation.set(0,0,0); L.on=false; const base=V3(0,PY,PZ), off=V3(.24,.34,-.16), vel=V3(0,0,0); const gp=s=>sl.position.clone().add(V3(s==='R'?-.11:.11,.02,-.015)), X=s=>V3(s==='R'?1:-1,.1,0); sl.position.set(0,2.9,-7.0); ['R','L'].forEach(s=>{ HANDS.pose(this.H[s].h,'grip',.2); }); const s0=sl.position.clone(), s1=base.clone().add(off); await over(1,e=>{ sl.position.lerpVectors(s0,s1,e); sl.rotation.z=.3*(1-e)+.16; ['R','L'].forEach(s=>this.put(this.H[s].h,gp(s),X(s))); });
    goal(byDevice('새 관을 빈자리에 맞춘다 — 화면을 끈다 (또는 방향키)','새 관을 빈자리에 맞춘다 — 화면을 끌어 옮긴다')); S.phase='play'; let ok=0; const want=off.clone(); window.dragHook=(dx,dy)=>{ if(TALK.on) return; const kk=IS_TOUCH?.0011:.0009; want.x-=dx*kk; want.y-=dy*kk; };
    const ghost=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.46,20,1,true),new THREE.MeshBasicMaterial({color:SEEK.lin(0x6dffb0),transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})); ghost.rotation.z=Math.PI/2; ghost.position.copy(base); this.add(ghost,R1.g);
    await until(dt=>{ const K=keys; want.x+=((K.ArrowLeft||K.KeyA?1:0)-(K.ArrowRight||K.KeyD?1:0))*.22*dt; want.y+=((K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0))*.22*dt; want.x=clamp(want.x,-.4,.4); want.y=clamp(want.y,-.1,.45); const near=Math.hypot(want.x,want.y); want.z=-.16*Math.min(1,near/.2); const sw=V3(Math.sin(S.t*1.3)*.012,Math.sin(S.t*1.7+1)*.01,0); off.lerp(want.clone().add(sw),Math.min(1,dt*5)); sl.position.copy(base).add(off); sl.rotation.z=.16*Math.min(1,near/.2); ['R','L'].forEach(s=>this.put(this.H[s].h,gp(s),X(s))); const g=near<.055; ghost.material.opacity=g?.42:.16+.08*Math.sin(S.t*6); ok=g?ok+dt:0; return ok>.45; });
    goal(''); R1.g.remove(ghost); S.phase='cut'; const s2=sl.position.clone(), z2=sl.rotation.z; await over(.3,e=>{ sl.position.lerpVectors(s2,base,e); sl.rotation.z=z2*(1-e); ['R','L'].forEach(s=>this.put(this.H[s].h,gp(s),X(s))); }); this.thud(.35); this.shake(.012,.3); toast('딱 맞았다',1200); HANDS.pose(R.h,'open',.2); await sleep(250); await this.hold('L',8);
    // 볼트 둘 : 공구로 조인다 — 초록 칸에서 멈춘다
    const tool=N('tool'); tool.visible=true; const ui=document.createElement('div'); ui.id='torq'; ui.innerHTML='<p class="k">조임</p><div class="t"><u></u><i></i></div><p class="m"></p><button>누르고 있기</button>'; document.body.appendChild(ui); const bar=ui.querySelector('i'), msg=ui.querySelector('.m'), btn=ui.querySelector('button'); let press=false; const pd=e=>{ e.preventDefault(); press=true; btn.classList.add('on'); }, pu=()=>{ press=false; btn.classList.remove('on'); }; btn.addEventListener('pointerdown',pd); ['pointerup','pointercancel'].forEach(n=>addEventListener(n,pu)); window.dragHook=()=>{};
    const place=p=>{ tool.position.copy(p); tool.rotation.y=-2.2; const hp=p.clone().add(V3(Math.sin(-2.2)*.11,.105,Math.cos(-2.2)*.11)); this.put(R.h,hp,V3(0,1,.2)); }; R.on=false; HANDS.pose(R.h,'grip',.1); tool.position.set(-.3,3.2,-7.0);
    for(let i=0;i<2;i++){ const b=N('bolt'+i); b.visible=true; const tp=b.position.clone().add(V3(0,.225,0)), from=tool.position.clone(); camTo({x:b.position.x+.22,z:-7.0,eye:3.66,yaw:Math.PI-.22,pitch:-.6},.8); await over(.8,e=>place(from.clone().lerp(tp.clone().add(V3(0,.1*(1-e),0)),e))); this.thud(.08); goal(byDevice(`볼트 ${i+1} / 2 — 누르고 있다가 초록 칸에서 놓는다 (또는 스페이스)`,`볼트 ${i+1} / 2 — [누르고 있기], 초록 칸에서 놓는다`)); S.phase='play'; ui.classList.add('on'); let k=0, was=false, nt=0, done=false; msg.textContent='';
      await until(dt=>{ const on=press||keys.Space; if(on){ k+=dt*(.36+.25*k); nt-=dt; if(nt<=0){ nt=.06; AUDIO.tone(70+120*k,.07,'sawtooth',.045); } place(tp.clone().add(V3((Math.random()-.5)*.003,(Math.random()-.5)*.003,0))); b.rotation.y-=dt*(7-5*k); this.shake(.002+.003*k,.1); msg.textContent=''; if(k>=1){ k=.25; this.thud(.5); this.shake(.02,.3); AUDIO.noise(.2,.2,0,1800); msg.textContent='너무 세다 — 헛돌았다. 다시'; press=false; was=false; keys.Space=false; return false; } }
        else if(was){ if(k>=.72&&k<=.9) done=true; else msg.textContent=k<.72?'아직 덜 조였다':'조금 넘쳤다 — 풀었다가 다시'; if(k>.9) k=.45; } was=on; bar.style.width=k*100+'%'; ui.classList.toggle('in',k>=.72&&k<=.9); return done; });
      this.ok(); this.thud(.2); msg.textContent='알맞다'; goal(''); await sleep(450); ui.classList.remove('on'); }
    ui.remove(); ['pointerup','pointercancel'].forEach(n=>removeEventListener(n,pu)); S.phase='cut'; const tf=tool.position.clone(); await over(.6,e=>place(tf.clone().lerp(V3(-.4,2.8,-7.3),e))); tool.visible=false; HANDS.pose(R.h,'open',.15); this.look(); S.phase='play';
    await TALK.say([V('이제 밸브를 여십시오. 왼쪽 압력계가 초록까지 올라와야 합니다.')]); this.gauge(0); await this.crank(1,1.5,k=>this.gauge(k)); await camTo({x:.14,z:-7.0,eye:3.66,yaw:Math.PI+.28,pitch:-.6},.8); await sleep(700); await this.hold('R',8); await camTo(this.node(8),.5); S.phase='play';
    await TALK.say([V('압력 정상. 새는 곳 없음. 냉각 회로, 복구되었습니다.'),C('…됐다. 들어간다.')]); },
  gauge(k){ if(!this.gm){ const s=DO.scr(256,256,.19,.19); this.gm=s; this.add(s.m,this.ext); const g=this.N('gauge').position, n=V3(0,.75,-.66).normalize(), x=V3(0,1,0).cross(n).normalize(), y=n.clone().cross(x); s.m.position.copy(g).addScaledVector(n,.004); s.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,n)); } else if(!this.gm.m.parent) this.add(this.gm.m,this.ext);
    const {x,t}=this.gm; x.clearRect(0,0,256,256); x.fillStyle='#f1efe6'; x.beginPath(); x.arc(128,128,124,0,7); x.fill(); const A=u=>(.75+1.5*u)*Math.PI; x.lineWidth=20; [[0,.3,'#c8372a'],[.3,.62,'#d9a52a'],[.62,1,'#2f9a58']].forEach(([a,b,c])=>{ x.strokeStyle=c; x.beginPath(); x.arc(128,128,96,A(a),A(b)); x.stroke(); }); x.strokeStyle='#15181c'; for(let i=0;i<=10;i++){ x.lineWidth=i%5?3:6; x.beginPath(); const a=A(i/10); x.moveTo(128+Math.cos(a)*84,128+Math.sin(a)*84); x.lineTo(128+Math.cos(a)*(i%5?74:68),128+Math.sin(a)*(i%5?74:68)); x.stroke(); } const a=A(.04+.78*k+(k>.02?Math.sin(S.t*20)*.008:0)); x.lineWidth=7; x.beginPath(); x.moveTo(128-Math.cos(a)*18,128-Math.sin(a)*18); x.lineTo(128+Math.cos(a)*78,128+Math.sin(a)*78); x.stroke(); x.fillStyle='#15181c'; x.beginPath(); x.arc(128,128,12,0,7); x.fill(); DO.txt(x,'MPa',128,196,26,'#15181c','center'); t.needsUpdate=true; },

  /* ============ ⑧ 돌아와 엔진을 켠다 ============ */
  async back(){ const {V,C}=this; this.look(); this.atK=8;
    // 뒤로 : 손잡이를 거꾸로 (고개는 그대로 — 뒷걸음)
    await TALK.say([C('…1호의 외판에 난 자국. 안에서 바깥으로.'),V('기록해 두었습니다. 해치로 돌아오십시오.')]);
    this.ret=true; S.phase='cut'; await camTo(this.down(this.atK),1.0); await this.hold('R',this.atK,.3); await this.hold('L',this.atK,.3); await this.nav(()=>false); this.ret=false; goal(''); S.phase='cut'; this.o2run=false; this.keepOut=false;
    ['R','L'].forEach(s=>{ this.H[s].on=false; HANDS.exit(this.H[s].h,.4); }); await camTo({x:.05,z:-12.95,eye:1.45,yaw:Math.PI,pitch:0},1.2); this.shade(.07,2); await camTo({x:0,z:-11.1,eye:1.55},1.7); this.clips=[]; this.clipM=[]; await camTo({x:0,z:-10.9,yaw:0,pitch:0,eye:1.6},1.0);
    document.body.classList.remove('eva'); R1.follow(true); P.pinY=false; P.eye=1.66; this.hl.intensity=0; stamp('구조정 R-1 · 해치 방','2091.07.22 · 선외 활동 종료');
    const d=R1.items.hatchdoor, x0=d.position.x; AUDIO.tone(48,1.8,'sine',.1); await over(2,e=>{ d.position.x=x0-1.45*e; DO.D.W.position.x=1.45*(1-e); }); R1.hatchOpen=false; this.thud(.3); this.ext.visible=false; DO.setLock&&DO.setLock(false,0); S.phase='play'; await DO.wheel(1,1.25);
    await TALK.say([V('해치 잠김. 공기를 채웁니다.')]); S.phase='cut'; AUDIO.noise(4,.3,0,1800,'highpass'); AUDIO.noise(4,.2,.3,500); await sleep(3600); this.vac=false; await camTo({yaw:Math.PI,x:0,z:-10.5},.9); SFX.play('airlock',{vol:.6}); await over(1.2,e=>this.door(1-e));
    // 우주복을 벗어 건다
    S.phase='play'; P.free=true; await R1.task('locker','우주복을 벗어 보관함에 건다'); S.phase='cut'; P.free=false; goal(''); await camTo({x:0,z:-10.6,yaw:Math.PI/2,pitch:-.1,eye:1.5},.8); await DO.doors(true); SFX.play('cloth'); await fade(true,700); HELMET.on(false); HANDS.suit=false; const sp=DO.D.suits&&DO.D.suits[0]; if(sp) sp.visible=true; SFX.play('cloth'); await sleep(1100); DO.leaf(0); DO.D.il.intensity=0; SFX.play('locker_close',{vol:.6}); await fade(false,900); await camTo({x:.35,z:-10.6,eye:1.66,pitch:0},.5);
    S.phase='play'; P.free=true; await TALK.say([C('…소리가 돌아왔다.'),V('조종석으로 오십시오. 엔진을 켭니다.')]); },
  async backTo(k,text){ // 다음 손잡이는 등 뒤에 있다 → 발치(지금 손잡이)에 고리를 띄운다
    const cur=this.N('HR_0'+Math.min(9,this.atK??8)).position.clone(); await this.next(cur,text); for(let j=(this.atK??8)-1;j>=k;j--) await this.moveTo(j,.75); this.atK=k; },
  async leave(){ const {V,C}=this, {rig,head}=this.J; await R1.task('seat','조종석으로 — 엔진을 켠다'); await R1.sit(); head.y=0; head.p=-.02; S.phase='play'; P.free=false; window.dragHook=()=>{}; if(this.drift) this.off(this.drift);
    await TALK.say([V('냉각 정상. 주 엔진 점화 준비.'),C('…제발.')]); await SEEK.throttle('추력 손잡이를 끝까지 민다',byDevice('엔진을 켠다 — 추력 손잡이를 위로 끝까지 (또는 W)','엔진을 켠다 — 추력 손잡이를 위로 끝까지 민다')); S.phase='cut';
    AUDIO.noise(.6,.2,0,300); await sleep(500); SFX.play('thruster',{vol:1}); AUDIO.tone(44,6,'sawtooth',.06,0,30); this.red(false); this.rl.intensity=0; this.lamp.intensity=1; this.shade(1,3); await SEEK.dim(.6,1.4); AUDIO.hum(.45,44); this.ok(); MUSIC.play('space',{fade:4});
    // 지대 밖으로 : 별 쪽으로 기수를 돌려 빠져나간다
    const q0=rig.quaternion.clone(), q1=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),this.SUN), fw=this.SUN; this.near.L.forEach(o=>{ const a=o.p.clone().sub(rig.position), z=a.dot(fw), l=a.clone().addScaledVector(fw,-z), L=l.length(); if(L<o.r*1.6+14) o.p.add(l.normalize().multiplyScalar(o.r*1.6+14-L)); }); let v=0; const mf=this.tick(dt=>{ rig.position.addScaledVector(fw,v*dt); this.shake(.004+.00004*v,.2); this.J.cam(); }); const turn=over(3,e=>rig.quaternion.copy(q0).slerp(q1,e)); over(7,e=>v=70*e*e); S.phase='play';
    await TALK.say([V('주 엔진 정상. 돌이 드문 길을 찾았습니다.'),C('가자. 1호까지.')]); await turn; await sleep(1200); S.phase='cut'; fade.next='소행성 지대를 벗어나는 중'; await fade(true,1800); this.off(mf); await sleep(900); },
};
