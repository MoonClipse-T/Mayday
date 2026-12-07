/* ============================================================
   생물 (4판) : 애벌레 · 성체 — Sketchfab CC BY (README 출처)
   LARVA : web/assets/larva.glb (4.24 "Worm Monster" · 동작 이름은 Blender 에서 맞춤 : Idle_1 · Swim_Forward · Attack_Heavy · Dash_Back · Die · 입 갈고리 뼈 Beak_*)
     LARVA.host({x,z,kind}) 시신 하나 = 애벌레 하나 · 가까이 가면 찢고 나와 기어 와 덮친다 · 총 한 발이면 죽는다
   BEAST : web/assets/beast.glb ("Nightmare Creature" · 동작 22개) — 총에 맞으면 멈칫할 뿐 죽지 않는다
     BEAST.spawn({at,face}) → b · BEAST.play(b,'roar',{once}) · BEAST.hunt(b,{onCatch}) 보고 · 듣고 · 쫓고 · 찾는다
   길 찾기 : 방 ↔ 중앙 복도는 문 둘(방 안 · 복도)을 지난다 (ROUTE) · 가구는 몸 충돌 칸(SOLID)을 보고 비켜 돈다 (steer)
   ============================================================ */
'use strict';
// 문 자리 [방 안, 복도] — 함선 배치 (scenes/ship.js)
const ROUTE={DOOR:{bridge:[[0,7.4],[0,10.5]],deck:[[14,7.4],[14,10.5]],cryo:[[27,7.4],[27,10.5]],lab:[[37.43,7.4],[37.43,10.5]],airlock:[[50.43,7.4],[50.43,10.5]],
    lobby:[[14,13.8],[14,10.5]],engine:[[57,10.35],[54.2,10.5]]},
  // 기관실 : 문(서쪽)과 원자로 둘레 사이 — 남쪽 · 북쪽 바닥으로 가려면 문 옆 통로를 지난다 (곧장 가면 원자로 벽에 걸린다)
  via(z){ return z>12.3?[[56.6,13.8]]:z<8.4?[[56.3,7.6]]:[]; },
  path(ax,az,bx,bz){ const za=SHIP.zoneAt(ax,az), zb=SHIP.zoneAt(bx,bz), D=this.DOOR; if(za===zb) return [[bx,bz]];
    const p=[]; if(za==='engine') p.push(...this.via(az)); if(D[za]) p.push(D[za][0],D[za][1]); if(D[zb]) p.push(D[zb][1],D[zb][0]); if(zb==='engine') p.push(...this.via(bz)); p.push([bx,bz]);
    // 이미 지난 점은 뺀다 (문턱에서 길을 다시 잡을 때 문 바깥 점으로 되돌아가 머뭇거리지 않게)
    while(p.length>1){ const [a0,a1]=p; if(Math.hypot(ax-a0[0],az-a0[1])<1.2||Math.hypot(ax-a1[0],az-a1[1])<Math.hypot(a0[0]-a1[0],a0[1]-a1[1])) p.shift(); else break; }
    return p.map(a=>a.slice()); } };
// 한 걸음 : o(위치 · 방향 rotation.y)를 (tx,tz) 쪽으로 · 앞이 막히면 덜 꺾는 쪽으로 비켜 돈다 → 남은 거리
function steer(o,tx,tz,speed,dt,{r=.3,y1=.4,y2=1.6,turn=6,head=false}={}){ const w=o.position, dx=tx-w.x, dz=tz-w.z, d=Math.hypot(dx,dz); if(d<.05) return d;
  const s=Math.min(d,speed*dt), y=w.y, look=Math.max(s,.25), ok=a=>!SOLID.hit(w.x+Math.sin(a)*look,w.z+Math.cos(a)*look,y+y1,y+y2,r);
  let ang=Math.atan2(dx,dz);
  if(!SOLID.hit(w.x,w.z,y+y1,y+y2,r)&&!ok(ang)){ const O=[.6,1.2,1.8,2.4]; if(!o.userData.side){ const n=sd=>O.findIndex(k=>ok(ang+sd*k))>>>0; o.userData.side=n(1)<=n(-1)?1:-1; }
    const k=O.find(k=>ok(ang+o.userData.side*k)); if(k!==undefined) ang+=o.userData.side*k; else { o.userData.side=-o.userData.side; return d; } }
  else if(ok(ang)) o.userData.side=0;
  let df=ang-o.rotation.y; df=Math.atan2(Math.sin(df),Math.cos(df)); o.rotation.y+=df*Math.min(1,dt*turn);
  /* 5.0 사용자 : 애벌레가 복도에서 옆으로 미끄러지듯(스케이트) 움직였다 — 몸이 향한 쪽과 가는 쪽이 달랐다 → head : 먼저 돌고, 몸이 향한 쪽으로만 나아간다 */
  if(head){ const a=o.rotation.y, off=Math.abs(Math.atan2(Math.sin(ang-a),Math.cos(ang-a))), ss=s*Math.max(0,Math.cos(off))**2; if(ss>0&&!SOLID.hit(w.x+Math.sin(a)*Math.max(ss,.2),w.z+Math.cos(a)*Math.max(ss,.2),y+y1,y+y2,r)){ w.x+=Math.sin(a)*ss; w.z+=Math.cos(a)*ss; return d-ss; } return d; }
  w.x+=Math.sin(ang)*s; w.z+=Math.cos(ang)*s; return d-s; }

// 뼈대 모델 불러오기 : 쉬는 자세의 뼈 자리로 크기를 잰다 (Sketchfab FBX 는 마디마다 배율이 제각각이라 살 상자로는 틀린다)
//   drop : 모델 속 크기가 엉뚱한 살을 뺀다 (Lurker 의 눈 메시는 몸보다 60 배 크게 들어 있다)
//   pose : 이 동작의 첫 자세로 잰다 (Lurker 는 쉬는 자세가 꼿꼿이 서 있다 — 헤엄 자세로 재야 바닥에 눕는다)
function loadRig(key,{drop=null,pose=null}={}){ return loadGLB(key).then(s=>{ const box=new THREE.Box3(), v=new THREE.Vector3(), kill=[];
  s.traverse(o=>{ if(drop&&o.isMesh&&drop.test(o.material&&o.material.name)) kill.push(o); }); kill.forEach(o=>o.parent.remove(o));
  const c=pose&&clipOf(s.userData.animations,pose); if(c){ const m=new THREE.AnimationMixer(s); m.clipAction(c).play(); m.update(.01); m.stopAllAction(); } else s.traverse(o=>{ if(o.isSkinnedMesh) o.skeleton.pose(); }); s.updateMatrixWorld(true);
  s.traverse(o=>{ if(o.isBone) box.expandByPoint(o.getWorldPosition(v)); });
  s.userData.box=box; return s; }); }
function rigClone(src,size,axis='y',yaw=0){ const g=THREE.SkeletonUtils.clone(src), wrap=new THREE.Group(), turn=new THREE.Group(); turn.rotation.y=yaw; turn.add(g); wrap.add(turn); const b=src.userData.box, sz=b.getSize(new THREE.Vector3());
  const k=size/(axis==='max'?Math.max(sz.x,sz.y,sz.z):sz[axis]); g.scale.setScalar(k); g.position.y=-b.min.y*k; g.position.x=-(b.min.x+b.max.x)/2*k; g.position.z=-(b.min.z+b.max.z)/2*k;
  g.traverse(o=>{ if(o.isMesh){ o.frustumCulled=false; if(o.material) o.material.envMapIntensity=.8; } }); return {wrap,g}; }
const clipOf=(clips,re)=>clips.find(c=>re.test(c.name));

/* ---------------- 애벌레 ----------------
   시신을 찢고 나온다(rise) → 기어 온다(crawl : 속도가 붙고 줄며 · 촉수가 먼저) → 3 m 안이면 얼굴로 뛰어오른다(leap)
   → 얼굴에 달라붙는다(grab : 입이 화면을 가득 채운다 · 피 한 칸 · F 또는 화면 연타로 떼어 낸다) → 바닥에 떨어져 버둥(stun) → 다시 기어 온다
   맞으면 움찔하며 밀려난다(hurt) · 세 발이면 죽는다(die : 터지고 오그라든다) */
const LARVA=(()=>{ let proto=null; const hosts=[], list=[]; const L={hosts,list,pend:0,on:false,onKill:null,YAW:Math.PI,SIZE:.9,HP:3,grab:null,FACE:{size:2.2,tilt:-.8,y:-.01,z:-.3}};      // 머리(부리)가 모델의 −z
  L.host=function({x,z,y=0,near=5.5,duct=null}){ const h={x,z,y,near,duct,done:false}; hosts.push(h); return h; };      // duct : 시신이 아니라 천장 · 벽 덕트에서 떨어진다 (4.43 — {y, open()})
  L.left=()=>L.pend+hosts.filter(h=>!h.done).length+list.filter(l=>l.state!=='dead').length;
  L.clear=()=>{ if(L.grab) release(L.grab,false); list.forEach(l=>{ l.state='dead'; l.wrap.parent&&l.wrap.parent.remove(l.wrap); }); list.length=0; hosts.length=0; L.pend=0; L.on=false; GUN.targets.length=0; };
  // 살 : 어둡고 젖은 느낌 (밝은 분홍에 격자가 또렷하면 칼집 낸 햄처럼 보인다) — 색을 낮추고 · 결(노멀)을 죽이고 · 빛 반사는 좁게
  function wetFlesh(s){ s.traverse(o=>{ if(!o.isMesh||!o.material) return; const m=o.material; m.metalness=0; m.side=THREE.DoubleSide; if(m.normalScale) m.normalScale.setScalar(.4);
      if(/Body/.test(m.name)){ m.color.setRGB(.9,.6,.55); m.roughness=.48;
        if(m.map&&m.map.image){ const z=LITE?512:1024, c=document.createElement('canvas'); c.width=c.height=z; const g=c.getContext('2d'); g.filter='blur('+(z/170)+'px)'; g.drawImage(m.map.image,0,0,z,z); g.filter='none'; g.fillStyle='rgba(44,9,8,.42)'; g.fillRect(0,0,z,z);      // 등의 밝은 격자 무늬를 눌러 준다
          const t=new THREE.CanvasTexture(c), s0=m.map; t.encoding=THREE.sRGBEncoding; t.flipY=false; t.wrapS=s0.wrapS; t.wrapT=s0.wrapT; t.offset.copy(s0.offset); t.repeat.copy(s0.repeat); t.rotation=s0.rotation; t.center.copy(s0.center); m.map=t; } } else if(/Beak/.test(m.name)){ m.color.setRGB(.035,.022,.018); m.roughness=.42; } else { m.color.multiplyScalar(.8); m.roughness=.5; } m.needsUpdate=true; }); return s; }
  // 달라붙었을 때 촉수 틈으로 복도가 보이지 않게 : 얼굴을 덮은 살 (눈앞을 감싸는 어두운 안쪽 면)
  function belly(){ if(L._belly) return L._belly; const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.fillStyle='#1a0605'; g.fillRect(0,0,256,256);
    for(let i=0;i<120;i++){ const x=Math.random()*256,y=Math.random()*256,r=8+Math.random()*32,gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,Math.random()<.5?'rgba(96,24,20,.5)':'rgba(8,1,1,.6)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(2,1);
    const m=new THREE.Mesh(new THREE.SphereGeometry(1.2,24,14,0,Math.PI*2,0,Math.PI*.62),new THREE.MeshStandardMaterial({map:t,color:new THREE.Color(.1,.05,.05),roughness:.7,metalness:0,side:THREE.BackSide,envMapIntensity:.1})); m.rotation.x=-Math.PI/2; m.renderOrder=39; m.frustumCulled=false; m.visible=false; camera.add(m); return L._belly=m; }

  async function spawn(x,z,y=0){ if(!proto) proto=loadRig('larva',{drop:/^Eyes$/,pose:/Swim_Forward/}).then(wetFlesh); const src=await proto, {wrap,g}=rigClone(src,L.SIZE,'max',L.YAW); WORLD.add(wrap); wrap.position.set(x,y,z); g.traverse(o=>{ if(o.isMesh&&o.material) o.material.envMapIntensity=.25; });
    const mixer=new THREE.AnimationMixer(g), C=src.userData._ip||(src.userData._ip=src.userData.animations.map(c=>PEOPLE.inPlace(c))), A={};      // 4.43 : 제자리 동작은 한 번만
    [['idle',/Idle_1/],['crawl',/Swim_Forward/],['bite',/Attack_Heavy/],['back',/Dash_Back/],['die',/Die/]].forEach(([k,re])=>{ const c=clipOf(C,re); if(c) A[k]=mixer.clipAction(c); });
    const l={wrap,g,mixer,A,cur:null,state:'crawl',cd:1.5,t:0,hp:L.HP,spd:0,kb:new THREE.Vector3(),hiss:1+Math.random()*2}; list.push(l);
    GUN.targets.push({center:()=>wrap.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,l.state==='grab'?0:.22,0)),r:.5,alive:()=>l.state!=='dead',hit:(p,d)=>hit(l,p,d)}); return l; }
  // 4.43 사용자 : 애벌레가 가슴을 찢고 나올 때마다 렉 — 그때 처음 그려지는 애벌레 · 피 · 녹색 체액 · 얼굴 덮개의 셰이더 · 그림을 배에 들어올 때 미리 올린다
  L.warm=async function(){ const l=await spawn(P.x,P.z,-40), p=new THREE.Vector3(P.x,-40,P.z); GUN.targets.pop();
    BLOOD.spray(p,1,0); BLOOD.spray(p,1,0,0xd8ff70); const r=BLOOD.pool(P.x,P.z,1,-40), g=BLOOD.pool(P.x,P.z,1,-40); g.material=g.material.clone(); g.material.color.setRGB(.5,.8,.2);
    const bl=belly(); bl.visible=true; l.mixer.update(.01); LEVEL.warm(); bl.visible=false; [l.wrap,r,g].forEach(o=>WORLD.remove(o)); list.splice(list.indexOf(l),1); };
  function play(l,k,{once=false,fade=.2,speed=1}={}){ const a=l.A[k]; if(!a) return; a.timeScale=speed; if(l.cur===a&&!once) return; a.reset(); a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity); a.clampWhenFinished=once; a.play(); if(l.cur&&l.cur!==a) l.cur.crossFadeTo(a,fade,false); l.cur=a; }
  // 시신을 찢고 나온다 : 피 · 살점이 튀며 → 작게 웅크렸다가 몸을 일으킨다
  async function burst(h){ h.done=true; if(h.duct) return fromDuct(h); const p=new THREE.Vector3(h.x,h.y+.3,h.z); SFX.play('burst',{at:p}); BLOOD.spray(p,50,3.4); BLOOD.pool(h.x,h.z,1.2); FX.shake(.25,.03);
    L.pend++; const l=await spawn(h.x,h.z,h.y).finally(()=>L.pend--); l.wrap.rotation.y=Math.atan2(P.x-h.x,P.z-h.z); play(l,'bite',{once:true,fade:0}); l.state='rise'; l.t=.9; l.wrap.scale.setScalar(.2);
    if(!L.seen){ L.seen=true; L.onFirst&&L.onFirst(l); } return l; }
  // 4.43 사용자 : 이미 빠져나온 것은 덕트에서 습격한다 — 덜컹거림 · 쉭 소리 → 뚜껑이 떨어지고 → 바닥으로 툭
  async function fromDuct(h){ const D=h.duct, p=new THREE.Vector3(h.x,D.y,h.z); SFX.play('vent_rumble',{at:p,vol:.9}); AUDIO.noise(.6,.12,0,900); L.pend++;
    await sleep(500); SFX.play('larva_hiss',{at:p}); await sleep(450); D.open&&D.open(); FX.shake(.15,.02);
    const l=await spawn(h.x,h.z,D.y-.3).finally(()=>L.pend--); l.wrap.rotation.y=Math.atan2(P.x-h.x,P.z-h.z); l.wrap.rotation.x=.7; play(l,'back',{once:true,fade:0}); l.state='fall'; l.vy=0;
    if(!L.seen){ L.seen=true; L.onFirst&&L.onFirst(l); } return l; }
  // 맞음 : 세 발째에 죽는다 — 그 전엔 움찔 · 밀려남 · 비명 · 녹색 체액
  function hit(l,p,d){ if(l.state==='dead') return; const at=p||l.wrap.getWorldPosition(new THREE.Vector3());
    BLOOD.spray(at,18,2.2,0xd8ff70); l.hp--; GUN.marker&&GUN.marker(l.hp<=0);
    if(l.state==='grab'){ release(l,true); if(l.hp>0) return; }
    if(l.hp<=0) return die(l,at,d);
    SFX.play('larva_hurt',{at}); l.state='hurt'; l.t=.5; l.spd=0; l.wrap.rotation.x=l.wrap.rotation.z=0; if(d) l.kb.set(d.x,0,d.z).normalize().multiplyScalar(1.3); play(l,'back',{once:true,fade:.05,speed:1.6}); }
  function die(l,p,d){ l.state='dead'; play(l,'die',{once:true,fade:.05}); SFX.play('larva_die',{at:p});
    BLOOD.spray(p,40,3,0xd8ff70); const g=BLOOD.pool(l.wrap.position.x,l.wrap.position.z,.9); g.material=g.material.clone(); g.material.color.setRGB(.5,.8,.2);
    if(d) l.kb.set(d.x,0,d.z).normalize().multiplyScalar(1.8);
    let t=0; const f=dt=>{ t+=dt; const w=l.wrap.position, y0=floorAt(w.x,w.z); knock(l,dt,5); l.wrap.rotation.x*=1-Math.min(1,dt*6); if(t<=2.5) w.y=Math.max(y0,w.y-dt*3.2); else { const k=Math.min(1,(t-2.5)/2); l.wrap.scale.setScalar(1-k*.5); w.y=y0-k*.12; }
      if(t>4.5){ TICK.splice(TICK.indexOf(f),1); WORLD.remove(l.wrap); const i=list.indexOf(l); if(i>=0) list.splice(i,1); } }; TICK.push(f);
    L.onKill&&L.onKill(L.left()); }
  // 밀려나기 : 벽에 막히면 선다 (벽 너머 · 선체 밖으로 밀려나 잡을 수 없게 되던 것 — 4.18)
  function knock(l,dt,k){ const w=l.wrap.position, nx=w.x+l.kb.x*dt, nz=w.z+l.kb.z*dt; if(SOLID.hit(nx,nz,w.y+.12,w.y+.45,.15)) l.kb.set(0,0,0); else { w.x=nx; w.z=nz; } l.kb.multiplyScalar(1-Math.min(1,dt*k)); }
  // 내 앞 바닥 : 막히기 전까지만 (최대 far m)
  function ahead(far){ const d=camera.getWorldDirection(new THREE.Vector3()); d.y=0; d.normalize(); let k=0; while(k<far&&!SOLID.hit(P.x+d.x*(k+.1),P.z+d.z*(k+.1),P.y+.12,P.y+.5,.2)) k+=.1; return [P.x+d.x*k,P.z+d.z*k]; }
  function drop(l,x,z,t){ l.wrap.position.set(x,floorAt(x,z),z); l.wrap.rotation.set(0,Math.atan2(P.x-x,P.z-z),0); l.state='stun'; l.t=t; l.cd=3.5; l.spd=0; l.kb.set(0,0,0); play(l,'back',{once:true,fade:.05}); }
  // 얼굴로 뛰어오른다 : 바닥에서 눈높이로 포물선 (0.45 초) → 달라붙는다
  function leap(l){ l.state='leap'; l.lt=0; l.p0=l.wrap.position.clone(); play(l,'bite',{once:true,fade:.05,speed:1.3}); SFX.play('larva_leap',{at:l.p0}); }
  function grab(l){ L.grab=l; l.state='grab'; l.need=5; l.t=0; l.bit=0; l.jx=0; WORLD.remove(l.wrap); camera.add(l.wrap); l.wrap.scale.setScalar(L.FACE.size); l.wrap.rotation.set(L.FACE.tilt,Math.PI,0);      // 입이 나를 본다 (빨판 촉수가 양옆으로 화면을 덮는다)
    if(!l.beak){ l.beak=[]; l.g.traverse(o=>{ if(o.isBone&&/Beak_(Top|Bottom)/.test(o.name)) l.beak.push(o); }); l.jaw=l.beak.filter(b=>!/end/.test(b.name)); } GUN.face(true); belly().visible=true;
    // 물어뜯은 끝 자세로 굳히고(입이 앞) · 헤엄 동작을 살짝 얹어 촉수만 꿈틀댄다 (휘두르는 중간 자세면 옆모습이 된다)
    const bt=l.A.bite, cr=l.A.crawl; l.mixer.stopAllAction(); if(bt){ bt.reset(); bt.setLoop(THREE.LoopOnce,1); bt.clampWhenFinished=true; bt.timeScale=1; bt.setEffectiveWeight(1); bt.play(); bt.time=bt.getClip().duration; l.cur=bt; } if(cr){ cr.reset(); cr.setLoop(THREE.LoopRepeat,Infinity); cr.timeScale=1.5; cr.setEffectiveWeight(.22); cr.play(); l.over=cr; } l.mixer.update(.001); fitFace(l);
    l.wrap.traverse(o=>{ if(o.isMesh) o.renderOrder=40; });
    SFX.play('jumpscare'); FX.flash('#ff1a00',500); FX.shake(.8,.09); ME.hurt(1); const e=FXEL('grabfx'); e.innerHTML='<p>떼어 내라! — '+byDevice('F 연타 · 클릭','화면 연타')+'</p>'; e.classList.add('on'); }
  // 입이 화면 한가운데 눈앞에 오게 : 동작이 몸을 흔들어도 부리 사이를 매 프레임 재서 그 자리에 붙든다 (몸은 그 뒤로 화면을 채운다)
  const _m=new THREE.Vector3(), _b=new THREE.Vector3();
  function fitFace(l){ if(!l.beak.length) return; const sn=Math.sin(S.t*11), op=.16+Math.max(0,sn)*.5; l.jaw.forEach(b=>b.rotateX(/Top/.test(b.name)?-op:op));      // 부리가 벌어졌다 닫힌다
    _m.set(0,0,0); l.beak.forEach(b=>_m.add(camera.worldToLocal(b.getWorldPosition(_b)))); _m.multiplyScalar(1/l.beak.length);
    l.jx=(l.jx||0)*.82; l.wrap.position.x+=l.jx-_m.x; l.wrap.position.y+=L.FACE.y+Math.sin(S.t*30)*.006-_m.y; l.wrap.position.z+=L.FACE.z-_m.z; }
  // 떼어 내기 : 연타 한 번마다 흔들림 — 다 채우면 바닥으로 내던진다
  L.struggle=function(){ const l=L.grab; if(!l) return false; l.need--; FX.shake(.15,.05); SFX.play('struggle'); l.jx=(Math.random()-.5)*.09; if(l.need<=0) release(l,true); return true; };
  function release(l,thrown){ L.grab=null; if(l.over){ l.over.stop(); l.over.setEffectiveWeight(1); l.over=null; } FXEL('grabfx').classList.remove('on'); camera.remove(l.wrap); WORLD.add(l.wrap); l.wrap.scale.setScalar(1); GUN.face(false); belly().visible=false; if(l.state==='dead') return;
    drop(l,...ahead(1.7),1.4); if(thrown) SFX.play('thrown',{at:l.wrap.position}); }
  // 죽고 다시 : 붙은 것을 떼고 · 하던 짓(뛰어오르는 중 …)을 끊고 · 저장 지점(c) 9 m 안의 것은 다른 시신 자리로 (아무 데나 옮기면 벽 속 · 선체 밖에 놓였다 — 4.18)
  L.back=function(c){ if(L.grab) release(L.grab,false); const far=hosts.filter(h=>Math.hypot(h.x-c.x,h.z-c.z)>=9);
    for(const l of list){ if(l.state==='dead') continue; const w=l.wrap.position; if(l.wrap.parent!==WORLD){ camera.remove(l.wrap); WORLD.add(l.wrap); } l.wrap.scale.setScalar(1); l.wrap.rotation.x=l.wrap.rotation.z=0; l.kb.set(0,0,0); l.spd=0; l.cd=4; l.t=0; l.state='crawl'; play(l,'crawl');
      if(Math.hypot(w.x-c.x,w.z-c.z)<9&&far.length){ const open=far.filter(h=>!list.some(o=>o!==l&&o.state!=='dead'&&Math.hypot(o.wrap.position.x-h.x,o.wrap.position.z-h.z)<2)), h=(open.length?open:far).reduce((a,b)=>Math.hypot(a.x-w.x,a.z-w.z)<=Math.hypot(b.x-w.x,b.z-w.z)?a:b), [x,z]=freeSpot(h.x,h.z,{r:.25,y1:.1,y2:.5}); w.x=x; w.z=z; } w.y=floorAt(w.x,w.z); } };
  // 5.4 사용자 : 저장 지점의 애벌레 상태 — 죽고 다시 하면 그 뒤에 깨운 것 · 잡은 것까지 모두 그때로 (GAME.save · died)
  L.snap=()=>({h:hosts.map(h=>[h,h.done]),live:list.filter(l=>l.state!=='dead'&&l.state!=='grab').map(l=>[l.wrap.position.x,l.wrap.position.z])});
  L.restore=async function(s){ if(!s) return; if(L.grab) release(L.grab,false); for(const l of list){ l.state='dead'; l.wrap.parent&&l.wrap.parent.remove(l.wrap); } list.length=0;
    const m=new Map(s.h); hosts.forEach(h=>h.done=m.has(h)?m.get(h):false);
    for(const [x,z] of s.live){ const l=await spawn(x,z,floorAt(x,z)); l.cd=4; play(l,'crawl'); } };
  // 대화가 떠 있는 동안에는 멈춘다 (나는 움직일 수도 쏠 수도 없다 — 4.18)
  L.tick=function(dt){ for(const l of list) l.mixer.update(dt*(l.state==='crawl'?.6+l.spd*.35:1)); if(!L.on||S.phase!=='play'||TALK.on) return;
    for(const h of hosts){ if(h.done) continue; const d=Math.hypot(P.x-h.x,P.z-h.z); if(d<2.6||d<h.near&&(h.duct||clearShot(new THREE.Vector3(h.x,h.y+1,h.z),camera.position))) burst(h); }
    const eye=camera.getWorldPosition(new THREE.Vector3());
    for(const l of list){ if(l.state==='dead') continue; const w=l.wrap.position, dx=P.x-w.x, dz=P.z-w.z, d=Math.hypot(dx,dz); l.t-=dt; l.cd-=dt;
      if(l.state==='fall'){ l.vy-=dt*14; w.y+=l.vy*dt; const fy=floorAt(w.x,w.z); if(w.y<=fy){ w.y=fy; l.wrap.rotation.x=0; l.state='stun'; l.t=.8; l.cd=1.2; SFX.play('thud',{at:w,vol:.5}); SFX.play('larva_hiss',{at:w}); } continue; }
      if(l.state==='rise'){ l.wrap.scale.setScalar(Math.min(1,l.wrap.scale.x+dt*1.2)); if(l.t<=0){ l.state='crawl'; play(l,'crawl'); } continue; }
      if(l.state==='hurt'||l.state==='stun'){ knock(l,dt,6); w.y=Math.max(floorAt(w.x,w.z),w.y-dt*3.2); if(l.t<=0){ l.state='crawl'; play(l,'crawl',{fade:.3}); } continue; }
      if(l.state==='crawl'){ l.spd=lerp(l.spd,d<1.2?.4:2.2,Math.min(1,dt*2.2)); steer(l.wrap,P.x,P.z,l.spd,dt,{r:.18,y1:.12,y2:.45,turn:6,head:true}); w.y=lerp(w.y,floorAt(w.x,w.z),Math.min(1,dt*8));
        l.hiss-=dt; if(l.hiss<=0){ l.hiss=1.8+Math.random()*2.5; if(d<14) SFX.play('larva_hiss',{at:w}); }
        if(d<3.4&&l.cd<=0&&!L.grab&&!list.some(o=>o.state==='leap')&&!ME.dead&&!HIDE.in&&!HIDE.busy&&clearShot(new THREE.Vector3(w.x,.6,w.z),eye)) leap(l); continue; }
      if(l.state==='leap'){ l.lt+=dt; const k=Math.min(1,l.lt/.45), tgt=eye.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(.4)); w.lerpVectors(l.p0,tgt,k*k); w.y+=Math.sin(k*Math.PI)*.45-.25*k;
        l.wrap.rotation.y=Math.atan2(P.x-w.x,P.z-w.z); l.wrap.rotation.x=-k*.9; if(k>=1){ if(L.grab||ME.dead||HIDE.in||HIDE.busy) drop(l,...ahead(.7),.9); else grab(l); } continue; }      // 이미 하나 붙었거나 · 그 사이 숨었으면 발치에 떨어진다 (둘이 붙으면 하나가 영영 안 떨어졌다 — 4.18)
      if(l.state==='grab'){ l.wrap.rotation.x=L.FACE.tilt+Math.sin(S.t*8)*.05; l.wrap.rotation.z=Math.sin(S.t*5.3)*.04; fitFace(l); l.bit+=dt; if(l.bit>2.4){ l.bit=0; ME.hurt(1); FX.shake(.4,.07); SFX.play('bite'); } } } };
  L.proto=()=>proto||(proto=loadRig('larva',{drop:/^Eyes$/,pose:/Swim_Forward/}).then(wetFlesh)); L.burst=burst; L.spawn=spawn; return L; })();

/* ---------------- 성체 ---------------- */
const BEAST=(()=>{ let proto=null; const list=[]; const B={list,H:2.55};
  const NAMES={idle:/\|idle$/,walk:/\|walk$/,run:/\|Run$/,roar:/\|roar$/,swipe:/attack_1/,swipe2:/attack_2/,bite:/\|bite$/,eat:/eating/,crawl:/\|crawl$/,jump:/\|jump$/,hit:/hit_1/,hit2:/hit_2/,battle:/battle_idle/};
  B.spawn=async function({at,face=0,clip='idle'}){ if(!proto) proto=loadRig('beast',{pose:/\|idle$/}).then(B.skin); const src=await proto, {wrap,g}=rigClone(src,B.H,'y'); WORLD.add(wrap);
    wrap.position.set(at.x,at.y||0,at.z); wrap.rotation.y=face;
    // 어둠 속에서도 윤곽이 읽히게 : 차갑고 희미한 가장자리 빛 (손전등이 비추면 살이 드러난다)
    g.traverse(o=>{ if(o.isMesh&&o.material){ o.material=o.material.clone(); o.material.emissive=new THREE.Color(.05,.012,.01); o.material.envMapIntensity=.25; } });
    const mixer=new THREE.AnimationMixer(g), A={}; for(const [k,re] of Object.entries(NAMES)){ const c=clipOf(src.userData.animations,re); if(c) A[k]=mixer.clipAction(PEOPLE.inPlace(c)); }
    const b={wrap,g,mixer,A,cur:null,path:null,speed:0,stun:0,mode:'idle',step:0,low:false,duct:false,ductId:0}; list.push(b); B.play(b,clip,{fade:0});
    await B.grow(b); B.weakInit(b);
    GUN.targets.push({center:()=>wrap.position.clone().add(new THREE.Vector3(0,b.low?.9:1.5,0)),r:.75,alive:()=>list.includes(b)&&!b.duct,hit:()=>B.shot(b)}); return b; };
  // 살 (4.7) : 창백한 살빛을 애벌레와 같은 어둡고 젖은 붉은 살로 — 같은 종으로 보이게 (그림에 색을 곱한다 · 한 번만)
  B.flesh=function(m,{tint='rgb(120,46,42)',over='rgba(26,4,4,.3)',size}={}){ m.metalness=0; m.roughness=.46; if(m.normalScale) m.normalScale.setScalar(.8);
    if(m.map&&m.map.image){ const z=size||(LITE?512:1024), c=document.createElement('canvas'); c.width=c.height=z; const g=c.getContext('2d'); g.drawImage(m.map.image,0,0,z,z); g.globalCompositeOperation='multiply'; g.fillStyle=tint; g.fillRect(0,0,z,z); g.globalCompositeOperation='source-over'; g.fillStyle=over; g.fillRect(0,0,z,z);
      const t=new THREE.CanvasTexture(c), s0=m.map; t.encoding=THREE.sRGBEncoding; t.flipY=s0.flipY; t.wrapS=s0.wrapS; t.wrapT=s0.wrapT; t.offset.copy(s0.offset); t.repeat.copy(s0.repeat); t.rotation=s0.rotation; t.center.copy(s0.center); m.map=t; } m.needsUpdate=true; return m; };
  B.skin=function(s){ s.traverse(o=>{ if(o.isMesh&&o.material) B.flesh(o.material); }); return s; };
  // 촉수 살 (4.37 사용자 : 회색 고무관처럼 몸과 깔이 따로 놀던 것) — 애벌레의 회색 매끈한 살 대신 몸의 살 그림 · 주름(노멀) · 거칠기를 그대로 입힌다 → 몸에서 자라난 살로 읽힌다
  //   이빨만 상앗빛으로 (한 번만 만들어 함께 쓴다)
  B.tentMat=function(m,bm){ const n=m.clone(); n.color=new THREE.Color(1,1,1); n.metalness=0; n.emissive=new THREE.Color(.05,.012,.01); n.envMapIntensity=.25;
    if(/Teeth/.test(m.name)){ const C=B._tm||(B._tm={}); if(!C.teeth) C.teeth=B.flesh(m.clone(),{tint:'rgb(160,118,96)',over:'rgba(34,8,6,.3)',size:256}).map; n.map=C.teeth; n.roughness=.4; return n; }
    if(bm){ n.map=bm.map; n.normalMap=bm.normalMap||null; if(bm.normalScale) n.normalScale=bm.normalScale.clone(); n.roughnessMap=bm.roughnessMap||null; n.roughness=bm.roughness; }
    n.needsUpdate=true; return n; };
  // 자란 애벌레 (4.7) : 애벌레의 빨판 촉수가 성체의 등 · 어깨 · 허리 · 입 둘레에서 그대로 자라 꿈틀댄다 → 같은 종으로 보인다
  //   애벌레 모델을 뼈에 붙이고(촉수 뿌리 = 뼈 자리), 몸통 쪽은 잘라 낸다(재질 자름면 — 촉수만 살 밖으로 나온다)
  //   [뼈, 크기(m), 방향 : 등뼈 따라 머리 쪽 · 등 쪽 · 왼쪽 을 섞는 비율 ('face' = 주둥이 쪽), 꿈틀대는 박자 어긋남]
  B.TENT=[[/^spine_5/,1.6,[.7,.7,0],0],[/^ClavicleL/,1.25,[.45,.5,.75],.3],[/^ClavicleR/,1.25,[.45,.5,-.75],.6],[/^spine_2/,1.35,[-.2,1,0],.45],[/^Head_0/,1.0,'face',.8]];
  B.THIN=.58;      // 촉수 굵기 (길이는 그대로 · 단면만) — 4.37
  B.grow=async function(b){ b.tent=[]; const src=await LARVA.proto(), V=()=>new THREE.Vector3(), bone=re=>{ let o=null; b.g.traverse(x=>{ if(!o&&x.isBone&&re.test(x.name)) o=x; }); return o; }, wp=o=>o.getWorldPosition(V());
    renderer.localClippingEnabled=true; b.wrap.updateMatrixWorld(true);
    let bm=null; b.g.traverse(o=>{ if(!bm&&o.isMesh&&o.material) bm=o.material; });      // 몸의 살 재질 (촉수가 따라 입는다)
    const s1=bone(/^spine_1/), s5=bone(/^spine_5/), cl=bone(/^ClavicleL/), cr=bone(/^ClavicleR/), hd=bone(/^Head_0/), jw=bone(/^Jaw_end/); if(!s1||!s5||!cl||!cr) return;
    const s=wp(s5).sub(wp(s1)).normalize(), left=wp(cl).sub(wp(cr)).normalize(), back=V().crossVectors(s,left).normalize();
    for(const [re,size,d,ph] of B.TENT){ const bn=bone(re); if(!bn) continue; const dir=d==='face'?(hd&&jw?wp(jw).sub(wp(hd)).normalize().addScaledVector(s,-.25):null):s.clone().multiplyScalar(d[0]).addScaledVector(back,d[1]).addScaledVector(left,d[2]); if(!dir) continue; dir.normalize();
      const {wrap:tw,g:tg}=rigClone(src,size,'max',0), grp=new THREE.Group(), inner=new THREE.Group(), plane=new THREE.Plane(); tg.position.set(0,0,0);
      tg.traverse(o=>{ if(!o.isMesh) return; o.frustumCulled=false; if(/Beak|Spike/.test(o.material.name)){ o.visible=false; return; } o.material=B.tentMat(o.material,bm); o.material.clippingPlanes=[plane]; });
      tw.scale.x*=B.THIN; tw.scale.y*=B.THIN;      // 애벌레 촉수는 모델의 −z 로 뻗는다 → x · y 만 줄인다
      const mx=new THREE.AnimationMixer(tg), c=clipOf(src.userData.animations,/Swim_Forward/); if(c){ const a=mx.clipAction(PEOPLE.inPlace(c)); a.play(); a.time=ph*c.duration; a.timeScale=.55; mx.update(0); }
      tw.updateMatrixWorld(true); let bk=null; tg.traverse(o=>{ if(!bk&&o.isBone&&/Beak_Top_0/.test(o.name)) bk=o; }); if(bk) tw.position.copy(tw.worldToLocal(wp(bk))).multiplyScalar(-1);      // 부리(촉수 뿌리)가 뼈 자리에
      // 지금 자세에서 바라는 방향(월드) → 뼈 기준으로 바꿔 둔다 (그 뒤로는 뼈를 따라 돈다) · 애벌레 촉수는 모델의 −z 쪽
      const want=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(),dir,s)); inner.quaternion.copy(bn.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(want));
      inner.add(tw); grp.add(inner); b.wrap.add(grp); b.tent.push({bone:bn,grp,tw,mx,plane,inset:size*.1}); } };
  const _tp=new THREE.Vector3(), _tn=new THREE.Vector3(), _tq=new THREE.Quaternion(), _wq=new THREE.Quaternion();
  B.tentTick=function(b,dt){ if(!b.tent||!b.tent.length||!b.wrap.visible) return; b.wrap.updateMatrixWorld(true); b.wrap.getWorldQuaternion(_wq).invert();
    for(const t of b.tent){ t.mx.update(dt); t.bone.getWorldPosition(_tp); t.bone.getWorldQuaternion(_tq); t.grp.quaternion.copy(_wq).multiply(_tq); t.grp.position.copy(b.wrap.worldToLocal(_tn.copy(_tp)));
      t.tw.getWorldDirection(_tn).negate(); t.plane.setFromNormalAndCoplanarPoint(_tn,_tp.addScaledVector(_tn,-t.inset)); } };
  B.play=function(b,k,{once=false,fade=.25}={}){ const a=b.A[k]; if(!a) return Promise.resolve(); if(b.cur!==a||once){ a.reset(); a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity); a.clampWhenFinished=once; a.play(); if(b.cur&&b.cur!==a&&fade) b.cur.crossFadeTo(a,fade,false); else if(b.cur&&b.cur!==a) b.cur.stop(); b.cur=a; }
    return once?new Promise(res=>{ const f=e=>{ if(e.action!==a) return; b.mixer.removeEventListener('finished',f); res(); }; b.mixer.addEventListener('finished',f); }):Promise.resolve(); };
  B.go=function(b,x,z,{speed=1.3,clip='walk'}={}){ b.path=ROUTE.path(b.wrap.position.x,b.wrap.position.z,x,z); b.speed=speed; b.move=clip; B.play(b,clip); return new Promise(res=>b.done=res); };
  B.stop=b=>{ b.path=null; b.done=null; };
  // 죽고 다시 시작할 때 : 덕트 속이었으면 꺼내고 · 하던 일을 끊는다
  B.reset=b=>{ b.ductId++; b.duct=false; b.stun=0; b.tough=0; b.wrap.visible=true; b.wrap.scale.setScalar(1); B.stop(b); };
  B.remove=b=>{ WORLD.remove(b.wrap); (b.weak||[]).forEach(k=>k.sp.parent&&k.sp.parent.remove(k.sp)); const i=list.indexOf(b); if(i>=0) list.splice(i,1); if(b.ai){ const j=TICK.indexOf(b.ai); if(j>=0) TICK.splice(j,1); } };
  B.clear=()=>list.slice().forEach(B.remove);
  // 맞으면 멈칫 (죽지 않는다) · 소리가 나니 쏜 쪽을 안다
  // 몸통에 맞음 : 통하지 않는다 (살짝 움찔 · 내가 있는 걸 안다)
  B.shot=function(b){ if(b.duct) return; b.stun=Math.max(b.stun,.16); AUDIO.tone(150,.2,'square',.05,0,-60); BLOOD.spray(b.wrap.position.clone().add(new THREE.Vector3(0,b.low?.9:1.5,0)),6,1.2,0x6a2a2a); b.heard={x:P.x,z:P.z}; if(typeof STALK!=='undefined') STALK.body(b); };
  /* 약점 (4.8) : 머리 · 가슴(심장) · 다리 사이 — 살 속에서 희미하게 맥동한다 (가까이 · 가리는 것 없이 보일 때만). 여기를 다섯 발 맞히면 물러간다 (STALK.rout)
     과녁은 뼈 자리의 작은 공 (GUN 이 몸통 과녁보다 먼저 친다 — prio) */
  B.WEAK=[['머리',/^Jaw_0/,.3,0,0],['가슴',/^spine_3/,.3,-.1,.3],['다리 사이',/^Hips_ctrl/,.27,-.5,.2]];      // [이름, 뼈, 반지름, 아래로, 앞으로] — 등뼈는 등 쪽에 있어 앞으로 민다
  B.weakInit=function(b){ if(!B.glow){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,200,140,.9)'); r.addColorStop(.3,'rgba(220,110,40,.4)'); r.addColorStop(1,'rgba(160,60,20,0)');      /* 5.7 : 하얀 심 → 살 속 붉은 빛 */ g.fillStyle=r; g.fillRect(0,0,64,64); B.glow=new THREE.CanvasTexture(c); }
    b.weak=B.WEAK.map(([name,re,r,dy,df])=>{ let bone=null; b.g.traverse(o=>{ if(!bone&&o.isBone&&re.test(o.name)) bone=o; }); if(!bone) return null;
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:B.glow,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,toneMapped:false,fog:false})); sp.scale.setScalar(r*1.6); sp.renderOrder=45; WORLD.add(sp);
      const k={name,bone,r,dy,df,sp,pos:new THREE.Vector3(),ph:Math.random()*6}; GUN.targets.push({center:()=>k.pos.clone(),r,prio:2,alive:()=>list.includes(b)&&!b.duct&&b.wrap.visible,hit:p=>B.weakHit(b,k,p)}); return k; }).filter(Boolean); };
  B.weakHit=function(b,k,p){ if(b.duct) return; GUN.marker&&GUN.marker(true); BLOOD.spray(p||k.pos,24,3,0xffd060); SFX.play('beast_roar',{at:k.pos,rate:1.7,vol:.7}); b.heard={x:P.x,z:P.z};
    if(b.enraged){ b.stun=Math.max(b.stun,.15); return; }      // 환풍구로 온 것은 멈추지 않는다
    b.wk=(b.wk||0)+1; b.stun=.9; B.play(b,Math.random()<.5?'hit':'hit2',{once:true,fade:.05}); k.flash=1; if(typeof STALK!=='undefined') STALK.weak(b); };
  const _cam=new THREE.Vector3();
  // 덤빌 때만 빛난다 (벽 · 문 너머로 자리가 드러나지 않게)
  B.weakTick=function(b,dt){ if(!b.weak) return; const show=b.wrap.visible&&!b.duct&&b.mode==='chase'&&!b.enraged&&!b.rout&&!HIDE.in; camera.getWorldPosition(_cam); b.wT=(b.wT||0)-dt; const chk=b.wT<=0; if(chk) b.wT=.2;
    for(const k of b.weak){ k.bone.getWorldPosition(k.pos); k.pos.y+=k.dy; k.pos.x+=Math.sin(b.wrap.rotation.y)*k.df; k.pos.z+=Math.cos(b.wrap.rotation.y)*k.df; k.sp.position.copy(k.pos); if(chk) k.vis=show&&k.pos.distanceTo(_cam)<15&&clearShot(_cam,k.pos,.4); k.flash=Math.max(0,(k.flash||0)-dt*2.5);
      k.sp.material.opacity=lerp(k.sp.material.opacity,k.vis?.26+.1*Math.sin(S.t*5+k.ph)+k.flash*.35:0,Math.min(1,dt*8)); } };
  // 보이나 : 거리 · 앞쪽 · 가리는 것 (웅크려 가구 뒤면 가까이 와야 보인다)
  B.sees=function(b){ if(b.duct||HIDE.in&&!HIDE.seen) return false; const w=b.wrap.position, dx=P.x-w.x, dz=P.z-w.z, d=Math.hypot(dx,dz), lim=ME.crouch?6.5:17; if(d>lim) return false;
    let a=Math.atan2(dx,dz)-b.wrap.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); if(Math.abs(a)>1.05&&d>2.6) return false;
    return clearShot(new THREE.Vector3(w.x,w.y+(b.low?1.1:1.9),w.z),camera.getWorldPosition(new THREE.Vector3()),.25); };
  /* ---- 환기 덕트 : 복도 천장의 격자 여덟 (방 천장 격자는 STALK.vents) — 성체는 여기로 드나든다 (scenes/stalk.js 가 부린다) ---- */
  B.VENTS=[4,10,18,24,30,40,48,53].map(x=>({x,z:10.5,y:2.35,mesh:null,open:false}));
  B.vents=function(){ const cv=document.createElement('canvas'); cv.width=cv.height=128; const g=cv.getContext('2d'); g.fillStyle='#07080a'; g.fillRect(0,0,128,128); g.fillStyle='#2b3036'; for(let i=0;i<9;i++) g.fillRect(10,12+i*12.4,108,5);
    g.strokeStyle='#454b53'; g.lineWidth=8; g.strokeRect(4,4,120,120); const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding;
    B.grate=new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.6,side:THREE.DoubleSide}); B.hole=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide}); B.told=0;
    for(const v of B.VENTS){ v.y=2.35; for(let k=1.7;k<3.6;k+=.05) if(SOLID.hit(v.x,v.z,k,k+.05,.25)){ v.y=k; break; } v.open=false;
      v.mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),B.grate); v.mesh.rotation.x=Math.PI/2; v.mesh.position.set(v.x,v.y-.03,v.z); WORLD.add(v.mesh); } };
  const anim=(dur,fn)=>new Promise(res=>{ let k=0; const f=dt=>{ k=Math.min(1,k+dt/dur); fn(k); if(k>=1){ TICK.splice(TICK.indexOf(f),1); res(); } }; TICK.push(f); });
  // 격자가 떨어진다 (한 번) — 뚫린 자리는 검은 구멍
  B.openVent=function(v){ if(v.open||!v.mesh) return; v.open=true; v.mesh.material=B.hole; SFX.play('locker_open',{at:v,vol:1}); AUDIO.noise(.25,.3,0,2400);
    const m=new THREE.Mesh(v.mesh.geometry,B.grate); m.position.copy(v.mesh.position); m.rotation.x=Math.PI/2; WORLD.add(m); const y0=m.position.y, y1=floorAt(v.x,v.z)+.05, sx=(Math.random()-.5)*1.2;
    anim(.42,k=>{ m.position.y=lerp(y0,y1,k*k); m.position.x=v.x+sx*k; m.rotation.x=Math.PI/2+k*2.6; m.rotation.z=k*1.3; }).then(()=>{ m.rotation.set(Math.PI/2,0,.6); SFX.play('locker_close',{at:v,vol:1}); AUDIO.noise(.3,.35,0,1500); BLOOD.spray(new THREE.Vector3(v.x,v.y-.1,v.z),8,.7,0x8a8a8a); }); };
  // 격자에서 떨어진다 : 격자가 먼저 떨어지고(알림) → 내려와 선다 / 격자로 올라간다 : 뛰어올라 뜯고 사라진다 (scenes/stalk.js)
  B.dropFrom=async function(b,v,live){ B.openVent(v); await sleep(750); if(!live()) return false; const w=b.wrap.position; BEAST.reset(b); w.set(v.x,v.y-1.2,v.z); b.wrap.rotation.y=Math.atan2(P.x-w.x,P.z-w.z); b.low=true; B.play(b,'crawl',{fade:0}); if(b.A.crawl) b.A.crawl.timeScale=1;
    const yf=floorAt(v.x,v.z), h=Math.max(.5,v.y-1.2-yf); await anim(clamp(Math.sqrt(h)*.3,.3,.65),k=>{ if(live()) w.y=lerp(v.y-1.2,yf,k*k); }); if(!live()) return false;
    THUD(.6); FX.shake(.5,.05); SFX.play('beast_roar',{at:w,vol:.9}); BLOOD.spray(new THREE.Vector3(w.x,.1,w.z),8,1,0x8a8a8a); return true; };
  // 스러진다 (4.38) : 가까운 덕트가 없을 때 — 몸 · 촉수가 함께 어둠 속으로 옅어진다 → 숨기고 나면 원래대로
  B.fade=async function(b,dur,live){ const M=[]; b.wrap.traverse(o=>{ if(o.isMesh&&o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(!M.includes(m)){ M.push(m); m.transparent=true; m.depthWrite=false; m.needsUpdate=true; } }); });
    const back=()=>M.forEach(m=>{ m.opacity=1; m.transparent=false; m.depthWrite=true; m.needsUpdate=true; });
    await anim(dur,k=>M.forEach(m=>m.opacity=1-k)); b.wrap.visible=false; back(); return live(); };
  B.climbInto=async function(b,v,live){ B.stop(b); B.openVent(v); B.play(b,'jump',{once:true,fade:.08}); SFX.play('beast_growl',{at:b.wrap.position,vol:1}); await sleep(360); if(!live()) return false;
    const w=b.wrap.position, y0=w.y; await anim(.4,k=>{ if(!live()) return; w.y=lerp(y0,v.y-1.1,k*k); b.wrap.scale.setScalar(1-.4*k); }); if(!live()) return false;
    b.duct=true; b.wrap.visible=false; b.wrap.scale.setScalar(1); THUD(.5); AUDIO.noise(.3,.3,0,1200); return true; };
  // 매 프레임 : 천장이 낮은 곳(복도 2.3 m · 문)에서는 네 발로 긴다 — 선 키(2.55 m)로는 천장을 뚫는다 · 넓은 방(기관실 · 라운지)에서는 일어서 걷고 뛴다
  B.rest=function(b){ if(b.low&&b.A.crawl){ B.play(b,'crawl'); b.A.crawl.timeScale=.12; } else B.play(b,'idle'); };
  B.tick=function(dt){ for(const b of list){ const hold=TALK.on&&!!b.path; b.mixer.update(hold?0:dt); B.tentTick(b,dt); B.weakTick(b,dt); if(b.duct) continue; if(b.tough){ b.calmT=(b.calmT||0)+dt; if(b.calmT>6){ b.tough=0; b.calmT=0; } } if(b.stun>0){ b.stun-=dt; b.calmT=0; continue; } if(hold) continue;      // 대화가 떠 있는 동안에는 다가오지 않는다 (4.18)
   
    const w=b.wrap.position; b.lowT=(b.lowT||0)-dt; if(b.lowT<=0){ b.lowT=.2; b.low=!!SOLID.g&&SOLID.hit(w.x,w.z,w.y+2.05,w.y+2.75,.65); }
    if(b.path){ const want=b.low&&b.A.crawl?'crawl':b.move; if(b.A[want]&&b.cur!==b.A[want]) B.play(b,want); if(b.low&&b.A.crawl) b.A.crawl.timeScale=clamp(b.speed/1.5,.9,2.4);
      const [tx,tz]=b.path[0], left=steer(b.wrap,tx,tz,b.speed,dt,b.low?{r:.3,y1:.3,y2:1.15,turn:6}:{r:.32,y1:.45,y2:1.9,turn:5}), gy=SOLID.top(w.x,w.z,w.y+.5,.2); w.y+=((gy===null?floorAt(w.x,w.z):Math.max(gy,floorAt(w.x,w.z)))-w.y)*Math.min(1,dt*8);      // 턱 · 원자로 단을 오른다
      // 끼었나 : 2.5 초 동안 0.4 m 도 못 갔으면 그 점은 건너뛴다 (제자리에서 헛걸음하지 않게)
      b.sT=(b.sT||0)+dt; if(!b.sP) b.sP=w.clone(); if(b.sT>2.5){ const moved=b.sP.distanceTo(w); b.sT=0; b.sP.copy(w); if(moved<.4){ b.path.shift(); if(!b.path.length){ b.path=null; B.rest(b); const r=b.done; b.done=null; r&&r(); continue; } } }
      if(left<.15){ b.path.shift(); if(!b.path.length){ b.path=null; B.rest(b); const r=b.done; b.done=null; r&&r(); } }
      // 발소리 : 무겁게 (가까울수록 크게)
      b.step-=dt*(b.speed>2?2.6:1.4); if(b.step<=0){ b.step=1; SFX.play('beast_step',{at:b.wrap.position}); } }
    else { b.sT=0; b.sP=null; }
    b.gr=(b.gr||4)-dt; if(b.gr<=0){ b.gr=5+Math.random()*6; if(b.cur!==b.A.eat) SFX.play('beast_growl',{at:b.wrap.position,vol:.8}); }
    // 4.42 : 안 보이는 데서 다가오는 숨소리 · 딸깍임 (쫓기 전 · 3~16 m)
    const dn=Math.hypot(P.x-b.wrap.position.x,P.z-b.wrap.position.z); b.nr=(b.nr||3)-dt; if(b.nr<=0&&b.wrap.visible&&b.mode!=='chase'&&dn>3&&dn<16){ b.nr=6+Math.random()*5; SFX.play('beast_near',{at:b.wrap.position}); } }
    // 쫓길 때 음악 : 하나라도 쫓으면 chase · 4 초 동안 아무도 안 쫓으면 원래대로
    const chasing=list.some(b=>b.mode==='chase'||b.mode==='found'); if(chasing){ B.calm=0; if(MUSIC.cur!=='chase'&&list.length) { B.before=MUSIC.cur; MUSIC.play('chase',{fade:.8,vol:.55}); } } else if(MUSIC.cur==='chase'){ B.calm=(B.calm||0)+dt; if(B.calm>4) MUSIC.play(B.before||(S.flags.hunted?'hunt':'derelict'),{fade:3}); } };
  return B; })();

// 가까운 생물과의 거리로 붉은 가장자리 · 심장 소리
const DREAD={on(){ if(this.fn) return; const el=FXEL('dread'); let beat=0;
  TICK.push(this.fn=dt=>{ let d=99; for(const b of BEAST.list){ const w=b.wrap.position; d=Math.min(d,Math.hypot(P.x-w.x,P.z-w.z)); } for(const l of LARVA.list){ if(l.state!=='dead'){ const w=l.wrap.position; d=Math.min(d,Math.hypot(P.x-w.x,P.z-w.z)*1.6); } }
    const k=Math.max(0,Math.min(1,(13-d)/10)); el.style.opacity=k*.85; beat-=dt;
    if(k>0&&beat<=0){ beat=1.1-k*.75; SFX.play('heartbeat',{vol:.3+.7*k}); } }); },
  off(){ if(this.fn){ const i=TICK.indexOf(this.fn); if(i>=0) TICK.splice(i,1); this.fn=null; } FXEL('dread').style.opacity=0; } };
// 엔진이 매 프레임 부르고(ALIEN.tick) · 맵을 비울 때 지운다(ALIEN.clear)
const ALIEN={tick(dt){ LARVA.tick(dt); BEAST.tick(dt); },clear(){ LARVA.clear(); BEAST.clear(); }};
// 빈 바닥 찾기 : (x,z) 둘레 r 안 · 높이 y1~y2 에 막힌 칸이 없는 가장 가까운 자리 (1.6 m 안 · 없으면 그대로)
function freeSpot(x,z,{r=.45,y1=.12,y2=.9}={}){ if(!SOLID.hit(x,z,y1,y2,r)) return [x,z]; for(let d=.15;d<=1.6;d+=.15) for(let a=0;a<16;a++){ const t=a/16*Math.PI*2+d, fx=x+Math.sin(t)*d, fz=z+Math.cos(t)*d; if(!SOLID.hit(fx,fz,y1,y2,r)) return [fx,fz]; } return [x,z]; }
