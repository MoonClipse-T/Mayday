/* ============================================================
   2부 뒷부분 (4.44 사용자) — 원자로를 살린 뒤 집으로
   5.0 사용자 : 기관실 — 점화 소켓의 큐브는 이미 다 탔다 → 연구실 예비 큐브 (남은 애벌레를 모두 없앤다 · labCube)
   ① 예비 큐브로 점화 → 불이 들어오는 순간 정전 · 성체가 냉각 덕트에서 → 숨는다 (VEGA 18 Hz · blackout)
   ② 함교 홀로 장치에 전기가 없다 → 라운지 예비 배터리 (battery)
   ③ 함교 항법석 : 레아 선장의 항해 일지(시) → 성운 · 성단 후보 셋 가운데 고르면 그리로 날아간다 · 다섯 번 맞히면 웜홀 (route)
      정답 : 산개 성단 → 방출 성운 → 반사 성운 → 구상 성단 → 암흑 성운(그 뒤에 웜홀) — 틀리면 '다시 풀어 보자' 만 (실마리 없음)
   ④ 주름길로 한 번에 웜홀 앞 (5.5 : '사흘 뒤' 없앰) : 우리 은하까지의 거리가 올 때 쓴 값과 다르다(팽창) → 풍선 우주(스티커 · 단답 · 바람 · VEGA 의 측정) → 우리 은하에서 태양계 자리 → 목적지
   ⑤ 식당 주방 고압 산소통 → 에어록 연결 해치 · 우주복 · 생명줄 · MAYDAY 미끼 → 폭파 → 감압으로 성체가 날아간다 → 생명줄을 당겨 안쪽 문 → 함장석 → 웜홀
   과학 : 4억 3천만 광년 = 빛이 지나온 거리(적색 편이 z ≈ 0.031 · 그 동안 우주가 약 3 % 커졌다) → 지금 거리 ≈ 4억 3천 7백만 광년
   ============================================================ */
'use strict';
const RDIR=()=>{ const z=Math.random()*2-1, a=Math.random()*6.283, s=Math.sqrt(1-z*z); return V3(s*Math.cos(a),s*Math.sin(a),z); }, GAUSS=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;

/* ---------- 시뮬레이터 화면 : 왼쪽 3D (따로 그린다) · 오른쪽 글 ---------- */
const SIM={
  open(cls){ const e=document.createElement('div'); e.id='sim'; e.className=cls||'';
    e.innerHTML='<div class="view"><canvas></canvas><div class="tags"></div><p class="hd"></p><p class="msg"></p><div class="ctl"></div></div><aside></aside>'; document.body.appendChild(e);
    const cv=e.querySelector('canvas'), r=new THREE.WebGLRenderer({canvas:cv,antialias:!IS_TOUCH}); r.setPixelRatio(Math.min(LITE?1:2,devicePixelRatio||1)); r.outputEncoding=THREE.sRGBEncoding;
    const sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(55,1,.1,6000), fns=[], q=s=>e.querySelector(s); let on=true, t0=performance.now(), W=0, H=0;
    const loop=t=>{ if(!on) return; requestAnimationFrame(loop); const dt=Math.min(.05,Math.max(0,(t-t0)/1000)); t0=t; const w=cv.clientWidth|0, h=cv.clientHeight|0;
      if(w&&h&&(w!==W||h!==H)){ W=w; H=h; r.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } for(const f of fns.slice()) f(dt); r.render(sc,cam); };
    requestAnimationFrame(loop); requestAnimationFrame(()=>e.classList.add('on')); document.body.classList.add('simon');
    e.addEventListener('pointerdown',ev=>{ if(TALK.on&&!ev.target.closest('aside')){ ev.stopPropagation(); ev.preventDefault(); TALK.next(); } },true);      // 대사가 떠 있으면 화면을 눌러 넘긴다
    goal('');
    return {e,cv,r,sc,cam,aside:q('aside'),tags:q('.tags'),ctl:q('.ctl'),
      tick(f){ fns.push(f); return ()=>{ const i=fns.indexOf(f); if(i>=0) fns.splice(i,1); }; },
      hd(t){ q('.hd').textContent=t; },
      msg(t,bad){ const m=q('.msg'); m.textContent=t||''; m.classList.toggle('bad',!!bad); m.classList.remove('pop'); void m.offsetWidth; if(t) m.classList.add('pop'); },
      px(v){ const n=v.clone().project(cam); return [(n.x+1)/2*cv.clientWidth,(1-n.y)/2*cv.clientHeight,n.z]; },
      ray(ev){ const b=cv.getBoundingClientRect(), rc=new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((ev.clientX-b.left)/b.width*2-1,-(ev.clientY-b.top)/b.height*2+1),cam); return rc; },
      shake(){ e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); },
      async close(){ e.classList.remove('on'); document.body.classList.remove('simon'); await sleep(450); on=false; r.dispose(); try{ r.forceContextLoss(); }catch(_){} e.remove(); } }; },
  // 단답 : 맞을 때까지 · 틀리면 '다시 풀어 보자' 만
  ask(s,q,test,ph='답을 쓴다'){ return new Promise(res=>{ const box=document.createElement('div'); box.className='ask'; box.innerHTML='<p class="q"></p><form><input type="text" autocomplete="off" spellcheck="false"><button type="submit">확인</button></form><p class="r"></p>';
    box.querySelector('.q').textContent=q; const inp=box.querySelector('input'), r=box.querySelector('.r'); inp.placeholder=ph; s.aside.appendChild(box); box.scrollIntoView({block:'nearest'}); setTimeout(()=>inp.focus(),350); inp.addEventListener('focus',()=>setTimeout(()=>box.scrollIntoView({block:'start',behavior:'smooth'}),350));      /* 5.7 점검 : 태블릿 자판이 입력 칸을 덮지 않게 */
    ['keydown','keyup'].forEach(n=>inp.addEventListener(n,e=>e.stopPropagation()));
    box.querySelector('form').addEventListener('submit',e=>{ e.preventDefault(); const v=inp.value.replace(/\s+/g,''); if(!v) return;
      if(test(v)){ AUDIO.tone(660,.08,'sine',.05); AUDIO.tone(990,.12,'sine',.05,.08); r.textContent='맞았다'; r.className='r ok'; inp.disabled=true; box.querySelector('button').disabled=true; setTimeout(()=>res(inp.value.trim()),700); }
      else { AUDIO.tone(180,.18,'square',.05); r.textContent='다시 풀어 보자'; r.className='r bad'; inp.select(); } }); }); },
  // 별 · 구름 그림
  dot(){ return this._dot||(this._dot=(()=>{ const c=A3.cv(64,64), g=c.getContext('2d'), r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.22,'rgba(255,255,255,.9)'); r.addColorStop(.5,'rgba(255,255,255,.22)'); r.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c); if(LITE){ t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; } return t; })()); },      /* 5.7 : 작은 점은 그림 한가운데(밝은 곳)를 읽게 */
  cloud(seed){ const c=A3.cv(256,256), g=c.getContext('2d'); let s=seed*7919+13; const rnd=()=>((s=(s*9301+49297)%233280)/233280);
    for(let i=0;i<80;i++){ const a=rnd()*6.283, d=rnd()*rnd()*78, x=128+Math.cos(a)*d, y=128+Math.sin(a)*d*.8, rr=16+rnd()*44, gr=g.createRadialGradient(x,y,0,x,y,rr); gr.addColorStop(0,'rgba(255,255,255,'+(.08+rnd()*.12)+')'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,256,256); }
    return new THREE.CanvasTexture(c); },
  pts(n,at,size,cols,add=true){ const p=new Float32Array(n*3), c=new Float32Array(n*3), col=new THREE.Color(); for(let i=0;i<n;i++){ const v=at(i); p[i*3]=v.x; p[i*3+1]=v.y; p[i*3+2]=v.z; col.set(cols[i%cols.length]); c[i*3]=col.r; c[i*3+1]=col.g; c[i*3+2]=col.b; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('color',new THREE.BufferAttribute(c,3));
    return new THREE.Points(g,new THREE.PointsMaterial({size,map:this.dot(),vertexColors:true,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,sizeAttenuation:true})); },
  puff(col,op,sc,pos,seed,dark){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.cloud(seed),color:col,transparent:true,opacity:op,depthWrite:false,blending:dark?THREE.NormalBlending:THREE.AdditiveBlending,rotation:Math.random()*6.283}));
    m.scale.setScalar(sc); m.position.copy(pos); return m; } };

/* ---------- 성운 · 성단 (이름표 없이 — 모습으로 알아본다) ---------- */
const SKYOBJ={
  open(){ const G=new THREE.Group(); G.add(SIM.pts(14,()=>RDIR().multiplyScalar(2+Math.random()*7),3.4,[0xd6e6ff,0x9cc0ff,0xffffff]),SIM.pts(32,()=>RDIR().multiplyScalar(1+Math.random()*8.5),1.7,[0xa8c6ff,0xe0ecff,0x8fb0ff])); G.r=9; return G; },      // 산개 성단 : 젊고 푸른 별 수십 개가 성기게
  globular(){ const G=new THREE.Group(); G.add(SIM.pts(5200,()=>RDIR().multiplyScalar(7.5*Math.pow(Math.random(),2.4)),.62,[0xffe2b0,0xffc887,0xfff3dc,0xffb070]));      // 구상 성단 : 늙은 별 수십만이 공처럼 (가운데로 빽빽하게)
    G.add(SIM.puff(0xffd49a,.5,9,V3(0,0,0),3)); G.r=8; return G; },
  emission(){ const G=new THREE.Group(), C=[0xff3b5c,0xff6f8e,0xe0326e,0xff8aa0]; for(let i=0;i<7;i++) G.add(SIM.puff(C[i%4],.5,12+Math.random()*9,RDIR().multiplyScalar(Math.random()*4.5),i+11));      // 방출 성운 : 스스로 빛나는 붉은 구름 · 안에 갓 태어난 뜨거운 별
    G.add(SIM.pts(6,()=>RDIR().multiplyScalar(Math.random()*2.5),2.8,[0xe8f0ff])); G.r=10; return G; },
  reflection(){ const G=new THREE.Group(), C=[0x3f6fff,0x6f9bff,0x8fb2ff]; for(let i=0;i<5;i++) G.add(SIM.puff(C[i%3],.34,10+Math.random()*7,RDIR().multiplyScalar(Math.random()*3).add(V3(1.6,0,0)),i+31));      // 반사 성운 : 곁의 밝은 별빛을 받아 파랗게
    const st=new THREE.Sprite(new THREE.SpriteMaterial({map:SIM.dot(),color:0xf4f8ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); st.scale.setScalar(6.5); st.position.set(-4.2,2.6,1.5); G.add(st);
    G.add(SIM.pts(3,()=>V3(-6+Math.random()*3,-2+Math.random()*5,Math.random()*2),2.2,[0xe8f0ff])); G.r=10; return G; },
  dark(){ const G=new THREE.Group(); const bg=SIM.pts(1100,()=>V3(GAUSS()*15,GAUSS()*10,-9-Math.random()*6),1.15,[0xffffff,0xffe6c8,0xcfe0ff]); bg.renderOrder=1; G.add(bg);      // 암흑 성운 : 뒤의 별빛을 가리는 검은 구름 (뒤에 별이 빽빽한 곳)
    const gl=SIM.puff(0xc8b9a0,.32,46,V3(0,0,-14),51); gl.renderOrder=1; G.add(gl);
    for(let i=0;i<6;i++){ const d=SIM.puff(0x020203,1,13+Math.random()*9,V3((Math.random()-.5)*9,(Math.random()-.5)*5,Math.random()*3),i+61,true); d.renderOrder=5; G.add(d); } G.r=12; return G; } };
// 레아 선장의 항해 일지 — 한 연이 이정표 하나 (정답은 [0])
const POEM=[
  ['별빛을 삼키는 검은 장막은 아직 건드리지 마라.','갓 태어난 푸른 별들이 드문드문 모여','길을 밝히고 있으니, 그 푸른 점들을 따라라.'],
  ['푸른 별들이 태어난 요람이 그 곁에 있다.','아기별의 뜨거운 숨결을 받아','그 빛에 들떠 스스로 빛나는 붉은 파스텔 구름.'],
  ['다음 구름은 제 빛이 없다.','곁에 선 별의 빛을 빌려 입고','새벽 하늘처럼 파랗게 번질 뿐.'],
  ['푸른 안개를 지나면, 늙은 별 수십만이','서로를 놓지 못해 둥글게 뭉쳐 있다.','이 하늘에서 가장 오래된 등불.'],
  ['그리고 마지막 — 처음에 피했던 그 검은 장막으로.','별빛 한 점 새어 나오지 않는 그 구름 뒤에','집으로 가는 문이 숨어 있다.']];
const SKYROUTE=[['open','dark','globular'],['emission','reflection','dark'],['reflection','emission','open'],['globular','open','reflection'],['dark','emission','globular']];


/* ---------- 누르고 있기 · 연타 막대 (화면 오른쪽 아래) ---------- */
function HOLDBAR({k,btn,rate=.45,decay=.12,mash=false,step=.07,fn}){ const T=document.createElement('div'); T.id='torq'; const SV=document.querySelector('#sim.on .view'); if(SV) T.classList.add('insim');      /* 5.7 점검 : 시뮬레이터 안에서는 오른쪽 설명 칸을 넘지 않게 */ T.innerHTML='<p class="k"></p><div class="t"><i></i></div><p class="m"></p><button></button>'; document.body.appendChild(T);
  T.querySelector('.k').textContent=k; const b=T.querySelector('button'), bar=T.querySelector('i'); b.textContent=btn; let press=false, v=0, hit=0;
  const dn=e=>{ e.preventDefault(); press=true; b.classList.add('on'); if(mash) hit++; }, up=()=>{ press=false; b.classList.remove('on'); }, kd=e=>{ if(e.code==='Space'&&!e.repeat&&!TALK.on){ e.preventDefault(); if(mash) hit++; } };
  b.addEventListener('pointerdown',dn); addEventListener('pointerup',up); addEventListener('pointercancel',up); addEventListener('keydown',kd); requestAnimationFrame(()=>T.classList.add('on'));
  return until(dt=>{ if(TALK.on) return false; const on=press||keys.Space; if(mash){ v+=hit*step; hit=0; v-=dt*decay; } else if(on) v+=dt*rate; else v-=dt*decay; v=clamp(v,0,1); bar.style.width=v*100+'%'; fn&&fn(v,on,dt); return v>=1; })
    .then(()=>{ b.removeEventListener('pointerdown',dn); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); removeEventListener('keydown',kd); T.classList.remove('on'); setTimeout(()=>T.remove(),400); }); }

const A4={
  // 원자로가 켜진 다음부터 끝까지 (멈춘 자리부터 — S.flags)
  async go(){ const f=S.flags;
    if(!f.blackout) await this.blackout();
    if(!f.battery) await this.battery();
    if(!f.routed) await this.route();
    if(!f.arrived) await this.arrive();
    if(!f.balloon) await this.holo();
    if(!f.tank) await this.galley();
    await this.blowout();
    return A3.wormhole(); },
  /* 5.5 사용자 : 함교도 안전하지 않다 — 함교 문을 잠그고 성체를 덕트에 넣던 lockBridge 를 없앴다 (추격은 계속 · 앉아 계산하는 동안만 멈춘다) */
  /* 5.5 사용자 : 홀로 장치는 항법석 컴퓨터가 아니라 함교 정면(창 앞) 오른쪽 조종석 콘솔 — 책상 윗면 0.86 m */
  HOLO:{x:1.75,z:-7.15}, HSEAT:{x:1.75,z:-6.15},
  nav(){ if(this._nav&&this._nav.parent) return this._nav; const U=this.HOLO, m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),PICK); m.position.set(U.x,1,U.z); WORLD.add(m); return this._nav=m; },
  async seat(){ const U=this.HOLO, Sx=this.HSEAT; await camTo({x:Sx.x,z:Sx.z,yaw:yawTo(U.x,U.z),pitch:-.3,eye:1.32},1); },

  /* ---------- ① 항로 : 시를 따라 성운 · 성단을 고른다 ---------- */
  async route(){ SAVE.at('route'); const f=S.flags; S.phase='cut'; P.free=false; goal(''); ME.bar=true; ME.show();
    await this.seat(); P.look=true;
    await TALK.say([VGC('전원 연결. 홀로 장치 켜집니다.'),VGC('불은 꺼졌지만 원자로는 돌고 있습니다. 엔진은 원자로에서 바로 힘을 받습니다 — 1호를 움직일 수 있습니다.'),
      I('여기는 처음 보는 하늘이야. 길은 알아?'),VGC('1호 항법 기록은 ARGO 가 지웠습니다. 다만 레아 선장의 개인 항해 일지가 남아 있습니다.'),
      VGC('웜홀은 여기서 멉니다. 사이에 성단과 성운이 겹겹이 있어 직접 보이지 않습니다.'),VGC('레아 선장은 지나온 길을 시로 적어 두었습니다. 이정표를 하나씩 — 일지가 말하는 곳을 고르십시오.')]);
    await this.routeSim(); f.routed=true;
    await TALK.say([VGC('항로 입력 완료. 산개 성단, 방출 성운, 반사 성운, 구상 성단 — 그리고 암흑 성운 뒤의 웜홀.'),I('…고마워요, 레아 선장.'),VGC('이 길을 따라 주름길을 엽니다. 올 때처럼 — 웜홀 입구 앞까지 한 번에 건너뜁니다.'),I('…가자. 저게 또 오기 전에.')]);
    P.look=false; },
  async routeSim(){ const s=SIM.open('route'), C=s.cam, NUM=['하나','둘','셋','넷','다섯']; s.hd('1호 항법 · 웜홀까지의 길 — 일지가 말하는 곳을 누른다'); s.sc.background=new THREE.Color(0x010206);
    s.aside.innerHTML='<p class="k">선장 레아의 항해 일지 · 마지막 장</p><h3>웜홀로 돌아가는 길</h3>'+POEM.map((st,i)=>'<div class="st" data-i="'+i+'"><b>'+NUM[i]+'</b>'+st.map(l=>'<span>'+l+'</span>').join('')+'</div>').join('');
    const sts=[...s.aside.querySelectorAll('.st')];
    { const st=SIM.pts(6000,()=>V3((Math.random()-.5)*1400,(Math.random()-.5)*900,300-Math.random()*1300),1.6,[0xffffff,0xdfe8ff,0xffeedd,0xbfd4ff],false); st.material.transparent=false; st.material.alphaTest=.35; s.sc.add(st); }
    C.position.set(0,0,0); const lk=V3(0,0,-100); C.lookAt(lk);
    const fly=(to,look,dur)=>new Promise(res=>{ const p0=C.position.clone(), l0=lk.clone(); let k=0; AUDIO.noise(dur,.07,0,700); const off=s.tick(dt=>{ k=Math.min(1,k+dt/dur); const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; C.position.lerpVectors(p0,to,e); lk.lerpVectors(l0,look,Math.min(1,e*1.3)); C.lookAt(lk); if(k>=1){ off(); res(); } }); });
    const fadeOut=(g,dur=.6)=>new Promise(res=>{ const M=[]; g.traverse(o=>{ if(o.material){ o.material.transparent=true; M.push([o.material,o.material.opacity]); } }); let k=0; const off=s.tick(dt=>{ k=Math.min(1,k+dt/dur); M.forEach(([m,o])=>m.opacity=o*(1-k)); if(k>=1){ off(); s.sc.remove(g); res(); } }); });
    /* 5.7 사용자 : 디벗에서 어떤 고개는 오른쪽 후보만 눌리고 왼쪽 둘은 안 눌렸다 → 단추의 click 에 기대지 않는다
       화면(보기 칸) 어디를 눌러도 손을 뗄 때 가장 가까운 후보를 고른다 (구름 가장자리를 눌러도) · 끌면(10 px 넘게) 고르지 않는다 */
    const choose=G=>new Promise(res=>{ const th=Math.tan(C.fov*Math.PI/360), V=s.e.querySelector('.view'), at=[], bs=G.map((g,i)=>{ const b=document.createElement('button'); b.className='tag'; b.setAttribute('aria-label','후보 '+(i+1)); b.addEventListener('click',e=>{ if(e.detail===0) pick(i); }); s.tags.appendChild(b); return b; });
      let pd=null, fin=false; const pick=i=>{ if(fin||TALK.on) return; fin=true; AUDIO.click&&AUDIO.click(); done(i); };
      const near=(cx,cy)=>{ const b=V.getBoundingClientRect(), x=cx-b.left, y=cy-b.top; let bi=-1, bd=1e9; at.forEach(([px,py,r,vis],i)=>{ if(!vis) return; const d=Math.hypot(x-px,y-py)-r; if(d<bd){ bd=d; bi=i; } }); return bd<Math.max(90,b.width*.12)?bi:-1; };
      const dn=e=>{ pd=[e.clientX,e.clientY,e.pointerId]; }, up=e=>{ if(!pd||pd[2]!==e.pointerId) return; const m=Math.hypot(e.clientX-pd[0],e.clientY-pd[1]); pd=null; if(m>10) return; const i=near(e.clientX,e.clientY); if(i>=0){ e.preventDefault(); pick(i); } }, cc=()=>{ pd=null; };
      V.addEventListener('pointerdown',dn,true); V.addEventListener('pointerup',up,true); V.addEventListener('pointercancel',cc,true);
      const off=s.tick(()=>bs.forEach((b,i)=>{ const g=G[i], [x,y,z]=s.px(g.position), dd=g.position.distanceTo(C.position), rp=Math.max(40,g.r*.8/dd*(s.cv.clientHeight/2)/th); b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+rp*2+'px;height:'+rp*2+'px;display:'+(z<1?'block':'none'); at[i]=[x,y,rp,z<1]; }));
      const done=i=>{ off(); V.removeEventListener('pointerdown',dn,true); V.removeEventListener('pointerup',up,true); V.removeEventListener('pointercancel',cc,true); bs.forEach(b=>b.remove()); res(i); }; });
    await sleep(700);
    for(let i=0;i<5;i++){ sts.forEach((e,j)=>e.classList.toggle('now',j===i)); sts[i].scrollIntoView({block:'nearest',behavior:'smooth'});
      const base=C.position.clone().add(V3(0,0,-95)), xs=[-32,0,32].sort(()=>Math.random()-.5), kinds=SKYROUTE[i].slice().sort(()=>Math.random()-.5);
      const G=kinds.map((k,j)=>{ const g=SKYOBJ[k](); g.kind=k; g.position.copy(base).add(V3(xs[j],(Math.random()-.5)*14,(Math.random()-.5)*16)); s.sc.add(g); return g; }); this._G=G;      // 점검용
      await fly(C.position.clone(),base.clone(),.9);
      for(;;){ const g=G[await choose(G)], from=C.position.clone();
        if(g.kind!==SKYROUTE[i][0]){ await fly(from.clone().lerp(g.position,.5),g.position.clone(),1.1); s.shake(); AUDIO.noise(.5,.2,0,260); AUDIO.tone(120,.3,'square',.05); s.msg('다시 풀어 보자',true); await sleep(1000); s.msg(''); await fly(from,base.clone(),1.1); continue; }
        AUDIO.tone(520,.1,'sine',.05); AUDIO.tone(780,.14,'sine',.05,.1); G.filter(o=>o!==g).forEach(o=>fadeOut(o));
        if(i<4){ await fly(g.position.clone().add(V3(0,0,g.r*2.4)),g.position.clone(),1.8); sts[i].classList.add('done'); await sleep(350);
          await Promise.all([fly(g.position.clone().add(V3(0,0,-g.r*1.6)),g.position.clone().add(V3(0,0,-120)),1.3),sleep(800).then(()=>fadeOut(g,.5))]); }
        else { sts[i].classList.add('done'); await this.wormSim(s,g,fly,lk); }
        break; } }
    await s.close(); },
  // 마지막 검은 장막 속으로 → 그 뒤에 웜홀
  async wormSim(s,g,fly,lk){ const C=s.cam, c=A3.cv(256,256), x=c.getContext('2d'), r=x.createRadialGradient(128,128,0,128,128,128);
    r.addColorStop(0,'rgba(10,20,60,1)'); r.addColorStop(.38,'rgba(40,70,160,.9)'); r.addColorStop(.52,'rgba(220,235,255,1)'); r.addColorStop(.62,'rgba(120,160,255,.5)'); r.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=r; x.fillRect(0,0,256,256);
    const w=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0})); w.position.copy(g.position).add(V3(0,0,-70)); w.scale.setScalar(30); s.sc.add(w);
    const off=s.tick(dt=>{ w.material.rotation+=dt*.4; });
    await fly(g.position.clone().add(V3(0,0,-4)),g.position.clone().add(V3(0,0,-80)),2.4); s.sc.remove(g);
    AUDIO.hum(1.2,30); await new Promise(res=>{ let k=0; const o=s.tick(dt=>{ k=Math.min(1,k+dt/1.6); w.material.opacity=k; if(k>=1){ o(); res(); } }); });
    s.msg('웜홀'); await sleep(1400); s.msg(''); await fly(w.position.clone().add(V3(0,0,12)),w.position.clone(),2); off(); },

  /* ---------- ② 주름길 도약 → 웜홀 앞 (5.5 사용자 : '사흘 뒤' 는 우습다 — 올 때처럼 한 번에) ---------- */
  async arrive(){ SAVE.at('balloon'); const f=S.flags; S.phase='cut'; P.free=false; goal(''); await this.seat(); P.look=true;
    AUDIO.tone(40,2.2,'sawtooth',.07,0,160); THUD(.8); FX.shake(1.4,.05); AUDIO.noise(1.8,.16,0,400); await sleep(900); FX.flash('#cfe4ff',900); await sleep(1100); FX.shake(.4,.02); ME.heal();
    stamp('하위헌스 1호 · 함교','웜홀 앞 30만 km');
    await TALK.say([VGC('도약 완료. 크리스, 웜홀 입구가 보입니다. 30만 km 앞.'),I('…레아 선장이 남긴 길, 맞았네.'),
      VGC('웜홀 너머 출구를 맞추려고 우리 은하까지의 거리를 다시 계산했습니다.'),VGC('그런데 이상합니다. 우리 은하까지의 거리가 — 올 때 쓴 값과 다릅니다.'),I('다르다니? 길을 잃은 거야?'),
      VGC('아닙니다. 올 때 쓴 4억 3천만 광년은, 우리 은하의 빛이 여기까지 달려온 거리입니다.'),VGC('빛이 달려오는 그 긴 시간 동안에도 우주는 팽창했습니다. 지금 우리 은하는 그보다 더 멀리 있습니다.'),I('얼마나 더?'),
      VGC('정확한 값은 계산해 봐야 합니다. 모형값으로 추정해야 합니다 — 1호 연구실의 우주 팽창 모형, 풍선입니다.')]);
    P.look=false; await camTo({eye:1.66,pitch:0},.6); f.arrived=true; },
  /* ---------- 연구실 예비 큐브 · 남은 애벌레 ---------- */
  async labCube(){ SAVE.at('labcube'); const f=S.flags; S.phase='play'; P.free=true; ME.bar=true; ME.show(); MUSIC.play('hunt',{fade:2});
    LARVA.hosts.forEach(h=>h.done=true); LARVA.on=true; LARVA.onKill=null; const H=GAME.hosts||[];      // 지난 미션에서 깨우지 못한 것은 치우고
    /* 5.4 사용자 : 둘 — 연구실 시신 하나 · 연구실 입구 왼쪽 벽 아래 덕트 하나(들어서면 등 뒤에서) (전에는 셋째가 동면 C 시신이라 가는 길에 안 나왔다) */
    if(H[5]) LARVA.host({x:H[5].x,z:H[5].z,near:4.6}); const ld=this.lowDuct(35.2,8.42,Math.PI); LARVA.host({x:ld.x,z:ld.z-.3,near:4,duct:{y:.55,open:ld.open}});
    GAME.save(P.x,P.z,P.yaw);      /* 5.4 : 놓은 뒤에 저장 (죽으면 둘 모두 다시) */
    const cs=A3.caseAt('cube','연구실',43.78,2.6,'예비 노심 큐브',this.cubeIn(),{y:.91,ry:0,bare:true,my:.1});      // 5.4 사용자 : 바닥이 아니라 실험대 위
    goal('미션 2 · 연구실에서 예비 노심 큐브를 찾아 가져온다 (중앙 복도 · 연구실)');
    for(;;){ await STORY.wait(cs.pick,'집는다 · 예비 노심 큐브',{range:2.3}); if(RX.threat()){ toast('…뭔가 기어 온다 — 등 뒤부터 처리한다',2600); await sleep(900); continue; } break; }
    await A3.take(cs); f.spare=true; f.cube=true; RX.cube=RX.cubeMesh(); RX.hold(); GAME.save(P.x,P.z,P.yaw);
    const show=()=>goal('작은 반응 '+LARVA.left()+' — 남은 애벌레를 모두 없앤다'); if(LARVA.left()>0){ show(); LARVA.onKill=()=>show(); await until(()=>LARVA.left()===0&&S.phase==='play'); }
    LARVA.on=false; LARVA.onKill=null; S.phase='cut'; P.free=false; goal('');
    await TALK.say([{...VGC('작은 반응… 0. 1호 안의 애벌레는 이제 없습니다.'),fx:()=>{ for(let i=0;i<3;i++) AUDIO.tone(1200,.05,'sine',.04,i*.3); }},I('…끝났다. 작은 것들은.'),VGC('원자로로 가십시오. 예비 큐브를 노심 점화 소켓에 넣고 점화합니다.')]);
    S.phase='play'; P.free=true; },
  cubeIn(){ const c=RX.cubeMesh(); c.scale.setScalar(1.2); return c; },
  // 벽 아래 환기 덕트 (5.4) : 어두운 구멍 + 격자 덮개 — open() 이면 덮개가 튕겨 나와 바닥에 떨어진다 (앞 = +z · ry 로 돌린다)
  lowDuct(x,z,ry=0){ if(this._ld&&this._ld.g.parent) return this._ld; const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; WORLD.add(g);
    const hole=new THREE.Mesh(new THREE.PlaneGeometry(.56,.32),new THREE.MeshBasicMaterial({color:0x020203})); hole.position.set(0,.28,.012); g.add(hole);
    const steel=new THREE.MeshStandardMaterial({color:0x6c737a,roughness:.5,metalness:.7}), gr=new THREE.Group(); gr.position.set(0,.28,.03); g.add(gr);
    for(const [w,h,px,py] of [[.6,.03,0,.165],[.6,.03,0,-.165],[.03,.36,.285,0],[.03,.36,-.285,0]]){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.02),steel); m.position.set(px,py,0); gr.add(m); }
    for(let i=-3;i<=3;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.012,.3,.035),steel); m.position.x=i*.075; m.rotation.y=.5; gr.add(m); }
    const open=async()=>{ gr.position.set(0,.28,.03); gr.rotation.set(0,0,0); SFX.play('locker_close',{at:g.position,vol:.6}); AUDIO.noise(.2,.12,0,1600);
      await over(.45,e=>{ gr.position.z=.03+e*.55; gr.position.y=.28+Math.sin(e*Math.PI)*.18-e*.26; gr.rotation.x=-e*1.57; gr.rotation.z=e*.5; }); THUD(.12); };
    return this._ld={g,x,z,open}; },

  /* ---------- ③ 예비 큐브 → 정전 → 성체 ---------- */
  /* 5.7 : 기관실 천장 바로 아래 큰 환기 덕트 (벽을 따라 4 m) — 앞면 가운데 격자 구멍. 첫 등장 때 부서진다 (blackout)
     자리 : 내가 있는 쪽에서 비스듬히(정면 위가 아니라 고개를 들어 보이는 곳) · 가리는 것이 없는 쪽을 고른다 */
  ceilDuct(){ const C=RX.C, Y=9.55, cam=camera.getWorldPosition(V3(0,0,0)), pa=Math.atan2(cam.x-C.x,cam.z-C.z), rc=new THREE.Raycaster(); rc.camera=camera;
    const hits=(o,d,far)=>{ rc.set(o,d); rc.far=far; return rc.intersectObjects(WORLD.children,true).filter(h=>h.object.isMesh&&h.object.visible&&h.object.material!==PICK&&!h.object.material.transparent); };
    let best=null; for(const k of [.85,-.85,1.15,-1.15,.55,-.55,1.5,-1.5]){ const a=pa+k, d=V3(Math.sin(a),0,Math.cos(a)), wh=hits(V3(C.x,Y,C.z),d,14)[0], rw=wh?wh.distance:7.8, R=Math.max(4,rw-.6);
      const O=V3(C.x+d.x*R,Y,C.z+d.z*R).addScaledVector(d,-.55), to=O.clone().sub(cam), L=to.length(), clear=!hits(cam,to.normalize(),L-.3).length; const c={a,R,O,d}; if(!best) best=c; if(clear){ best=c; break; } }
    const {a,R,d}=best, n=d.clone().negate(), r=V3(Math.cos(a),0,-Math.sin(a)), g=new THREE.Group(); g.position.set(C.x+d.x*R,Y,C.z+d.z*R); g.rotation.y=Math.atan2(n.x,n.z); WORLD.add(g);
    const st=new THREE.MeshStandardMaterial({color:0x4f565d,metalness:.6,roughness:.62}), dk=new THREE.MeshBasicMaterial({color:0x010101,side:THREE.BackSide}), bx=(w,h,dd,x,y,z,m=st,par=g)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m); o.position.set(x,y,z); par.add(o); return o; };
    const L=4, H=.9, D=1.1, HW=.9, HH=.66;
    bx(L-.08,H-.06,D-.06,0,0,0,dk); bx(L,.04,D,0,H/2,0); bx(L,.04,D,0,-H/2,0); bx(L,H,.04,0,0,-D/2); bx(.04,H,D,-L/2,0,0); bx(.04,H,D,L/2,0,0);
    const sw=(L-HW)/2; bx(sw,H,.04,-(HW/2+sw/2),0,D/2); bx(sw,H,.04,HW/2+sw/2,0,D/2); bx(HW,(H-HH)/2,.04,0,HH/2+(H-HH)/4,D/2);
    const lip=new THREE.Group(); lip.position.set(0,-HH/2,D/2); g.add(lip); bx(HW,(H-HH)/2,.04,0,-(H-HH)/4,0,st,lip);      // 아래 턱 : 부서질 때 바깥으로 꺾인다
    for(const x of [-1.8,-1,1,1.8]){ bx(.06,.03,D+.06,x,H/2+.015,0); bx(.06,.03,D+.06,x,-H/2-.015,0); bx(.06,H+.06,.03,x,0,D/2+.015); }
    for(const x of [-1.4,1.4]){ const rod=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1.1,6),st); rod.position.set(x,H/2+.55,0); g.add(rod); }
    const gr=new THREE.Group(); gr.position.set(0,0,D/2+.03); g.add(gr);
    for(const [w,h,px,py] of [[HW+.06,.035,0,HH/2],[HW+.06,.035,0,-HH/2],[.035,HH,HW/2,0],[.035,HH,-HW/2,0]]) bx(w,h,.025,px,py,0,st,gr);
    for(let i=-5;i<=5;i++){ const m=bx(.014,HH-.04,.04,i*.075,0,0,st,gr); m.rotation.y=.55; }
    const base=g.position.clone(), O=base.clone().addScaledVector(n,D/2);
    const jolt=k=>over(.28,e=>{ const q=k*(1-e); g.position.set(base.x+(Math.random()-.5)*q,base.y+(Math.random()-.5)*q,base.z+(Math.random()-.5)*q); }).then(()=>g.position.copy(base));
    const burst=()=>{ const fly=[gr]; for(let i=0;i<3;i++) fly.push(bx(.18+Math.random()*.2,.02,.12+Math.random()*.1,(Math.random()-.5)*.6,-HH/2,D/2));
      fly.forEach((o,i)=>{ const wp=o.getWorldPosition(V3(0,0,0)), wq=o.getWorldQuaternion(new THREE.Quaternion()); WORLD.add(o); o.position.copy(wp); o.quaternion.copy(wq);
        const v=n.clone().multiplyScalar(2+Math.random()*1.5).addScaledVector(r,(Math.random()-.5)*2).add(V3(0,1+Math.random(),0)), sp=V3(Math.random()*8-4,Math.random()*8-4,Math.random()*8-4); let done=false;
        const fn=dt=>{ if(done) return; v.y-=9.8*dt; o.position.addScaledVector(v,dt); o.rotation.x+=sp.x*dt; o.rotation.y+=sp.y*dt; o.rotation.z+=sp.z*dt; const fy=floorAt(o.position.x,o.position.z)+.03;
          if(o.position.y<=fy){ o.position.y=fy; done=true; o.rotation.x=o.rotation.z=0; untick(fn); SFX.play('thud',{at:o.position,vol:i?.35:.8}); AUDIO.noise(.2,.12,0,2500); } }; TICK.push(fn); });
      over(.25,e=>lip.rotation.x=-1.15*e); };
    return {g,O,n,r,W:HW,H:HH,jolt,burst}; },
  async blackout(){ SAVE.at('blackout'); const f=S.flags; S.phase='cut'; P.free=false; goal(''); LARVA.on=false; f.power=true; GAME.save(56.3,10.5,-Math.PI/2); const gv=GUN.held&&GUN.held.visible;
    if(typeof GAME.lightsOn==='function'&&!f.dark) GAME.lightsOn(); RX.boost=2.5;
    await TALK.say([{...VGC('원자로 재점화! 출력 12 퍼센트… 30 퍼센트…'),auto:2300},{...I('…됐다.'),auto:1200},{...VGC('1호 전력 복구 — 배전 시작합니—'),auto:1500}]);
    // 정전 : 등이 떨다 → 꺼진다
    if(typeof FLICKER!=='undefined'){ FLICKER.start(); FLICKER.hold=false; } let k=0; const crazy=dt=>{ k+=dt; FLICKER.g=Math.random()<.5?Math.random()*.25:.5+Math.random()*.5; if(k>1.6) FLICKER.g*=Math.max(0,1-(k-1.6)*1.8); }; TICK.push(crazy);
    THUD(.7); FX.shake(.6,.04); AUDIO.noise(1.4,.14,0,300); for(let i=0;i<6;i++) AUDIO.tone(60+i*12,.12,'square',.03,i*.25); await sleep(2200); untick(crazy);
    AUDIO.tone(140,.9,'sawtooth',.06,0,-120); f.power=false; f.dark=true; FLICKER.stop(); STORY.dark(true); SHIP.dim=.8; if(SHIP.hemi) SHIP.hemi.intensity=.035; GUN.setLamp(false,true); RX.boost=1;
    await sleep(1200);
    await TALK.say([I('…불이.'),VGC('배전선 절단! 원자로는 돌고 있습니다 — 전기가 배로 가지 못합니다.'),VGC('끊긴 곳은… 원자로 냉각 덕트 안. 누군가 안에서 뜯었습니다.')]);
    AUDIO.click(); await sleep(150); GUN.setLamp(true); $('#torch').classList.add('deep'); AUDIO.tone(2400,.03,'square',.05,.35); setTimeout(()=>STORY.torch(1),380); if(GUN.held) GUN.held.visible=gv!==false; await sleep(700);
    // 5.5 사용자 : 바닥까지 내려오지 않는다 — 냉각 덕트 입구에 거꾸로 매달려 나를 보다가 → 울부짖고 → 덕트 안으로 기어 들어간다
    await TALK.say([VGC('…크리스. 새 반응 하나. 아주 큽니다.'),VGC('원자로 열에 가려 지금까지 잡히지 않았습니다. 냉각 덕트 안 — 바로 위입니다.'),I('…영상 속, 그것.')]);
    /* 5.7 사용자 : 첫 등장 — 기관실 천장 바로 아래 덕트 하나 → 덕트가 부서지며 얼굴만 나왔다가 → 손전등 빛을 보고 → 안으로 사라진다 (몸 전체는 보이지 않는다)
       구멍 앞의 네모 기둥 밖은 재질 자름면(clippingPlanes)으로 잘라 낸다 → 머리 · 턱만 구멍 밖으로 보인다 */
    const DU=this.ceilDuct(), b=await BEAST.spawn({at:{x:DU.O.x,z:DU.O.z},face:0,clip:'idle'}); b.wrap.visible=false; GAME.beast=b;
    MUSIC.play('hunt',{fade:1}); const f0=camera.fov, zoom=(to,d)=>{ const a=camera.fov; return over(d,e=>{ camera.fov=lerp(a,to,e); camera.updateProjectionMatrix(); }); };
    await lookAt(DU.O.x,DU.O.y-.1,DU.O.z,1); P.look=true; await zoom(f0*.36,1.2);
    for(let i=0;i<3;i++){ THUD(.45+i*.15); AUDIO.noise(.3,.16+i*.04,0,600); DU.jolt(.03+i*.02); FX.shake(.15+i*.08,.02); await sleep(700-i*150); }
    SFX.play('beast_growl',{at:DU.O,vol:.9}); await sleep(350);
    DU.burst(); THUD(1); STING(.8); FX.shake(.5,.05); AUDIO.noise(.8,.35,0,3000); await sleep(500);
    { const O=DU.O, n=DU.n, r=DU.r, up=V3(0,1,0), Wd=DU.W*.5, Hd=DU.H*.5, mk=(nm,pt)=>new THREE.Plane().setFromNormalAndCoplanarPoint(nm,pt);
      const planes=[mk(n.clone(),O.clone().addScaledVector(n,-.02)),mk(r.clone(),O.clone().addScaledVector(r,-Wd)),mk(r.clone().negate(),O.clone().addScaledVector(r,Wd)),mk(up.clone(),O.clone().addScaledVector(up,-Hd)),mk(up.clone().negate(),O.clone().addScaledVector(up,Hd))];
      const saved=new Map(); renderer.localClippingEnabled=true; b.wrap.traverse(o=>{ if(!o.material) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(saved.has(m)) return; saved.set(m,m.clippingPlanes); m.clippingPlanes=(m.clippingPlanes||[]).concat(planes); m.needsUpdate=true; }); });
      const cam=camera.getWorldPosition(V3(0,0,0)), hz=Math.hypot(cam.x-O.x,cam.z-O.z), w=b.wrap;
      w.rotation.set(Math.min(1.15,Math.atan2(O.y-cam.y,hz)+.2),Math.atan2(cam.x-O.x,cam.z-O.z),0,'YXZ'); BEAST.play(b,'idle',{fade:0}); if(b.A.idle) b.A.idle.timeScale=.45; b.mixer.update(0);
      let hb=null; b.g.traverse(o=>{ if(!hb&&o.isBone&&/^Head_0/.test(o.name)) hb=o; }); w.position.copy(O); w.updateMatrixWorld(true); const off=w.position.clone().sub(hb?hb.getWorldPosition(V3(0,0,0)):O.clone().add(V3(0,2,0)));
      const inside=O.clone().addScaledVector(n,-.7).add(off), out=O.clone().addScaledVector(n,.5).add(V3(0,-.12,0)).add(off);
      w.position.copy(inside); w.visible=true;
      SFX.play('beast_growl',{at:O,vol:1}); await over(1.6,e=>w.position.lerpVectors(inside,out,e)); await sleep(500);
      await over(1.2,e=>w.position.copy(out).addScaledVector(r,Math.sin(e*Math.PI)*.06)); await sleep(300);
      // 빛을 본다 : 손전등이 얼굴을 비추자 움찔 — 찢어지는 소리 → 덕트 안으로
      AUDIO.click(); AUDIO.tone(2400,.03,'square',.05); BEAST.play(b,Math.random()<.5?'hit':'hit2',{once:true,fade:.05}); SFX.play('beast_roar',{at:O,rate:1.5,vol:.9}); FX.shake(.35,.03); await sleep(250);
      await over(.4,e=>w.position.lerpVectors(out,inside,e)); w.visible=false; THUD(.35);
      for(let i=0;i<4;i++) AUDIO.noise(.3,.14-.03*i,i*.55,500); await sleep(700);
      saved.forEach((v,m)=>{ m.clippingPlanes=v; m.needsUpdate=true; }); w.rotation.set(0,0,0,'XYZ'); if(b.A.idle) b.A.idle.timeScale=1; b.duct=true; }
    await zoom(f0,.6); await sleep(900);
    await TALK.say([VGC('크리스. 잘 들으십시오.'),VGC('저것과 싸우는 건 무리입니다. 권총으로는 멈추지 못합니다.'),VGC('주변에 숨을 곳을 반드시 찾아 숨으십시오 — 바닥 덕트, 침대 밑, 옷장, 화물 상자.'),
      VGC('저는 18 Hz 로, 저것이 얼마나 가까이 있는지만 추적해 드리겠습니다.'),I('…18 Hz. MAYDAY 속에 있던 그 소리.'),VGC('예. 가까워지면 — 숨으십시오.'),VGC('우선 함교로 이동해야 합니다. 웜홀 너머 출구를 계산할 홀로 장치가 거기 있습니다.')]);
    P.look=false; f.blackout=true; f.power=false; await camTo({eye:1.66,pitch:0},.4); },

  /* ---------- 추격 : 어둠 · 손전등 · 18 Hz ---------- */
  async hunt(first=18){ const f=S.flags; f.power=false; f.dark=true; LIGHTS.apply(); $('#torch').classList.add('deep'); ME.bar=true; ME.show(); LARVA.on=false;
    if(!STALK.on){ const b=await A3.hidden(); await STALK.start({beast:b,first,onCatch:()=>GAME.died()}); }
    TRACK.fake=null; TRACK.start(STALK.b); MUSIC.play('hunt',{fade:2}); S.phase='play'; P.free=true; },
  busy(){ return STALK.on&&['attack','warn','drop'].includes(STALK.state); },

  /* ---------- ④ 홀로 장치 → 라운지 배터리 ---------- */
  async battery(){ SAVE.at('battery'); const f=S.flags; await this.hunt(); GAME.save(P.x,P.z,P.yaw,async()=>{ if(STALK.on) STALK.reset(20); });
    toast('VEGA · 18 Hz — 가까워지면 화면 위에 뜬다 · 숨을 곳 : 바닥 덕트 · 침대 밑 · 옷장 · 화물 상자',4200);
    if(!SHIP.doors.bridge.isOpen) await SHIP.doors.bridge.open();
    if(!f.holoDead){ for(;;){ await STORY.at(this.nav(),'켠다 · 홀로 장치 (정면 조종석)','함교로 — 홀로 장치로 우리 은하까지의 거리를 계산한다 (함교 정면 조종석)',{range:2.6,up:.3}); if(this.busy()){ toast('지금은 안 된다 — 저것부터',2200); await sleep(1200); continue; } break; }
      S.phase='cut'; P.free=false; goal(''); await this.seat(); AUDIO.tone(300,.08,'square',.04); await sleep(300); AUDIO.tone(200,.2,'square',.04);
      await TALK.say([VGC('…홀로 장치가 켜지지 않습니다. 배전이 끊겨 함교에 전기가 오지 않습니다.'),I('그럼 계산은?'),VGC('홀로 장치는 배터리로도 돕니다. 라운지 쪽에 예비 배터리가 있다는 기록이 있습니다.'),I('라운지… 저게 돌아다니는 복도를 지나서.')]);
      f.holoDead=true; await camTo({eye:1.66,pitch:0},.4); S.phase='play'; P.free=true; }
    const cs=A3.caseAt('battery','라운지',25.3,19.6,'예비 배터리',this.battMesh(),{bare:true,my:.09,r:.25,ry:.7}); goal('라운지 — 예비 배터리를 찾아 가져온다 (왼쪽 위 배 지도의 라운지 · 중앙 복도에서 들어간다)');      // 시신 곁 바닥 — 옮기다 놓친 것
    if(!(f.mods||[]).includes('battery')){ for(;;){ await STORY.wait(cs.pick,'집는다 · 예비 배터리',{range:2.3}); if(this.busy()){ toast('지금은 안 된다 — 저것부터',2200); await sleep(1200); continue; } break; }
      await A3.take(cs,{quick:'예비 배터리'}); GAME.save(P.x,P.z,P.yaw,async()=>{ if(STALK.on) STALK.reset(20); }); }
    for(;;){ await STORY.at(this.nav(),'꽂는다 · 예비 배터리','함교로 — 홀로 장치에 배터리를 꽂는다 (함교 정면 조종석)',{range:2.6,up:.3}); if(this.busy()){ toast('지금은 안 된다 — 저것부터',2200); await sleep(1200); continue; } break; }
    S.phase='cut'; P.free=false; goal(''); await this.seat();
    { const U=this.HOLO, at=V3(U.x+.35,.95,U.z+.17), bm=this.battMesh(); bm.position.copy(at); WORLD.add(bm); await sleep(250); AUDIO.tone(140,.1,'square',.06); AUDIO.noise(.12,.18,0,900); await sleep(300); }      /* 5.7 사용자 : 손 동작 없이 꽂는다 (손이 셋 되던 곳) */
    for(let i=0;i<4;i++) AUDIO.tone(400+i*160,.08,'sine',.04,i*.12); await sleep(600); f.battery=true; },
  /* 5.5 : 휴대용 전지 묶음 — 노란 띠 · 손잡이 · 앞면 단자 둘 · 초록 충전 등 (어둠 속 손전등에 보이게) */
  battMesh(){ const g=new THREE.Group(), M=RX.mats(), dk=new THREE.MeshStandardMaterial({color:0x1e2228,metalness:.25,roughness:.7}), yl=new THREE.MeshStandardMaterial({color:0xe0a81c,roughness:.5});
    RX.box(.3,.18,.2,dk,0,0,0,g); RX.box(.304,.035,.204,yl,0,-.045,0,g); RX.box(.03,.05,.1,dk,-.1,.11,0,g); RX.box(.03,.05,.1,dk,.1,.11,0,g); RX.box(.23,.025,.035,dk,0,.135,0,g);
    RX.box(.035,.035,.02,M.red,-.08,.04,.105,g); RX.box(.035,.035,.02,new THREE.MeshStandardMaterial({color:0x111111}),-.03,.04,.105,g);
    const led=new THREE.Mesh(new THREE.SphereGeometry(.009,8,6),new THREE.MeshBasicMaterial({color:0x3dff7a,toneMapped:false})); led.position.set(.1,.045,.101); g.add(led);
    { const cv=A3.cv(256,160), x=cv.getContext('2d'); x.fillStyle='#e0a81c'; x.fillRect(0,0,256,160); x.fillStyle='#16191d'; x.fillRect(8,8,240,144); x.fillStyle='#e0a81c'; x.beginPath(); [[58,20],[28,86],[52,86],[38,140],[86,66],[60,66],[78,20]].forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py)); x.fill(); x.font=A3.font(800,34); x.fillText('예비 전지',100,72); x.font=A3.mono(700,30); x.fillText('48 V',104,118);
      const lb=new THREE.Mesh(new THREE.PlaneGeometry(.2,.125),new THREE.MeshStandardMaterial({map:A3.tex(cv),roughness:.6})); lb.rotation.x=-Math.PI/2; lb.position.set(0,.091,.03); g.add(lb); }
    return g; },
  /* 5.5 : 실제 고압 산소통 크기 (지름 20 cm · 높이 약 85 cm) — 초록 몸통 · 흰 어깨 · 표지 띠 · 밸브 · 손잡이 바퀴 · 압력계 (중심 = 몸 가운데) */
  tankMesh(){ const g=new THREE.Group(), body=new THREE.MeshStandardMaterial({color:0x2f8a4e,metalness:.4,roughness:.35}), top=new THREE.MeshStandardMaterial({color:0xe8ece8,metalness:.3,roughness:.4}), M=RX.mats();
    const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.62,24),body); c.position.y=-.05; g.add(c); const sh=new THREE.Mesh(new THREE.SphereGeometry(.1,20,10,0,6.283,0,1.57),top); sh.position.y=.26; g.add(sh);
    { const cv=A3.cv(512,64), x=cv.getContext('2d'); x.fillStyle='#f2f2ee'; x.fillRect(0,0,512,64); x.fillStyle='#1c3d2a'; x.font=A3.font(800,40); x.textBaseline='middle'; for(const px of [10,266]) x.fillText('O₂ · 200 bar',px,34);
      const band=new THREE.Mesh(new THREE.CylinderGeometry(.102,.102,.08,24,1,true),new THREE.MeshStandardMaterial({map:A3.tex(cv),roughness:.5})); band.position.y=.08; g.add(band); }
    const v=new THREE.Mesh(new THREE.CylinderGeometry(.022,.028,.09,12),M.steel); v.position.y=.39; g.add(v);
    const hw=new THREE.Mesh(new THREE.TorusGeometry(.035,.007,6,16),new THREE.MeshStandardMaterial({color:0x151515,roughness:.6})); hw.rotation.x=Math.PI/2; hw.position.y=.445; g.add(hw);
    const gg=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.015,16),M.steel); gg.rotation.z=Math.PI/2; gg.position.set(.04,.4,0); g.add(gg); return g; },

  /* ---------- 함교 : 풍선 우주 → 우리 은하 · 태양계 ---------- */
  async holo(){ SAVE.at('balloon'); const f=S.flags; S.phase='cut'; P.free=false; goal(''); ME.bar=true; ME.show();
    await this.seat(); P.look=true;
    await TALK.say([VGC('연구실 팽창 모형을 불러옵니다. 풍선 우주입니다.')]);
    await this.balloon(); await this.galaxy();
    await TALK.say([VGC('목적지 설정 완료. 우리 은하까지 약 4억 3천 7백만 광년. 은하 중심에서 약 3만 광년 — 태양계.'),I('…집 주소를 찾았다.'),
      {...VGC('…크리스. 18 Hz 가 함교 문 앞입니다.'),fx:()=>{ THUD(.6); GROWL(.12); FX.shake(.3,.04); }},I('저걸 태우고 웜홀에 들어갈 순 없어. 지구까지 데려가게 돼.'),VGC('동의합니다. 내보내야 합니다 — 배 밖으로.'),
      I('에어록. 연결 해치를 날려 버리면, 안에 있는 건 전부 우주로 빨려 나가.'),VGC('해치 걸쇠를 끊을 힘이 필요합니다. 식당 주방에 고압 산소통이 있습니다.'),
      VGC('밸브를 깨뜨리면 200 기압이 한꺼번에 터져 나옵니다. 걸쇠 옆에 묶어 두면 충분합니다. 깨뜨리는 건 제가 원격으로 하겠습니다.'),
      I('미끼는 MAYDAY. 저게 제일 잘 아는 소리.'),VGC('에어록 스피커로 울리겠습니다. 크리스는 우주복과 생명줄을 — 같이 빨려 나가지 않도록.'),I('…좋아. 주방부터.')]);
    P.look=false; await camTo({eye:1.66,pitch:0},.5); f.balloon=true; },

  // 풍선 : 스티커를 붙이고 → 단답 둘 → 처음 거리 → 바람 → 나중 거리 → 단답 하나 → VEGA 의 풀이
  async balloon(){ const s=SIM.open('lab'), C=s.cam, sc=s.sc, R0=10; s.hd('1호 연구실 모형 · 풍선 우주 — 끌어서 돌린다'); sc.background=new THREE.Color(0x0b1117);
    sc.add(new THREE.HemisphereLight(0xffffff,0x334455,.9)); const dl=new THREE.DirectionalLight(0xffffff,1.1); dl.position.set(3,5,4); sc.add(dl);
    const table=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,.08,48),new THREE.MeshStandardMaterial({color:0x0c1015,roughness:.5,metalness:.4})); table.position.y=-1.3; sc.add(table);
    /* 5.5 사용자 : 풍선을 홀로그램처럼 — 가장자리가 빛나는 반투명 구 · 위로 흐르는 주사선 · 투사기 고리 */
    const HC=new THREE.Color(0x52d6ff), holo=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:HC},a:{value:1}},
      vertexShader:'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vY=position.y; gl_Position=projectionMatrix*mv; }',
      fragmentShader:'uniform float t; uniform vec3 c; uniform float a; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f=pow(1.-abs(dot(vN,vV)),2.2); float sc=.7+.3*sin(vY*48.-t*5.); gl_FragColor=vec4(c*(.1+f*1.2)*sc*a,1.); }'});
    { const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.025,8,72),new THREE.MeshBasicMaterial({color:HC})); ring.rotation.x=Math.PI/2; ring.position.y=-1.24; sc.add(ring);
      const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.25,.6,48,1,true),new THREE.MeshBasicMaterial({color:HC,transparent:true,opacity:.08,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=-.95; sc.add(beam); }
    const B=new THREE.Group(); sc.add(B); const ball=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),holo); B.add(ball);
    { const P=[]; for(let i=1;i<9;i++){ const th=i/9*Math.PI, y=Math.cos(th), r=Math.sin(th); for(let k=0;k<48;k++){ const a=k/48*6.2832, b=(k+1)/48*6.2832; P.push(V3(Math.cos(a)*r,y,Math.sin(a)*r),V3(Math.cos(b)*r,y,Math.sin(b)*r)); } }
      for(let j=0;j<12;j++){ const a=j/12*6.2832; for(let k=0;k<24;k++){ const t0=k/24*Math.PI, t1=(k+1)/24*Math.PI; P.push(V3(Math.cos(a)*Math.sin(t0),Math.cos(t0),Math.sin(a)*Math.sin(t0)),V3(Math.cos(a)*Math.sin(t1),Math.cos(t1),Math.sin(a)*Math.sin(t1))); } }
      const grid=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(P.map(p=>p.multiplyScalar(1.003))),new THREE.LineBasicMaterial({color:HC,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false})); B.add(grid); }      // 위도 · 경도 격자
    const knot=new THREE.Mesh(new THREE.ConeGeometry(.08,.16,16),ball.material); knot.position.y=-1.04; knot.rotation.x=Math.PI; B.add(knot);
    let R=1; const size=()=>{ B.scale.setScalar(R); B.position.y=R-1.2; stk.forEach(o=>o.m.scale.setScalar(1/R)); };
    C.position.set(0,1.1,9.7); C.lookAt(0,.35,0); C.fov=42;      /* 5.7 점검 : 풍선이 아래쪽에 작게 · 대사 창에 가려졌다 */
    C.updateProjectionMatrix();
    s.aside.innerHTML='<p class="k">우주 팽창 모형</p><h3>풍선 우주</h3><p class="todo">① 풍선을 눌러 스티커 세 장을 붙인다. 첫 장은 <b>우리 은하</b>.</p><div class="tb"></div>';
    // 끌어 돌리기 · 누르기
    const stk=[], LB='우리,A,B'.split(','); let rot=0, want=3, down=null;      // 5.5 사용자 : 세 장만
    const lbls=[]; const lab=(t)=>{ const e=document.createElement('span'); e.className='lbl'; e.textContent=t; s.tags.appendChild(e); lbls.push(e); return e; };
    s.cv.addEventListener('pointerdown',e=>{ down={x:e.clientX,y:e.clientY,t:performance.now(),r:rot}; s.cv.setPointerCapture(e.pointerId); });
    s.cv.addEventListener('pointermove',e=>{ if(!down) return; rot=down.r+(e.clientX-down.x)*.008; });
    s.cv.addEventListener('pointerup',e=>{ const d=down; down=null; if(!d||TALK.on) return; if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.t>600) return; if(stk.length>=want) return;
      const h=s.ray(e).intersectObject(ball)[0]; if(!h) return; const n=ball.worldToLocal(h.point.clone()).normalize();
      if(stk.some(o=>o.n.angleTo(n)<.42)) return s.msg('조금 떨어뜨려 붙이자');
      if(stk.length===2&&Math.abs(stk[0].n.angleTo(n)-stk[0].n.angleTo(stk[1].n))<.35) return s.msg('우리 은하까지의 거리가 A 와 비슷하다 — 더 가깝게, 또는 더 멀리 붙이자');      /* 5.6 점검 : A · B 거리가 비슷하면 늘어난 거리 차가 0.1 cm 쯤이라 비교가 안 됐다 */
      const i=stk.length, c=A3.cv(128,128), g=c.getContext('2d'); g.fillStyle=i?'#ffd84a':'#4aa8ff'; g.beginPath(); g.arc(64,64,60,0,7); g.fill(); g.fillStyle=i?'#4a3500':'#fff'; g.textAlign='center'; g.font=A3.font(800,i?64:40); g.fillText(i?LB[i]:'우리',64,i?86:78);
      const m=new THREE.Mesh(new THREE.CircleGeometry(.11,28),new THREE.MeshBasicMaterial({map:A3.tex(c),polygonOffset:true,polygonOffsetFactor:-2})); m.position.copy(n).multiplyScalar(1.004); m.quaternion.setFromUnitVectors(V3(0,0,1),n); ball.add(m);
      stk.push({n,m,l:lab(i?LB[i]:'우리 은하')}); m.scale.setScalar(1/R); AUDIO.tone(700,.05,'square',.03); s.msg(''); });
    const arcs=[]; let marks=[];
    s.tick(dt=>{ if(!down) rot+=dt*.12; B.rotation.y=rot; B.updateMatrixWorld(true); holo.uniforms.t.value+=dt; holo.uniforms.a.value=Math.random()<.015?.55:1;      // 가끔 지직
      stk.forEach(o=>{ const w=o.m.getWorldPosition(V3(0,0,0)), [x,y,z]=s.px(w), front=w.clone().sub(B.position).dot(C.position.clone().sub(w))>0; o.l.style.cssText='left:'+x+'px;top:'+(y-26)+'px;opacity:'+(front?1:.25)+';color:'+(o===stk[0]?'#8fd0ff':'#ffe27a'); });
      marks.forEach(([e,a])=>{ const w=a.localToWorld(a.userData.mid.clone()), [x,y]=s.px(w), front=w.clone().sub(B.position).dot(C.position.clone().sub(w))>0; e.style.cssText='left:'+x+'px;top:'+(y+16)+'px;opacity:'+(front?1:.25); }); });
    await until(()=>stk.length>=want); await sleep(500);
    s.aside.querySelector('.todo').innerHTML='② 이 모형에서 무엇이 무엇을 나타낼까?';
    await SIM.ask(s,'풍선에 붙인 스티커는 실제 우주에서 무엇일까?',v=>v.includes('은하')&&!/아니|않|없/.test(v),'예 : ○○');
    await SIM.ask(s,'그러면 스티커가 붙은 풍선의 고무막(표면)은 무엇일까?',v=>/우주|공간/.test(v)&&!/우주선|아니|않/.test(v),'예 : ○○');
    // 처음 거리 : VEGA 가 줄자로 잰다 (우리 은하 → 나머지)
    const n0=stk[0].n, rest=stk.slice(1).map(o=>({o,a:n0.angleTo(o.n),k:.9+Math.random()*.2})).sort((p,q)=>p.a-q.a);
    if(rest[1]&&rest[1].a*rest[1].k<rest[0].a*rest[0].k) rest[1].k=rest[0].k;      /* 5.5 사용자 : 실제 고무막은 고르게 늘지 않는다 — 스티커마다 조금씩 다르게 (k) */
    const ext=(p,r)=>p.a*R0*(1+(r-1)*p.k), cm=(a,r,p)=>(p?ext(p,r):a*R0*r).toFixed(1), tb=s.aside.querySelector('.tb');
    const table2=(after)=>{ tb.innerHTML='<table><tr><th>스티커</th><th>처음</th><th>나중</th><th>늘어난 거리</th></tr>'+rest.map(p=>'<tr><td>'+p.o.l.textContent+'</td><td>'+cm(p.a,1)+' cm</td><td>'+(after?cm(p.a,2,p)+' cm':'—')+'</td><td>'+(after?'+'+(ext(p,2)-p.a*R0).toFixed(1)+' cm':'—')+'</td></tr>').join('')+'</table>'; };
    await TALK.say([VGC('잘 붙였습니다. 이제 제가 우리 은하 스티커에서 나머지까지의 거리를 재겠습니다. 풍선 반지름은 10 cm 입니다.')]);
    rest.forEach(p=>{ const P0=[]; for(let k=0;k<=40;k++) P0.push(n0.clone().lerp(p.o.n,k/40).normalize().multiplyScalar(1.012)); const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(P0),new THREE.LineBasicMaterial({color:0xffe27a})); ln.userData.mid=P0[20].clone(); ball.add(ln); arcs.push(ln); p.ln=ln; p.e=lab(''); marks.push([p.e,ln]); p.e.classList.add('cm'); p.e.textContent=cm(p.a,1)+' cm'; AUDIO.tone(900,.04,'square',.03); });
    table2(false); await sleep(900);
    s.aside.querySelector('.todo').innerHTML='③ 풍선에 바람을 넣어 두 배로 키운다.';
    await HOLDBAR({k:'풍선 — 바람 넣기',btn:byDevice('누르고 있기 (또는 스페이스)','누르고 있기'),rate:.35,decay:0,fn:(v,on,dt)=>{ R=1+v; size(); if(on&&Math.random()<dt*6) AUDIO.noise(.18,.05,0,500); rest.forEach(p=>p.e.textContent=cm(p.a,R,p)+' cm'); }});
    R=2; size(); AUDIO.tone(520,.1,'sine',.05);
    await TALK.say([VGC('반지름 20 cm. 다시 재겠습니다.')]); table2(true); await sleep(600);
    await TALK.say([VGC('늘어난 거리를 보십시오. 고무막이 고르지 않아 딱 맞아떨어지지는 않습니다.')]);
    s.aside.querySelector('.todo').innerHTML='④ 표를 보고 답한다.';
    await SIM.ask(s,'처음에 우리 은하에서 멀리 있던 은하일수록, 멀어진 거리는 어떻게 되었을까?',v=>/더|많|크|커|빠르|빨리|증가/.test(v)&&/멀|많|크|커|길|늘|빠르|빨리|증가/.test(v)&&!/적게|적다|적어|작게|작다|작아|짧|똑같|같다|같아|같이|같게|덜|줄|느리|천천|않|아니/.test(v)      /* 5.6 점검 : '같은 비율로 더 많이' · '상대적으로 더' · '더 증가' 를 틀리게 보던 것 */,'짧게 쓴다');
    await TALK.say([VGC('그렇습니다. 멀리 있던 은하일수록 더 많이 멀어집니다. 어느 스티커에서 보아도 마찬가지입니다.'),
      VGC('이제 실제 우주에 적용합니다. 우리 은하의 빛은 4억 3천만 광년을 달려 여기 왔습니다.'),VGC('적색 편이로 보면, 그 빛이 달려오는 동안 우주는 약 3 퍼센트 커졌습니다.'),
      VGC('3 퍼센트를 그대로 곱하지는 않습니다. 빛이 막 출발했을 때 지나온 길은 그 뒤로 거의 3 퍼센트 다 늘어났지만, 도착 직전에 지나온 길은 거의 늘지 않았습니다 — 평균하면 그 절반쯤.'),VGC('빛이 지나온 길도 오는 동안 조금씩 늘어났으니 — 지금 우리 은하까지의 거리는 약 4억 3천 7백만 광년.'),I('…그 새 7백만 광년이 더 멀어졌다.'),VGC('예. 출구 거리를 그만큼 고칩니다. 이제 방향입니다 — 우리 은하 안에서 어디로 나갈지.')]);
    await s.close(); },

  // 우리 은하 : 태양계 자리를 누른다 (중심에서 반지름의 0.45~0.75 · 원반 위)
  async galaxy(){ const s=SIM.open('gal'), C=s.cam, Rg=50; s.hd('우리 은하 — 끌어서 돌린다 · 태양계 자리를 누른다'); s.sc.background=new THREE.Color(0x020308);
    const G=new THREE.Group(); s.sc.add(G);
    G.add(SIM.pts(2600,()=>V3(GAUSS()*7.5,GAUSS()*2.6,GAUSS()*3.6),.9,[0xffe1a8,0xffcf8a,0xfff0d0]));      // 가운데 막대 · 팽대부
    const arm=()=>{ const a=(Math.random()*4|0)*Math.PI/2, r=4+Math.pow(Math.random(),.75)*46, th=a+Math.log(r/4)*4.1+GAUSS()*.28, sp=GAUSS()*1.4; return V3(Math.cos(th)*r+sp,GAUSS()*.7*(1-r/70),Math.sin(th)*r+sp); };
    G.add(SIM.pts(14000,arm,.75,[0xbcd4ff,0xffffff,0xaecbff,0xdfe8ff]),SIM.pts(9000,()=>{ const r=3+Math.pow(Math.random(),.6)*48, t=Math.random()*6.283; return V3(Math.cos(t)*r,GAUSS()*.9,Math.sin(t)*r); },.55,[0xffe6c4,0xd9c6a8]),SIM.pts(160,arm,1.7,[0xff7aa0,0xff9ab4]));
    G.add(SIM.puff(0xffd49a,.55,26,V3(0,0,0),77));
    /* 5.7 디벗 : 나선팔이 점(Points)으로만 그려져 디벗에서는 사라지고 둥근 중심핵(판)만 보였다 → 팔을 따라 원반에 눕힌 빛 구름 판을 깔아 둔다 (어느 기기에서나 그려진다) · 점은 그 위의 별 */
    { const tx=SIM.cloud(5), cols=[0x9fbfff,0xbcd0ff,0xd8e2ff], gp=new THREE.PlaneGeometry(1,1);
      for(let i=0;i<260;i++){ const a=(i%4)*Math.PI/2, r=5+Math.pow((i>>2)/65,.8)*42, th=a+Math.log(r/4)*4.1+GAUSS()*.12, m=new THREE.Mesh(gp,new THREE.MeshBasicMaterial({map:tx,color:cols[i%3],transparent:true,opacity:.12*(1-r/70),depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
        m.rotation.set(-Math.PI/2,0,Math.random()*6.283); m.scale.setScalar(9+r*.2); m.position.set(Math.cos(th)*r,0,Math.sin(th)*r); G.add(m); } }
    // 축척 : 원반 지름
    const ruler=new THREE.Group(); s.sc.add(ruler); { const m=new THREE.LineBasicMaterial({color:0x9fd8ff}), L=a=>new THREE.Line(new THREE.BufferGeometry().setFromPoints(a),m); ruler.add(L([V3(-Rg,0,Rg+7),V3(Rg,0,Rg+7)]),L([V3(-Rg,0,Rg+4),V3(-Rg,0,Rg+10)]),L([V3(Rg,0,Rg+4),V3(Rg,0,Rg+10)])); }
    const rl=document.createElement('span'); rl.className='lbl rule'; rl.textContent='← 지름 약 10만 광년 →'; s.tags.appendChild(rl);
    s.aside.innerHTML='<p class="k">목적지 · 웜홀 출구</p><h3>우리 은하 안의 태양계</h3><p class="todo">우리 은하를 위에서 비스듬히 본 모습이다. 끌어서 돌려 보고, <b>태양계가 있는 자리</b>를 누른다.</p><p class="todo">고른 다음 [이 자리로 정한다].</p>';
    const ok=document.createElement('button'); ok.textContent='이 자리로 정한다'; ok.disabled=true; s.ctl.appendChild(ok);
    let az=.5, el=.95, dn=null, pt=null; const mk=new THREE.Group(); { const ring=new THREE.Mesh(new THREE.RingGeometry(1.4,2,32),new THREE.MeshBasicMaterial({color:0xffe27a,side:THREE.DoubleSide,transparent:true,depthTest:false})); ring.rotation.x=-Math.PI/2; mk.add(ring);
      const pin=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,6,8),new THREE.MeshBasicMaterial({color:0xffe27a,depthTest:false})); pin.position.y=3; mk.add(pin); mk.renderOrder=9; ring.renderOrder=9; pin.renderOrder=9; } mk.visible=false; G.add(mk);
    s.cv.addEventListener('pointerdown',e=>{ dn={x:e.clientX,y:e.clientY,t:performance.now(),az,el}; s.cv.setPointerCapture(e.pointerId); });
    s.cv.addEventListener('pointermove',e=>{ if(!dn) return; az=dn.az-(e.clientX-dn.x)*.006; el=clamp(dn.el+(e.clientY-dn.y)*.005,.3,1.45); });
    s.cv.addEventListener('pointerup',e=>{ const d=dn; dn=null; if(!d||TALK.on) return; if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.t>600) return;
      const rc=s.ray(e), h=new THREE.Vector3(); if(!rc.ray.intersectPlane(new THREE.Plane(V3(0,1,0),0),h)) return; const l=G.worldToLocal(h.clone()); if(Math.hypot(l.x,l.z)>Rg*1.08) return;
      pt=l; mk.position.set(l.x,0,l.z); mk.visible=true; ok.disabled=false; AUDIO.tone(800,.05,'square',.03); });
    s.tick(dt=>{ G.rotation.y+=dt*.015; const D=138; C.position.set(Math.sin(az)*Math.cos(el)*D,Math.sin(el)*D,Math.cos(az)*Math.cos(el)*D); C.lookAt(0,0,0); ruler.rotation.y=az+Math.PI;      /* 5.7 점검 : 자가 고정돼 있어 비스듬한 흰 선으로 화면 밖까지 뻗고 [이 자리로 정한다] 와 겹쳤다 → 늘 은하 너머(화면 위쪽)에 가로로 */
      const [x,y]=s.px(V3(-Math.sin(az)*(Rg+7),0,-Math.cos(az)*(Rg+7))); rl.style.cssText='left:'+x+'px;top:'+(y-18)+'px'; mk.children[0].material.opacity=.6+.4*Math.sin(performance.now()/180); });
    for(;;){ await new Promise(r=>ok.onclick=r); const k=Math.hypot(pt.x,pt.z)/Rg; if(k>=.45&&k<=.75) break; AUDIO.tone(180,.18,'square',.05); s.msg('다시 풀어 보자',true); await sleep(1200); s.msg(''); }
    ok.disabled=true; AUDIO.tone(660,.08,'sine',.05); AUDIO.tone(990,.12,'sine',.05,.08); const tl=document.createElement('span'); tl.className='lbl'; tl.textContent='태양계'; s.tags.appendChild(tl);
    s.tick(()=>{ const [x,y]=s.px(G.localToWorld(mk.position.clone())); tl.style.cssText='left:'+x+'px;top:'+(y-34)+'px'; });
    await TALK.say([VGC('중심에서 약 3만 광년, 원반 위 나선팔 사이. 태양계입니다.')]); await sleep(400); await s.close(); },

  /* ---------- ⑤ 주방 산소통 ---------- */
  async galley(){ SAVE.at('galley'); const f=S.flags; await this.hunt(22); GAME.save(P.x,P.z,P.yaw,async()=>{ if(STALK.on) STALK.reset(20); });
    if(!SHIP.doors.bridge.isOpen) await SHIP.doors.bridge.open();
    const cs=A3.caseAt('tank','식당 주방',13.3,1.35,'고압 산소통',this.tankMesh(),{bare:true,my:.36,r:.16}); goal('식당 주방 — 고압 산소통을 찾아 가져온다 (함교 옆 식당)');      // 식탁 곁 바닥에 세워 둔 것
    for(;;){ await STORY.wait(cs.pick,'집는다 · 고압 산소통',{range:2.3}); if(this.busy()){ toast('지금은 안 된다 — 저것부터',2200); await sleep(1200); continue; } break; }
    await A3.take(cs,{quick:'고압 산소통'}); f.tank=true; },      /* 5.7 사용자 : 산소통도 손 동작 없이 */

  /* ---------- ⑤ 에어록 : 산소통 · 우주복 · 생명줄 · 미끼 · 폭파 ---------- */
  /* 5.6 사용자 : 산소통이 우주복과 겹쳤다 → 우주복함(동쪽 벽 · hide.js)과 떨어진 해치 옆 벽 거치대에 단다 · 거치대는 처음부터 비어 있다 (어디에 달지 보인다) */
  TANKS:[[51.46,6.03],[51.46,6.3]],
  rack(){ if(this._rk&&this._rk.parent) return this._rk; const M=RX.mats(), g=new THREE.Group(); WORLD.add(g); RX.box(.03,.62,.6,M.steel,51.655,.95,6.165,g);
    const strap=new THREE.MeshStandardMaterial({color:0x1a1c1f,roughness:.7});
    for(const [x,z] of this.TANKS) for(const y of [.72,1.18]){ const s=new THREE.Mesh(new THREE.TorusGeometry(.108,.012,6,20,Math.PI),strap); s.rotation.set(Math.PI/2,0,-Math.PI/2); s.position.set(x,y,z); g.add(s); RX.box(.1,.03,.02,M.steel,x+.1,y,z,g); }
    { const cv=A3.cv(256,64), x=cv.getContext('2d'); x.fillStyle='#e0a81c'; x.fillRect(0,0,256,64); x.fillStyle='#111'; x.font=A3.font(800,30); x.textBaseline='middle'; x.fillText('O₂ 거치대 · EVA',12,34);
      const lb=new THREE.Mesh(new THREE.PlaneGeometry(.36,.09),new THREE.MeshStandardMaterial({map:A3.tex(cv),roughness:.6})); lb.rotation.y=-Math.PI/2; lb.position.set(51.635,1.38,6.165); g.add(lb); }
    return this._rk=g; },
  ring(){ if(this._ring&&this._ring.parent) return this._ring; const h=RX.ray(50.4,1.1,8.0,-1,0), x=h?h.x+.04:49.2, g=new THREE.Group(); g.position.set(x,1.05,8.05); WORLD.add(g);
    const M=RX.mats(); RX.box(.04,.16,.16,M.steel,0,0,0,g); const t=new THREE.Mesh(new THREE.TorusGeometry(.07,.014,8,20),new THREE.MeshStandardMaterial({color:0xffb23a,metalness:.6,roughness:.4})); t.position.x=.08; t.rotation.y=Math.PI/2; g.add(t);
    // 카라비너 : 걸고 나면 보인다
    const cb=new THREE.Mesh(new THREE.TorusGeometry(.04,.008,6,16),new THREE.MeshStandardMaterial({color:0xd8dde2,metalness:.8,roughness:.3})); cb.scale.set(1,1.6,1); cb.position.set(.12,-.06,0); cb.visible=false; g.add(cb); g.clip=cb;
    const pick=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.5),PICK); pick.position.set(x+.2,1.05,8.05); WORLD.add(pick); g.pick=pick; return this._ring=g; },
  // 생명줄 : 고리 → 내 손(카메라 앞 아래) — 굵은 주황 끈 (5.6 사용자 : 고리에 걸린 게 보이지 않았다 — 가는 선 한 줄은 일인칭에서 안 보인다)
  rope(){ const m=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1,8,1,true),new THREE.MeshStandardMaterial({color:0xff9a1f,roughness:.75,emissive:0x331800})); m.frustumCulled=false; WORLD.add(m);
    const Y=V3(0,1,0); m.set=(p,q)=>{ const d=q.clone().sub(p), L=Math.max(.01,d.length()); m.position.copy(p).addScaledVector(d,.5); m.scale.set(1,L,1); m.quaternion.setFromUnitVectors(Y,d.divideScalar(L)); }; return m; },
  // 해치 바로 위 천장 환풍구 — 미끼에 끌려 저것이 여기로 내려온다 (5.6 사용자 : 해치 앞으로 걸어오던 것이 어둠 속에서 잘 보이지 않았다)
  hvent(){ let v=this._hv; if(!v||!v.mesh.parent){ const x=50.4,z=6.6; let y=2.25; for(let h=1.9;h<4;h+=.05) if(SOLID.hit(x,z,h,h+.05,.25)){ y=h; break; }
      v=this._hv={x,z,y,open:false}; v.mesh=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),BEAST.grate); v.mesh.rotation.x=Math.PI/2; v.mesh.position.set(x,y-.03,z); WORLD.add(v.mesh); }
    v.open=false; v.mesh.material=BEAST.grate; return v; },
  async blowout(){ SAVE.at('blowout'); const f=S.flags, H=A3.HATCH; await this.hunt(20); GAME.save(46,10.5,-Math.PI/2,async()=>{ if(STALK.on) STALK.reset(20); });
    if(!SHIP.doors.airlock.isOpen) await SHIP.doors.airlock.open();
    A3.hatch(); this.rack(); this.hvent(); const tks=this.TANKS.map(([x,z])=>{ const t=this.tankMesh(); t.position.set(x,.95,z); t.visible=!!f.charged; WORLD.add(t); return t; });
    const wait=async(m,label,g,o)=>{ for(;;){ S.phase='play'; P.free=true; await STORY.at(m,label,g,o); if(this.busy()){ toast('지금은 안 된다 — 저것부터',2200); await sleep(1200); continue; } break; } S.phase='cut'; P.free=false; goal(''); };
    if(!f.charged){ const hp=new THREE.Mesh(new THREE.BoxGeometry(.7,1.2,.9),PICK); hp.position.set(51.3,1,6.17); WORLD.add(hp);
      await wait(hp,'단다 · 산소통 (해치 옆 거치대)','에어록으로 — 연결 해치 옆 빈 거치대에 산소통을 단다 (복도 동쪽 끝)',{range:2.4,up:.3});
      STALK.stop(); await A3.hidden(); TRACK.fake={t:'멀다',lv:0}; await camTo({x:50.5,z:6.95,yaw:yawTo(51.46,6.17),pitch:-.22,eye:1.55},.8);
      for(const t of tks){ await sleep(350); t.visible=true; AUDIO.tone(160,.1,'square',.05); AUDIO.noise(.15,.15,0,800); THUD(.15); }      /* 5.7 사용자 : 손 동작 없이 단다 (손이 셋 되던 곳) */
      f.charged=true;
      await TALK.say([VGC('산소통 둘, 해치 옆에 고정. 밸브는 제가 원격으로 깨뜨립니다 — 크리스가 신호를 주십시오.'),{...VGC('R-1 을 떼어 냅니다. 자동 조종으로 물러나 웜홀 앞에서 기다리게 합니다.'),fx:()=>{ THUD(.6); FX.shake(.4,.03); AUDIO.noise(1.2,.1,0,500); }},
        VGC('분리 완료. 연결 해치 너머는 이제 진공입니다.'),I('해치가 날아가면, 여기 있는 건 전부 빨려 나간다.'),VGC('그래서 우주복과 생명줄입니다. 우주복함 — 그리고 안쪽 문 옆 벽의 고리.')]);
      await camTo({eye:1.66,pitch:0},.4); }
    // 5.6 사용자 : 에어록에서는 아무리 있어도 저것이 오지 않았다 (산소통을 단 뒤 추격을 껐다) → 고리에 걸 때까지 다시 찾아온다
    await this.hunt(22);
    // 우주복 : 우주복함에서 한 벌을 꺼내 입는다 → 그 칸이 빈다 · 헬멧 · 장갑
    const su=HIDE.spots.find(s=>s.kind==='suits'), sp=new THREE.Mesh(new THREE.BoxGeometry(.9,1.6,.9),PICK); sp.position.set(su?su.x:51.37,1,su?su.z:7.4); WORLD.add(sp);
    if(!HELMET.is){ if(su) su.off=true; await wait(sp,'입는다 · 우주복 (EVA-1)','우주복을 입는다 — 에어록 우주복함',{range:2.2,up:.3}); if(su) su.off=false;      /* 5.5 사용자 : 숨기와 겹쳐 입을 수 없었다 — 입기 전까지 숨기를 끈다 */
      const s0=su&&su.suits&&su.suits[0], c=s0?s0.getWorldPosition(V3(0,0,0)):V3(51.37,1.9,7.0); await camTo({x:c.x-1.05,z:c.z,yaw:yawTo(c.x,c.z),pitch:-.12,eye:1.6},.6);
      const hs=[HANDS.make('R','grip'),HANDS.make('L','grip')]; await Promise.all(hs.map((h,i)=>HANDS.enter(h,WORLD,c.clone().add(V3(-.12,-.35,i?.18:-.18)),V3(0,1,0),.5))); SFX.play('cloth');
      await fade(true,500); hs.forEach(h=>HANDS.remove(h)); if(s0) s0.visible=false; SFX.play('cloth'); await sleep(700); SFX.play('cloth'); HELMET.on(true); AUDIO.noise(.9,.12,0,2600); AUDIO.tone(1500,.05,'square',.04,.9); await sleep(700); await fade(false,600);
      await TALK.say([{...VGC('우주복 밀폐 확인. 내부 압력 29.6 킬로파스칼, 순수 산소.'),auto:2600}]); await camTo({eye:1.66,pitch:0},.3); }
    if(su&&su.suits&&su.suits[0]) su.suits[0].visible=false; if(HELMET.is) HELMET.suit(true);      // 입은 채 시작(점검 · 이어 하기)해도 한 벌은 비고 · 장갑
    // 생명줄 : 왼손이 카라비너를 고리에 건다 — 딸깍 · 끈이 보인다
    const rg=this.ring(); await wait(rg.pick,'건다 · 생명줄 고리','안쪽 문 옆 벽 고리에 생명줄을 건다 — 저것이 오면 먼저 숨는다',{range:2,up:.2});
    { const R=rg.position, at=R.clone().add(V3(.14,-.04,0)); await camTo({x:R.x+.75,z:R.z+.15,yaw:yawTo(R.x,R.z),pitch:-.5,eye:1.55},.6);
      const h=HANDS.left('pinch'); await HANDS.enter(h,WORLD,at.clone().add(V3(.25,-.12,.05)),V3(0,0,1),.4); await HANDS.to(h,at,V3(0,0,1),.25);
      rg.clip.visible=true; AUDIO.tone(1400,.04,'square',.05); AUDIO.tone(900,.06,'square',.05,.06); THUD(.2); HANDS.pose(h,'open',.1); await sleep(250); await HANDS.exit(h,.35); }
    const line=this.rope(), tip=V3(0,0,0), tether=()=>{ camera.localToWorld(tip.set(0,-.62,-.18)); line.set(rg.position.clone().add(V3(.12,-.1,0)),tip); }; TICK.push(tether);
    const RP={x:rg.position.x+.55,z:8.05}; this.ringSave=()=>GAME.save(RP.x,RP.z,yawTo(H.x,H.z)); this.ringSave();
    for(;;){ const ok=await this.lure(RP); if(ok) break; await GAME.died(); }
    untick(tether); WORLD.remove(line);
    await this.blast(rg); },
  // 미끼 : MAYDAY → 덕트가 울리며 다가온다 → 해치 바로 위 환풍구에서 거꾸로 내려온다 (그때 폭파) → 늦으면 떨어져 덤빈다
  async lure(RP){ const H=A3.HATCH, b=await A3.hidden(), id=(this.lid=(this.lid||0)+1), live=()=>id===this.lid, V=this.hvent();
    warp(RP.x,RP.z,yawTo(H.x,H.z)); P.eye=1.66; P.pitch=.34; S.phase='play'; P.free=false; P.look=true; ME.setCrouch(false);
    await TALK.say([{...VGC('MAYDAY 송신 — 에어록 스피커.'),fx:()=>A3.morse(true)},VGC('저것은 덕트로 옵니다. 해치 바로 위 환풍구 — 몸이 덕트 밖으로 나오는 순간 신호를 주십시오.')]);
    goal('해치 위 환풍구에서 저것이 내려오는 순간 — [폭파]'); TRACK.start(b); TRACK.fake={t:'가까이 오고 있다',lv:1};
    const btn=FXEL('sepbtn'); btn.textContent='폭파'; btn.classList.add('on'); let pressed=0; const go=()=>{ pressed++; }, kb=e=>{ if(e.code==='Space'||e.code==='Enter'||e.code==='KeyE'){ e.preventDefault(); e.stopPropagation(); go(); } };
    btn.onclick=go; addEventListener('keydown',kb,true); const clean=()=>{ btn.onclick=null; removeEventListener('keydown',kb,true); btn.classList.remove('on'); };
    let phase='duct'; this.ph=()=>phase;
    (async()=>{ for(let i=0;i<5;i++){ await sleep(i?1000+Math.random()*500:1800); if(!live()) return; SFX.play('vent_rumble',{vol:Math.min(1,.35+i*.15),rate:.8+i*.06}); THUD(.08+i*.06); FX.shake(.2,.005+i*.004);
        if(i>=3) BLOOD.spray(V3(V.x+(Math.random()-.5)*.6,V.y-.05,V.z+(Math.random()-.5)*.6),5,.35,0x8a8a8a); if(i===3) TRACK.fake={t:'바로 위',lv:2}; }
      await sleep(700); if(!live()) return; MORSE.play('MAYDAY',{vol:.08});
      const w=b.wrap.position, top=V.y+3.4, hang=V.y+1.95, yaw=Math.atan2(P.x-V.x,P.z-V.z); BEAST.reset(b); b.mode='idle'; b.duct=false; BEAST.openVent(V); THUD(.8); FX.shake(.5,.05);
      b.wrap.rotation.set(0,yaw,Math.PI); w.set(V.x,top,V.z); b.wrap.visible=true; b.low=true; BEAST.play(b,'crawl',{fade:0}); if(b.A.crawl) b.A.crawl.timeScale=.35; SFX.play('beast_growl',{at:V3(V.x,V.y,V.z),vol:1});      // 발은 덕트 · 머리는 아래
      await over(.5,e=>{ if(live()) w.y=lerp(top,top-.6,e); }); if(!live()) return; phase='drop';
      await over(1.8,e=>{ if(live()) w.y=lerp(top-.6,hang,e); }); if(!live()) return;
      BEAST.play(b,'roar',{once:true,fade:.1}); SFX.play('beast_roar',{at:w}); STING(.6); FX.shake(.5,.04); await over(1.4,e=>{ if(live()) w.y=hang-Math.sin(e*Math.PI)*.15; }); if(!live()) return;
      phase='land'; b.wrap.rotation.set(0,yaw,0); w.set(V.x,floorAt(V.x,V.z),V.z); THUD(1); FX.shake(.8,.06); BEAST.play(b,'roar',{once:true,fade:.05}); SFX.play('beast_roar',{at:w}); await sleep(650); if(live()) phase='lunge'; })();
    let seen=0, early=0; await until(()=>{ if(pressed>seen){ seen=pressed; if(phase==='drop') return true; if(phase==='duct') toast(++early>1?'VEGA — 아직 덕트 안입니다. 몸이 나와야 빨려 나갑니다':'VEGA — 아직입니다',1600); } return phase==='lunge'||!live(); });
    clean(); if(phase==='lunge'||!live()){ this.lid++; A3.morse(false); FX.flash('#900000',900); SCREAM(.6); STING(.5); await sleep(400); return false; }
    this.lid++; this.b=b; return true; },
  // 폭파 → 감압 : 매달린 성체가 환풍구에서 뜯겨 해치 밖으로 → 나는 생명줄에 매달려 → 두 손 번갈아 당겨 안쪽 문으로 → VEGA 가 닫는다
  async blast(rg){ const H=A3.HATCH, b=this.b, f=S.flags; S.phase='cut'; P.free=false; goal(''); A3.morse(false); TRACK.fake={t:'—',lv:2};
    SFX.play('blast',{vol:1}); FX.flash('#ffffff',500); FX.shake(1.6,.12); THUD(1); AUDIO.noise(2.6,.5,0,380); await sleep(120);
    A3.ht.material.map=this.spaceTex(); A3.ht.material.needsUpdate=true; A3.ht.visible=true; f.blown=true;
    SFX.play('decompress',{vol:1}); const wind=setInterval(()=>AUDIO.noise(.7,.16,0,900),600);
    // 조각들이 해치 쪽으로
    const junk=[]; for(let i=0;i<14;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.05+Math.random()*.12,.02+Math.random()*.06,.05+Math.random()*.1),new THREE.MeshStandardMaterial({color:[0x8a929b,0x2c3238,0xe8ece8][i%3],metalness:.6,roughness:.5})); m.position.set(H.x+(Math.random()-.5)*2.4,.2+Math.random()*1.6,H.z+1+Math.random()*2.4); WORLD.add(m); junk.push([m,V3((Math.random()-.5)*2,(Math.random()-.5),-(3+Math.random()*5))]); }
    const fj=dt=>junk.forEach(([m,v])=>{ m.position.addScaledVector(v,dt); m.rotation.x+=dt*6; m.rotation.y+=dt*4; v.z-=dt*6; }); TICK.push(fj);
    // 성체 : 환풍구에서 뜯겨 → 뒤집히며 해치로 → 밖으로 (작아진다)
    const w=b.wrap.position, w0=w.clone(); BEAST.stop(b); BEAST.play(b,'roar',{once:true,fade:.05}); SFX.play('beast_roar3',{at:w,vol:1});
    await over(.45,e=>{ w.y=w0.y-1.3*e; w.z=w0.z-.25*e; b.wrap.rotation.z=Math.PI*(1-.45*e); }); const w1=w.clone(); lookAt(H.x,1.2,H.z,.35);
    await over(1.3,(e,k)=>{ w.lerpVectors(w1,V3(H.x,1,H.z-6),k*k); b.wrap.rotation.x+=.12; b.wrap.rotation.z+=.07; b.wrap.scale.setScalar(1-.6*k*k); }); b.wrap.visible=false; b.duct=true; b.wrap.scale.setScalar(1); b.wrap.rotation.set(0,0,0); STALK.stop();
    TRACK.fake={t:'멀어진다',lv:1};
    // 나도 끌려간다 : 해치 쪽으로 · 생명줄이 팽팽
    await camTo({x:50.15,z:6.75,yaw:yawTo(H.x,H.z),pitch:-.05,eye:1.2},.5); FX.shake(3,.05);
    await TALK.say([{...VGC('감압! 저것이 — 밖으로!'),auto:1300},{...I('…날아간다! 나도 끌려—'),auto:1400}]);
    await this.pull(rg);
    clearInterval(wind); untick(fj); junk.forEach(([m])=>WORLD.remove(m));
    await SHIP.doors.airlock.close(); AUDIO.tone(70,.5,'square',.09); THUD(.7); FX.shake(.4,.03); TRACK.fake={t:'—',lv:0};
    await TALK.say([VGC('안쪽 문 밀폐! …크리스.'),I('…살았다.'),{...VGC('18 Hz — 없습니다. 저것은 배 밖입니다.'),fx:()=>{ for(let i=0;i<3;i++) AUDIO.tone(1200,.05,'sine',.04,i*.35); }},I('…잘 가라. 이 우주 한가운데서.')]);
    TRACK.stop(); STALK.stop(); HELMET.on(false); SFX.play('airlock',{vol:.5});
    await TALK.say([VGC('끊긴 배전선을 우회했습니다. 불을 켭니다.')]); f.dark=false; f.power=true; LIGHTS.apply(); MUSIC.play('derelict',{fade:3});
    await TALK.say([VGC('웜홀 진입 준비 완료. 함장석으로 오십시오, 크리스.')]);
    const cs=SHIP.rooms.bridge.spots.captain||{x:0,z:-1}, seat=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.4,12),PICK); seat.position.set(cs.x,.7,cs.z); WORLD.add(seat);
    if(!SHIP.doors.bridge.isOpen) await SHIP.doors.bridge.open(); await camTo({eye:1.66,pitch:0},.4); S.phase='play'; P.free=true;
    await STORY.at(seat,'함장석 — 웜홀로','함교로 — 함장석에서 웜홀로 들어간다',{range:2.6});
    S.phase='cut'; P.free=false; goal(''); await camTo({x:cs.x,z:cs.z+.1,yaw:0,pitch:.02,eye:1.22},1); P.look=true;
    await TALK.say([VGC('웜홀 경계. 출구 좌표 — 우리 은하, 태양계. 자동 조종으로 진입합니다.'),{...I('…집에 가자, 1호.'),fx:()=>{ AUDIO.hum(1.6,34); FX.shake(1.5,.03); }}]); },
  /* 5.6 사용자 : 날아간 뒤 돌아오는 부분을 더 재밌게
     생명줄을 두 손 번갈아 당긴다 (왼손 · 오른손 — 같은 손을 두 번 쓰면 미끄러진다) · 바람이 계속 해치 쪽으로 끈다
     안에서 빨려 나오는 잔해(소화기 · 철판 · 공구함)는 숙여 피한다 — 맞으면 도로 밀려난다 (죽지는 않는다)
     문 앞 3 m 남으면 VEGA 가 안쪽 문 닫기를 센다 — 그 안에 들어가야 한다 (못 들어가면 다시 열고 한 번 더) */
  async pull(rg){ const A=V3(50.15,0,6.75), B=V3(50.3,0,9.35), RG=rg.position.clone().add(V3(.12,-.1,0));
    const gv=GUN.held&&GUN.held.visible; if(GUN.held) GUN.held.visible=false;
    await camTo({yaw:yawTo(B.x,B.z),pitch:-.08,eye:1.3},.5); P.look=true;
    const rope=this.rope(), hs={L:HANDS.make('L','grip'),R:HANDS.make('R','grip')}, an={L:1,R:1}, X=V3(0,1,0);
    for(const k in hs){ camera.add(hs[k].g); hs[k].g.traverse(o=>{ if(o.isMesh) o.renderOrder=30; }); }
    const place=k=>{ const h=hs[k], s=k==='L'?-1:1, t=an[k], z=-.66+.2*Math.min(1,t), y=-.25-.05*Math.sin(Math.min(1,t)*Math.PI); h.g.position.set(s*.12,y,z); h.g.scale.setScalar(.85); h.g.quaternion.copy(HANDS.quat(X,V3(s*.35,-.55,1))); };
    const ui=document.createElement('div'); ui.id='pullui'; ui.innerHTML='<p class="m"></p><div class="t"><i></i></div><button class="L" aria-label="왼손으로 당긴다">왼손<small>A · ←</small></button><button class="D" aria-label="숙인다">숙인다<small>S · ↓</small></button><button class="R" aria-label="오른손으로 당긴다">오른손<small>D · →</small></button>';
    document.body.appendChild(ui); document.body.classList.add('pulling'); requestAnimationFrame(()=>ui.classList.add('on')); const msg=ui.querySelector('.m'), bar=ui.querySelector('i'), bD=ui.querySelector('.D');
    let v=0, won=false, last=null, cool=0, duck=0, J=null, ji=0, door=-1, tries=0, say=(t,c)=>{ msg.textContent=t; msg.className='m'+(c?' '+c:''); };
    const JUNK=[[.2,'ext'],[.45,'panel'],[.68,'box']];
    const grab=k=>{ if(TALK.on||cool>0) return; cool=.13; if(k===last){ v=Math.max(0,v-.035); say('미끄러졌다 — 번갈아 · 왼손, 오른손','bad'); AUDIO.tone(220,.08,'sawtooth',.04); return; } last=k; an[k]=0; v=Math.min(1,v+.062); if(v>=1) won=true; AUDIO.noise(.1,.1,0,1600); if(msg.classList.contains('bad')) say(''); };
    const dk=()=>{ if(!TALK.on) duck=.8; bD.classList.add('on'); };
    const kd=e=>{ if(e.repeat) return; const c=e.code; if(c==='KeyA'||c==='ArrowLeft') grab('L'); else if(c==='KeyD'||c==='ArrowRight') grab('R'); else if(c==='KeyS'||c==='ArrowDown'||c==='KeyC') dk(); else return; e.preventDefault(); e.stopPropagation(); };
    const pd=(el,fn)=>el.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); fn(); });
    pd(ui.querySelector('.L'),()=>grab('L')); pd(ui.querySelector('.R'),()=>grab('R')); pd(bD,dk); addEventListener('keydown',kd,true);
    // 잔해 : 문 너머 복도에서 → 내 머리 높이로 → 해치 밖으로
    const mk=t=>{ const g=new THREE.Group(), M=RX.mats(); if(t==='ext'){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.5,16),new THREE.MeshStandardMaterial({color:0xb3121b,roughness:.4,metalness:.2})); g.add(c); const n=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.1,8),M.steel); n.position.y=.3; g.add(n); }
        else if(t==='panel'){ g.add(new THREE.Mesh(new THREE.BoxGeometry(.6,.025,.45),M.steel)); } else { const c=new THREE.Mesh(new THREE.BoxGeometry(.42,.2,.2),new THREE.MeshStandardMaterial({color:0xe0701c,roughness:.5})); g.add(c); }
        g.traverse(o=>{ if(o.isMesh) o.frustumCulled=false; }); g.position.set(50.35,1.35,12.2); WORLD.add(g); return {g,t:0,warn:.75,hit:false}; };
    try{
      await until(dt=>{ if(TALK.on) return false; cool-=dt; duck-=dt; if(duck<=0) bD.classList.remove('on');
        for(const k in an) if(an[k]<1) an[k]=Math.min(1,an[k]+dt/.22); place('L'); place('R');
        if(!won) v=Math.max(0,v-dt*(.05+.03*(1-v))); const p=A.clone().lerp(B,v); P.x=p.x; P.z=p.z; P.eye+=((duck>0?.9:1.3)-P.eye)*Math.min(1,dt*14); FX.shake(.06,.012+.015*(1-v));
        const hm=V3(0,-.26,-.6); camera.localToWorld(hm); rope.set(RG,hm); bar.style.width=v*100+'%';
        // 잔해
        if(!J&&ji<JUNK.length&&v>=JUNK[ji][0]){ J=mk(JUNK[ji][1]); ji++; say('앞에서 뭔가 날아온다 — 숙여!','warn'); AUDIO.tone(880,.08,'square',.05); AUDIO.tone(880,.08,'square',.05,.16); }
        if(J){ J.t+=dt; const g=J.g; if(J.t<J.warn){ g.position.z=12.2; AUDIO.noise(.05,.03,0,1200); } else { g.position.z-=dt*6.5; g.position.x+=(P.x-g.position.x)*Math.min(1,dt*3); g.rotation.x+=dt*7; g.rotation.y+=dt*5; }
          if(!J.hit&&g.position.z<=P.z+.15){ J.hit=true; if(duck>0){ AUDIO.noise(.35,.12,0,2400); say('피했다','good'); } else { THUD(.9); FX.flash('#ff2a2a',260); FX.shake(1.2,.06); AUDIO.tone(140,.25,'square',.07); v=Math.max(0,v-.17); HELMET.crack(); say('맞았다 — 밀려난다','bad'); } }
          if(g.position.z<4){ WORLD.remove(g); J=null; } }
        // 안쪽 문 닫기
        if(door<0&&v>=.72){ door=4.5; AUDIO.tone(1200,.06,'square',.05); }
        if(door>=0){ door-=dt; if(!J) say('VEGA — 안쪽 문 닫습니다 · '+Math.max(0,door).toFixed(1)+' 초','warn');
          if(door<=0&&v<1){ tries++; door=-1; v=Math.min(v,.6); say('VEGA — 다시 엽니다! 한 번 더','bad'); AUDIO.tone(300,.2,'square',.05); } }
        return won; });
    } finally { removeEventListener('keydown',kd,true); document.body.classList.remove('pulling'); ui.classList.remove('on'); setTimeout(()=>ui.remove(),400); for(const k in hs) HANDS.remove(hs[k]); WORLD.remove(rope); if(J) WORLD.remove(J.g);
      if(GUN.held) GUN.held.visible=gv!==false; P.eye=1.66; }
    rg.clip.visible=true; },
  spaceTex(){ const c=A3.cv(256,320), g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,256,320); for(let i=0;i<260;i++){ const a=Math.random(); g.fillStyle='rgba(255,255,255,'+(.3+a*.7)+')'; g.fillRect(Math.random()*256,Math.random()*320,a>.9?2:1,a>.9?2:1); }
    const r=g.createRadialGradient(60,250,0,60,250,140); r.addColorStop(0,'rgba(120,150,255,.25)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,256,320); return A3.tex(c); } };
