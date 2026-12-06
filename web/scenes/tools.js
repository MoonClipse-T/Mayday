/* ============================================================
   이야기 도구 (4판) — part1.js · part2.js 가 쓴다
   STORY : 소품(story.glb · horror.glb) · 어둠(손전등) · 목표 표지 · 기다리기 · 문제 화면(pick · sort · sim · qte — 나중에 문제를 끼울 때)
   공포 : FX(암전 · 번쩍 · 흔들림 · 깜빡임) · 소리(STING · SCREAM · GROWL · THUD) · 피(drip · splat · spray)
   나 : 권총(1인칭 · gun.glb) · 체력 3 · 웅크리기
   ============================================================ */
'use strict';
const STORY={
  it(k){ const r=SHIP.rooms&&SHIP.rooms.story, h=SHIP.rooms&&SHIP.rooms.horror; return (r&&r.items[k])||(h&&h.items[k]); },      // story.glb · horror.glb
  show(k,on){ const o=this.it(k); if(o) o.visible=on; },
  // 소품 준비 : 피 데칼은 바닥 · 벽 위에 떠 보이게 · 어둠 속에서도 손전등에 읽히게 살짝 빛나게
  prep(R){ R.root.traverse(o=>{ if(!o.isMesh) return; const m=o.material;
      if(/blood/.test(m.name)){ m.emissive=new THREE.Color(.5,.03,.02); m.emissiveMap=m.map; m.emissiveIntensity=2.2; m.depthWrite=false; m.polygonOffset=true; m.polygonOffsetFactor=-4; m.polygonOffsetUnits=-4; o.renderOrder=3;
        // 4.28 : 바닥 타일을 가볍게 줄이며(tools/slim.mjs) 타일 가장자리가 1 cm 남짓 솟아 바닥 핏자국 일부를 덮었다 → 바닥에 누운 핏자국은 3 cm 띄운다 (한 번만)
        if(!o.userData.lift){ o.userData.lift=1; const bb=new THREE.Box3().setFromObject(o), sz=bb.getSize(new THREE.Vector3()); if(sz.y<.05&&Math.max(sz.x,sz.z)>.2){ const w=new THREE.Vector3(); o.getWorldPosition(w); w.y+=.03; o.position.copy(o.parent.worldToLocal(w)); o.updateMatrixWorld(true); } } } });
    ['lamp','pod_cabin'].forEach(k=>this.show(k,false));
    // 4.28 디벗 : 소품 하나에 부품이 3~25 개 → 같은 재질끼리 합쳐 그리는 횟수를 줄인다 (story · horror 205 번)
    Object.values(R.items).forEach(it=>mergeStatic(it,it,{inside:true})); },
  // 어둠 : 방 불빛 · 둘레 빛을 끄고 화면 가장자리를 까맣게 (손전등 원) — 손전등이 비춘 곳만 또렷하게 밝다 (4.4 : 붉은 비상등 없음)
  // 손전등 빛 둘(디벗 하나) : 함선에 들어갈 때 미리 만들어 둔다 (세기 0) — 빛 개수가 늘 같아야 셰이더를 다시 만들지 않는다 (4.41)
  rig(){
    if(!this.spot||!this.spot.parent){ this.spot=new THREE.SpotLight(0xfff1dc,0,30,LITE?.68:.74,1,1.25); WORLD.add(this.spot,this.spot.target);
      this.hot=LITE?null:new THREE.SpotLight(0xfff6e6,0,36,.24,.85,1.2); if(this.hot) WORLD.add(this.hot,this.hot.target);
      const d=new THREE.Vector3(), r=new THREE.Vector3(), u=new THREE.Vector3();
      TICK.push(()=>{ const s=this.spot; if(!s.intensity) return; camera.getWorldDirection(d); r.set(1,0,0).applyQuaternion(camera.quaternion); u.set(0,1,0).applyQuaternion(camera.quaternion);
        if(GUN.held&&GUN.lens&&GUN.body.visible&&GUN.held.visible) GUN.lens.getWorldPosition(s.position); else s.position.copy(camera.position).addScaledVector(r,-.2).addScaledVector(u,-.2); s.target.position.copy(camera.position).addScaledVector(d,9);
        if(this.hot){ this.hot.position.copy(s.position); this.hot.target.position.copy(s.target.position); } }); }
  },
  dark(on,{red=false}={}){ SHIP.dim=on?.8:1; let el=$('#torch'); if(!el){ el=document.createElement('div'); el.id='torch'; document.body.appendChild(el); }
    el.classList.toggle('on',on); el.classList.toggle('red',on&&red);
    // 손전등 (4.7) : 진짜 손전등처럼 — 넓게 퍼지는 빛(원뿔) 안에 가운데 밝은 심 · 왼손에 든 손전등에서 나간다
    this.rig(); this.torch(on?1:0);
    // 전력이 없으면 방 불빛 · 창으로 드는 햇빛 · 스스로 빛나는 것(문틀 빛 띠 · 벽 · 화면)이 죽는다 — 손전등이 비춘 곳만 (피는 그대로)
    LIGHTPOOL.dark=on; if(on) WORLD.traverse(o=>{ if(o.isPointLight) o.userData.dark=true; });
    scene.traverse(o=>{ if(o.isDirectionalLight){ if(o.userData.i0===undefined) o.userData.i0=o.intensity; o.intensity=o.userData.i0*(on?.08:1); } });
    WORLD.traverse(o=>{ if(!o.isMesh||!o.material||Array.isArray(o.material)) return; const m=o.material; if(/blood/.test(m.name||'')) return;
      if(m.emissive){ if(m.userData.ei===undefined) m.userData.ei=m.emissiveIntensity; m.emissiveIntensity=m.userData.ei*(on?.2:1); }
      else if(m.isMeshBasicMaterial&&m.color&&!m.map&&m.color.getHex()===0x9fd8ff){ if(!m.userData.c0) m.userData.c0=m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(on?.12:1); } }); },
  // 손전등 세기 (1 = 캄캄한 배 · .5 = 전력이 돌아온 뒤)
  //   tk = 지금 장면의 세기 · cv = 숨어서 손으로 가렸나 (4.18 : 숨기가 '숨기 전 밝기' 를 따로 외우다가, 숨은 적 없이 죽으면 0 으로 되돌려 손전등이 꺼졌다)
  tk:0, cv:false, torch(k){ this.tk=k; this.lit(); }, cover(on){ this.cv=!!on; this.lit(); },
  lit(){ if(!this.spot) return; const k=this.tk*(this.cv?.2:1); this.spot.intensity=(LITE?7:4.6)*k; if(this.hot) this.hot.intensity=4.6*k; },
  // 기다리기 : 물건을 누를 때까지
  wait(mesh,name,o={}){ return new Promise(res=>{ const it=interact(mesh,name,()=>{ if(!it.done){ it.done=true; INTER.splice(INTER.indexOf(it),1); res(); } },{range:o.range||3,enabled:o.enabled}); }); },
  // 위치에 닿을 때까지
  reach(x,z,r=1.2){ return new Promise(res=>{ const f=()=>{ if(Math.hypot(P.x-x,P.z-z)<r){ TICK.splice(TICK.indexOf(f),1); res(); } }; TICK.push(f); }); },
  // 갈 곳 위에 깜빡이는 표지 → 지우는 함수
  mark(x,y,z){ const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d');
    g.strokeStyle='#ff5a36'; g.lineWidth=6; g.beginPath(); g.moveTo(32,6); g.lineTo(58,32); g.lineTo(32,58); g.lineTo(6,32); g.closePath(); g.stroke();
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true,toneMapped:false})); sp.scale.setScalar(.32); sp.renderOrder=20; sp.position.set(x,y,z); WORLD.add(sp);
    const fn=()=>{ sp.position.y=y+Math.sin(S.t*3)*.08; sp.material.opacity=.6+.4*Math.sin(S.t*5); }; TICK.push(fn);
    return ()=>{ WORLD.remove(sp); const i=TICK.indexOf(fn); if(i>=0) TICK.splice(i,1); }; },
  async go(x,z,text,{r=1.4,y=1.6}={}){ goal(text); const un=this.mark(x,y,z); await this.reach(x,z,r); un(); },
  async at(mesh,name,text,o={}){ if(text) goal(text); const v=new THREE.Vector3(); new THREE.Box3().setFromObject(mesh).getCenter(v); const un=this.mark(v.x,v.y+(o.up||.7),v.z); await this.wait(mesh,name,o); un(); },
  // 한 곳을 지날 때 한 번 (독백 · 연출)
  once(x,z,r,fn){ const f=()=>{ if(S.phase==='play'&&!TALK.on&&Math.hypot(P.x-x,P.z-z)<r){ TICK.splice(TICK.indexOf(f),1); fn(); } }; TICK.push(f); },

  /* ---- 문제 화면 : 위쪽 패널 (문제는 나중에 사용자 지시로 끼운다) ---- */
  panel(hd){ const el=document.createElement('div'); el.className='spanel'; el.innerHTML=`<p class="hd"><span>${hd}</span><span class="ph"></span></p><div class="bd"></div><p class="msg"></p>`;
    document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add('on')); S.busy=true; P.free=false;
    const msg=el.querySelector('.msg');
    return {el,bd:el.querySelector('.bd'),ok(t){ AUDIO.tone(880,.12,'sine',.08); AUDIO.tone(1320,.16,'sine',.07,.1); msg.textContent=t; msg.className='msg ok'; },
      no(t){ AUDIO.tone(220,.18,'square',.04); msg.textContent=t; msg.className='msg'; },
      close(){ el.classList.remove('on'); setTimeout(()=>el.remove(),400); S.busy=false; P.free=true; }}; },
  // 표에서 줄 고르기 : qs = [{q, ans:줄 번호, ok, hint(고른 줄, 틀린 횟수)}]
  pick(hd,cols,rows,qs){ return new Promise(res=>{ const p=this.panel(hd);
    p.bd.innerHTML=`<p class="q"></p><table class="st"><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map((r,i)=>`<tr data-i="${i}">${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
    let k=0, miss=0; const qel=p.bd.querySelector('.q'), ask=()=>{ qel.innerHTML=`<b>${k+1} / ${qs.length}</b> ${qs[k].q}`; miss=0; }; ask();
    p.bd.querySelectorAll('tr[data-i]').forEach(tr=>tr.onclick=()=>{ const i=+tr.dataset.i, q=qs[k]; if(!q) return;
      if(i===q.ans){ tr.classList.add('hit'); setTimeout(()=>tr.classList.remove('hit'),900); p.ok(q.ok||'맞아요'); k++; if(k<qs.length) setTimeout(ask,900); else setTimeout(()=>{ p.close(); res(); },1600); }
      else { miss++; p.no(q.hint(i,miss)); } }); }); },
  // 카드 나누기 : cards = [[글, 칸 번호]]
  sort(hd,q,bins,cards,hint){ return new Promise(res=>{ const p=this.panel(hd);
    p.bd.innerHTML=`<p class="q">${q}</p><div class="cards">${cards.map((c,i)=>`<button data-i="${i}">${c[0]}</button>`).join('')}</div><div class="bins">${bins.map((b,i)=>`<div class="bin" data-b="${i}"><p>${b}</p></div>`).join('')}</div>`;
    let sel=null, left=cards.length; const bs=[...p.bd.querySelectorAll('.cards button')];
    bs.forEach(b=>b.onclick=()=>{ AUDIO.tick(); sel=b; bs.forEach(x=>x.classList.toggle('sel',x===b)); });
    p.bd.querySelectorAll('.bin').forEach(bin=>bin.onclick=()=>{ if(!sel) return; const i=+sel.dataset.i;
      if(+bin.dataset.b===cards[i][1]){ bin.appendChild(sel); sel.classList.remove('sel'); sel.disabled=true; sel=null; p.ok('맞아요'); if(--left===0) setTimeout(()=>{ p.close(); res(); },1500); }
      else p.no(hint(i)); }); }); },
  // 밀대 실험 : draw(g,W,H,v) · ok(v) 면 끝 · 아니면 hint(v)
  sim(hd,q,{min,max,step,val,unit,fmt=v=>v},draw,ok,hint){ return new Promise(res=>{ const p=this.panel(hd), W=1200, H=520;
    p.bd.innerHTML=`<p class="q">${q}</p><canvas width="${W}" height="${H}"></canvas><div class="row"><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><b class="val"></b><button class="go">확인</button></div>`;
    const cv=p.bd.querySelector('canvas'), g=cv.getContext('2d'), r=p.bd.querySelector('input'), vb=p.bd.querySelector('.val');
    let live=true; const loop=()=>{ if(!live) return; vb.textContent=fmt(+r.value)+(unit||''); draw(g,W,H,+r.value); setTimeout(loop,50); }; loop();
    p.bd.querySelector('.go').onclick=()=>{ const v=+r.value; if(ok(v)){ p.ok('맞아요'); live=false; setTimeout(()=>{ p.close(); res(v); },1400); } else p.no(hint(v)); }; }); },
  // 바늘이 초록 칸에 올 때 누르기 n 번 (Space · E)
  qte(hd,label,n=3){ return new Promise(res=>{ const p=this.panel(hd), W=1000, H=110;
    p.bd.innerHTML=`<p class="q">${label} — 바늘이 <b>초록 칸</b>에 들어오면 누르기 <span class="cnt"></span></p><canvas width="${W}" height="${H}"></canvas><div class="row"><button class="go">${byDevice('누르기 (Space)','누르기')}</button></div>`;
    const cv=p.bd.querySelector('canvas'), g=cv.getContext('2d'), cnt=p.bd.querySelector('.cnt'); let k=0, t=0, z0=0, zw=0, live=true, cool=0;
    const zone=()=>{ zw=.16-k*.025; z0=.15+Math.random()*(.7-zw); }; zone(); STORY._qte=()=>{ z0=0; zw=1; };
    const pos=()=>.5+.5*Math.sin(t*(2.4+k*.6));
    const loop=()=>{ if(!live) return; t+=.05; cool=Math.max(0,cool-.05); g.fillStyle='#05070a'; g.fillRect(0,0,W,H);
      g.fillStyle='rgba(233,231,226,.08)'; g.fillRect(20,40,W-40,30); g.fillStyle='rgba(109,255,176,.55)'; g.fillRect(20+z0*(W-40),40,zw*(W-40),30);
      const x=20+pos()*(W-40); g.fillStyle=cool?'#ff5a36':'#e9e7e2'; g.fillRect(x-4,26,8,58);
      for(let i=0;i<n;i++){ g.fillStyle=i<k?'#6dffb0':'rgba(233,231,226,.2)'; g.beginPath(); g.arc(W/2-(n-1)*18+i*36,100,8,0,7); g.fill(); }
      cnt.textContent=k+' / '+n; setTimeout(loop,30); }; loop();
    const hit=()=>{ if(!live||cool) return; const v=pos();
      if(v>=z0&&v<=z0+zw){ k++; AUDIO.tone(520+k*160,.15,'sine',.08); if(k>=n){ live=false; p.ok('완료'); removeEventListener('keydown',kb,true); setTimeout(()=>{ p.close(); res(); },900); } else { p.ok('좋아요'); zone(); } }
      else { cool=.6; AUDIO.tone(180,.2,'square',.05); p.no(v<z0?'조금 일찍 — 기다렸다가':'조금 늦게 — 더 빨리'); } };
    p.bd.querySelector('.go').onclick=hit; const kb=e=>{ if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){ e.preventDefault(); e.stopPropagation(); hit(); } }; addEventListener('keydown',kb,true); }); },
};

/* ---- 공포 : 화면 · 소리 ---- */
// 조작 글 : 키보드 / 터치 (디벗)
const byDevice=(kb,touch)=>IS_TOUCH?touch:kb;
const FXEL=id=>{ let e=document.getElementById(id); if(!e){ e=document.createElement('div'); e.id=id; document.body.appendChild(e); } return e; };
// 대사 한 줄 : VEGA · 크리스 독백 · 1호 녹음 (1부 · 2부 같이 쓴다)
const VG=(t,v)=>({who:'VEGA',ch:'무전 · 구조정',kind:'vega',t,v}), I=t=>({kind:'me',t}), RADIO=t=>({who:'HUY-1',ch:'녹음 · 312일째',kind:'radio',t});
const STING=(v=1)=>SFX.play('sting',{vol:v,rate:1});      // 4.42 : ElevenLabs 효과음 (파일 없으면 합성음 · audio.js SYN)
const SCREAM=(v=1,k='scream')=>SFX.play(k,{vol:Math.min(1,v*1.4)});      /* 4.44 사용자 : CCTV 동료는 성별 · 사람마다 다른 비명 — k : scream_m · scream_m2 · scream_f */
const GROWL=(v=.06,at)=>SFX.play('beast_growl',{vol:Math.min(1,v*10),at});
const THUD=(v=.18)=>SFX.play('thud',{vol:Math.min(1,v*5)});
const SQUELCH=(v=.2)=>SFX.play('squelch',{vol:Math.min(1,v*4)});
const FX={
  black(op){ FXEL('blackout').style.opacity=op; },                          // 순간 암전 (1 = 완전히)
  flash(color='#ff2a10',ms=420){ const e=FXEL('flashfx'); e.style.transition='none'; e.style.background=color; e.style.opacity=.8; setTimeout(()=>{ e.style.transition=`opacity ${ms}ms`; e.style.opacity=0; },30); },
  shake(dur=.5,amp=.06){ let t=0; const f=dt=>{ t+=dt; const k=amp*Math.max(0,1-t/dur); camera.position.x+=(Math.random()-.5)*k; camera.position.y+=(Math.random()-.5)*k; camera.rotateZ((Math.random()-.5)*k*.6); if(t>dur) TICK.splice(TICK.indexOf(f),1); }; TICK.push(f); },      // 기울기는 더하기만 (도킹 때 함께 도는 화면이 바로 섰다가 다시 기울던 것 — 4.18)
  // 조명이 이따금 끊긴다 → 멈추는 함수
  flicker(){ let next=1+Math.random()*2, off=0; const f=dt=>{ if(off>0){ off-=dt; if(off<=0) FX.black(0); return; } next-=dt;
      if(next<=0){ next=1.5+Math.random()*3.5; off=.06+Math.random()*.14; FX.black(.88); AUDIO.noise(.08,.05,0,6000); } };
    TICK.push(f); return ()=>{ const i=TICK.indexOf(f); if(i>=0) TICK.splice(i,1); FX.black(0); }; },
};
/* ---- 피 ---- */
const BLOOD={
  tex(){ return this._t||(this._t=(()=>{ const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'), r=g.createRadialGradient(16,16,0,16,16,16); r.addColorStop(0,'rgba(120,8,6,1)'); r.addColorStop(.6,'rgba(90,4,3,.9)'); r.addColorStop(1,'rgba(60,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,32,32); return new THREE.CanvasTexture(c); })()); },
  // 바닥 피 웅덩이 (얼룩진 가장자리 · 손전등에 젖은 빛)
  poolMat(){ return this._pm||(this._pm=(()=>{ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
      g.fillStyle='rgb(44,2,2)'; const blob=(x,y,rx,ry,a)=>{ g.beginPath(); g.ellipse(x,y,rx,ry,a,0,7); g.fill(); };
      for(let i=0;i<150;i++){ const a=Math.random()*6.28, d=Math.pow(Math.random(),.8)*74, r=(3+Math.random()*20)*(1-d/105); blob(128+Math.cos(a)*d,128+Math.sin(a)*d,r,r*(.55+Math.random()*.45),a); }      // 웅덩이 : 작은 덩이를 겹쳐 가장자리가 들쭉날쭉
      for(let i=0;i<46;i++){ const a=Math.random()*6.28, d=66+Math.random()*50, l=.5+Math.random()*3.6; blob(128+Math.cos(a)*d,128+Math.sin(a)*d,l,l*.32,a); }      // 튄 자국 : 바깥쪽으로 길쭉하게
      const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding;
      return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,color:0x6a6464,roughness:.34,metalness:0,emissive:new THREE.Color(.05,.002,.002),emissiveMap:t}); })()); },
  pool(x,z,s=1.6,y=0){ const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),this.poolMat()); m.rotation.set(-Math.PI/2,0,Math.random()*6); m.position.set(x,y+.036,z); m.renderOrder=2; WORLD.add(m); return m; },      // 복도 바닥 면이 3 cm 높다 — 그 위로
  // 핏방울이 튄다 (p 에서 n 개 · 속도 spd)
  spray(p,n,spd,col){ const tex=this.tex(); for(let k=0;k<n;k++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,color:col||0xffffff})); sp.scale.setScalar(.03+Math.random()*.06); sp.position.copy(p); WORLD.add(sp);
    const v=new THREE.Vector3(Math.random()-.5,Math.random()*.9+.2,Math.random()-.5).multiplyScalar(spd); let t=0; const fn=dt=>{ t+=dt; sp.position.addScaledVector(v,dt); v.y-=dt*7; if(sp.position.y<.02){ v.set(0,0,0); sp.position.y=.02; } if(t>1.4){ WORLD.remove(sp); TICK.splice(TICK.indexOf(fn),1); } }; TICK.push(fn); } },
  // 끌린 자국 : (x,z) 에서 ang 쪽으로 len m — 길게 번진 핏줄기가 끝으로 갈수록 옅어진다 (몸은 x,z 에 있다)
  trail(x,z,ang,len=3,w=.6){ if(!this._tr) this._tr=[0,1].map(()=>{ const c=document.createElement('canvas'); c.width=128; c.height=512; const g=c.getContext('2d');
        for(let i=0;i<46;i++){ const px=20+Math.random()*88, y0=Math.random()*150, y1=y0+90+Math.random()*(400-y0), wd=2+Math.random()*13, gr=g.createLinearGradient(0,y0,0,y1), a=.5+Math.random()*.4; gr.addColorStop(0,`rgba(62,2,2,${a})`); gr.addColorStop(.75,`rgba(52,1,1,${a*.55})`); gr.addColorStop(1,'rgba(40,0,0,0)');
          g.strokeStyle=gr; g.lineWidth=wd; g.lineCap='round'; g.beginPath(); g.moveTo(px,y0); g.bezierCurveTo(px+(Math.random()-.5)*16,y0+80,px+(Math.random()-.5)*24,y1-80,px+(Math.random()-.5)*20,y1); g.stroke(); }
        for(let i=0;i<5;i++){ const y=420+Math.random()*80, s=12+Math.random()*16; g.fillStyle='rgba(30,0,0,.22)'; g.fillRect(24+Math.random()*80,y,s,3); }      // 끝자락의 손톱 자국
        const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,color:0x6a6464,roughness:.36,metalness:0,emissive:new THREE.Color(.05,.002,.002),emissiveMap:t}); });
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,len),this._tr[Math.random()<.5?0:1]), cx=x+Math.sin(ang)*len/2, cz=z+Math.cos(ang)*len/2; m.rotation.order='YXZ'; m.rotation.set(-Math.PI/2,ang+Math.PI,0); m.position.set(cx,floorAt(cx,cz)+.038,cz); m.renderOrder=2; WORLD.add(m); return m; },
  // 찢긴 옷 조각 : 몸 둘레 바닥에 — 들쭉날쭉한 조각 n 개를 한 덩어리로 (그리기 한 번) · cols = 옷 색들
  scraps(x,z,n=7,cols=[[.26,.28,.3]],R=1.5){ const P3=[], C3=[]; for(let i=0;i<n;i++){ const a=Math.random()*6.28, d=.35+Math.random()*R, cx=x+Math.sin(a)*d, cz=z+Math.cos(a)*d; if(SOLID.hit(cx,cz,.04,.3,.05)) continue; const y0=floorAt(cx,cz)+.04, rot=Math.random()*6.28, long=Math.random()<.4?2.6:1.1, r0=.05+Math.random()*.11, col=cols[i%cols.length], bl=Math.random(), K=9;
      const rim=[]; for(let k=0;k<K;k++){ const t=k/K*6.28, r=r0*(.45+Math.random()*.75), lx=Math.cos(t)*r*long, lz=Math.sin(t)*r; rim.push([cx+lx*Math.cos(rot)-lz*Math.sin(rot),y0+Math.random()*.018,cz+lx*Math.sin(rot)+lz*Math.cos(rot)]); }
      const tint=b=>b?[.07,.004,.004]:col.map(v=>v*(.3+Math.random()*.2)); for(let k=0;k<K;k++){ const p=rim[k], q=rim[(k+1)%K]; P3.push(cx,y0+.012,cz,...p,...q); C3.push(...tint(bl<.45),...tint(bl<.75&&Math.random()<.5),...tint(bl<.75&&Math.random()<.5)); } }
    if(!P3.length) return null; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C3,3)); g.computeVertexNormals();
    const m=new THREE.Mesh(g,this._sc||(this._sc=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:THREE.DoubleSide}))); WORLD.add(m); return m; },
  // 천장 한 점에서 떨어진다
  drip(x,y,z,dur=4){ const tex=this.tex(); let t=0, n=0; const f=dt=>{ t+=dt; if(t>dur){ TICK.splice(TICK.indexOf(f),1); return; } n+=dt*(6-t); while(n>1){ n--; const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false})); sp.scale.setScalar(.03+Math.random()*.03); sp.position.set(x+(Math.random()-.5)*.25,y,z+(Math.random()-.5)*.25); WORLD.add(sp);
      let v=0; const g=dt=>{ v+=dt*9.8; sp.position.y-=v*dt; if(sp.position.y<.02){ WORLD.remove(sp); TICK.splice(TICK.indexOf(g),1); } }; TICK.push(g); } }; TICK.push(f); },
};

/* ---- 몸에 칠하기 : 피 · 찢김 · 때 ----
   모델의 그림(map)을 캔버스로 옮기고, 몸의 자리(blob)에 드는 삼각형을 그림 위 좌표(UV)로 칠한다 — 그림이 조각나 있어도 몸에서는 한 자리에 묻는다
   blob = [좌우 0~1, 아래위 0~1, 뒤앞 0~1 (몸 상자 안 비율), 반지름(키 대비), 종류] · 종류 : b 피 · o 마른 피 · w 깊은 상처 · t 찢김 (세로로 긴 틈)
   grime : 전체를 곱해 어둡게 · desat : 채도 빼기 · matte : 번들거림 없애기 */
const WEAR={INK:{b:'rgba(34,2,2,.93)',o:'rgba(26,7,5,.88)',w:'rgba(16,0,0,.97)',t:'rgba(8,4,4,.96)'},
  // 삼각형 목록 만들기 (모델 공간 위치 · 그림 좌표) — 메시마다 캔버스 하나
  paint(root,{blobs=[],grime=[.6,.56,.52],desat=0,matte=false,size=LITE?512:1024}={}){ root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(), box=new THREE.Box3(), v=new THREE.Vector3(), M=[];
    root.traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.position||o.material===PICK) return; const pos=o.geometry.attributes.position, mt=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld), pts=new Float32Array(pos.count*3); for(let i=0;i<pos.count;i++){ v.fromBufferAttribute(pos,i).applyMatrix4(mt); box.expandByPoint(v); pts.set([v.x,v.y,v.z],i*3); } M.push({o,pts}); });
    const sz=box.getSize(new THREE.Vector3()), H=Math.max(sz.x,sz.y,sz.z), out=[];
    for(const {o,pts} of M){ const src=o.material, uv=o.geometry.attributes.uv, mat=src.clone(); o.material=mat; mat.envMapIntensity=.3; if(matte){ mat.roughness=1; mat.metalness=0; }
      if(!src.map||!src.map.image||!uv){ mat.color.setRGB(mat.color.r*grime[0],mat.color.g*grime[1],mat.color.b*grime[2]); if(desat){ const l=(mat.color.r+mat.color.g+mat.color.b)/3; mat.color.lerp(new THREE.Color(l,l,l),desat); } continue; }
      const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d'); g.drawImage(src.map.image,0,0,size,size);
      if(desat){ g.globalCompositeOperation='saturation'; g.fillStyle=`rgba(0,0,0,${desat})`; g.fillRect(0,0,size,size); }
      g.globalCompositeOperation='multiply'; g.fillStyle=`rgb(${grime.map(k=>Math.round(k*255)).join(',')})`; g.fillRect(0,0,size,size); g.globalCompositeOperation='source-over';
      const arr=uv.array||uv.data.array, un=uv.normalized?(arr instanceof Uint16Array?1/65535:arr instanceof Uint8Array?1/255:1):1, xf=src.map.matrix, idx=o.geometry.index; src.map.updateMatrix();
      const U=new Float32Array(uv.count*2), w=new THREE.Vector3(); for(let i=0;i<uv.count;i++){ w.set(uv.getX(i)*un,uv.getY(i)*un,1).applyMatrix3(xf); U[i*2]=w.x; U[i*2+1]=w.y; }
      const tex=new THREE.CanvasTexture(c); tex.encoding=THREE.sRGBEncoding; tex.flipY=false; tex.wrapS=src.map.wrapS; tex.wrapT=src.map.wrapT; tex.offset.copy(src.map.offset); tex.repeat.copy(src.map.repeat); tex.rotation=src.map.rotation; tex.center.copy(src.map.center); tex.anisotropy=src.map.anisotropy; mat.map=tex; mat.needsUpdate=true;
      const part={g,c,tex,pts,U,idx,n:idx?idx.count:pts.length/3}; out.push(part); this.ink(part,blobs,box,sz,H); }
    return {add:bl=>out.forEach(p=>this.ink(p,bl,box,sz,H))}; },
  ink(p,blobs,box,sz,H){ const {g,U,pts,idx,n,c}=p, S0=c.width, sd=(i)=>{ const x=Math.sin(i*127.1)*43758.5; return x-Math.floor(x); }; const Bs=blobs.map(([x,y,z,r,k])=>({x:box.min.x+x*sz.x,y:box.min.y+y*sz.y,z:box.min.z+z*sz.z,r:r*H,k}));
    for(const b of Bs){ g.fillStyle=g.strokeStyle=this.INK[b.k]||this.INK.b; g.lineWidth=1.5; g.beginPath(); let hit=0;
      for(let t=0;t+2<n;t+=3){ const a=idx?idx.getX(t):t, e=idx?idx.getX(t+1):t+1, f=idx?idx.getX(t+2):t+2, cx=(pts[a*3]+pts[e*3]+pts[f*3])/3, cy=(pts[a*3+1]+pts[e*3+1]+pts[f*3+1])/3, cz=(pts[a*3+2]+pts[e*3+2]+pts[f*3+2])/3;
        const dx=cx-b.x, dy=(cy-b.y)*(b.k==='t'?.3:1), dz=(cz-b.z)*(b.k==='t'?1:1), wx=b.k==='t'?dx*2.6:dx, d=Math.sqrt(wx*wx+dy*dy+dz*dz); if(d>b.r*(.62+sd(t)*.7)) continue;
        g.moveTo(U[a*2]*S0,U[a*2+1]*S0); g.lineTo(U[e*2]*S0,U[e*2+1]*S0); g.lineTo(U[f*2]*S0,U[f*2+1]*S0); g.closePath(); hit++; }
      if(hit){ g.fill(); g.stroke(); } } p.tex.needsUpdate=true; },
};

/* ---- 나 : 체력 · 웅크리기 · 권총 ---- */
const ME={hp:3,max:3,crouch:false,dead:false,onDeath:null,
  // 다치기 : 화면 가장자리에 피 · 흔들림 → 0 이면 onDeath
  hurt(n=1){ if(this.dead||S.phase!=='play') return; this.hp=Math.max(0,this.hp-n); this.calm=0; FX.flash('#a00000',600); FX.shake(.4,.07); AUDIO.tone(160,.35,'sawtooth',.08,0,-80); AUDIO.noise(.3,.25,0,900); this.show();
    if(this.hp<=0){ this.dead=true; this.onDeath&&this.onDeath(); } },
  heal(){ this.hp=this.max; this.dead=false; this.show(); },
  show(){ const e=FXEL('hurtfx'); e.style.opacity=[.85,.55,.25,0][this.hp]||0;
    // 4.43 사용자 : 체력 막대 — 애벌레에 세 번 물리면 죽는다 (성체는 한 번)
    const b=FXEL('hpbar'); if(!b.innerHTML) b.innerHTML='<span>HP</span>'+'<i></i>'.repeat(this.max); b.classList.toggle('on',!!this.bar); b.dataset.hp=this.hp; b.querySelectorAll('i').forEach((s,i)=>s.classList.toggle('off',i>=this.hp)); },
  // 웅크리기 : 눈높이 · 속도를 낮춘다 (가구 뒤에 숨으면 성체가 못 본다)
  setCrouch(on){ if(this.crouch===on) return; this.crouch=on; P.eye=on?1.0:1.66; P.speed=on?1.1:2.2; const b=$('#crouch'); if(b) b.classList.toggle('on2',on); },
};
addEventListener('keydown',e=>{ if(e.code==='KeyC'&&!e.repeat&&S.phase==='play'&&P.free&&!S.busy) ME.setCrouch(!ME.crouch); });
/* 5.3 사용자 : 1 분 동안 다치지 않으면 HP 한 칸이 찬다 (게임 중인 시간만 센다 · TICK 은 장면마다 비워지니 따로 돈다) */
ME.calm=0; setInterval(()=>{ if(ME.dead||ME.hp>=ME.max||S.phase!=='play'||document.hidden) return; if((ME.calm+=1)>=60){ ME.calm=0; ME.hp++; ME.show(); AUDIO.tone(660,.25,'sine',.05,0,220); } },1000);

// 손에 든 것 (4.14 · 손 = scenes/hands.js) : 평소에는 왼손에 손전등 · 오른손에 권총 → 쏠 때는 왼손을 오른손 아래에 받친다 (잠시 뒤 다시 내린다)
//   F 키 · [사격] 단추. 맞히면 GUN.targets 의 hit(t) 를 부른다 · 손전등 빛은 왼손에서 나간다 (STORY.dark)
const GUN={held:null,kick:0,cool:0,targets:[],aim:0,aimT:0,lamp:true,lampK:1,
  // 왼손 손전등 (4.34) : 불이 켜진 동안은 넣어 둔다 → 정전되면 아래에서 꺼내 든다 (now = 바로)
  setLamp(on,now){ this.lamp=!!on; if(now) this.lampK=on?1:0; },
  // 자리 : 오른손(권총) · 왼손(손전등) — 걸을 때(idle) · 쏠 때(aim)
  R0:[.2,-.2,-.42],RR0:[-.04,.12,.06], R1:[.075,-.125,-.4],RR1:[0,.04,0], L0:[-.2,-.2,-.42], L1:[.09,-.19,-.365],
  async hold(){ if(this.held){ if(!TICK.includes(this.fn)) TICK.push(this.fn); return; } await HANDS.load(); const g=new THREE.Group(), body=new THREE.Group(); g.add(body); camera.add(g); this.held=g; this.body=body;
    // 오른손 + 권총 : 손 틀을 권총 좌표로 되돌려 놓는다 (앞 −z)
    const R=this.Rg=new THREE.Group(), ri=new THREE.Group(), rh=HANDS.make('R','gun'), src=HANDS.src; ri.matrixAutoUpdate=false; ri.matrix.copy(HANDS.gunInv); ri.add(rh.g,src.getObjectByName('pistol').clone(),src.getObjectByName('muzzle2').clone()); R.add(ri); R.scale.setScalar(.8); body.add(R); this.muzzle=ri.getObjectByName('muzzle2');
    // 왼손 + 손전등
    const L=this.Lg=new THREE.Group(), lh=HANDS.make('L','grip'), fl=src.getObjectByName('flashlight').clone(); L.add(lh.g,fl); L.scale.setScalar(.82); body.add(L); fl.position.set(0,-.004,.004); this.lens=new THREE.Object3D(); this.lens.position.set(.15,0,0); L.add(this.lens);
    this.LQ0=HANDS.quat(new THREE.Vector3(.06,.03,-1),new THREE.Vector3(-.3,-.8,.5)); this.LQ1=HANDS.quat(new THREE.Vector3(-.02,.06,-1),new THREE.Vector3(-.62,-.6,.5));
    g.traverse(o=>{ if(o.isMesh){ o.frustumCulled=false; o.renderOrder=30; } });
    const fill=this.fill=LIGHTPOOL.camFill(); fill.intensity=.95;      /* 4.41 : 카메라에 늘 있는 손 빛을 켠다 (새 빛을 더하지 않는다) */      // 어둠 속에서도 손이 보이게
    const q=new THREE.Quaternion(), V=a=>new THREE.Vector3(...a), A=V(this.R0), B=V(this.R1), C=V(this.L0), D=V(this.L1);
    TICK.push(this.fn=dt=>{ if(!g.parent) return; this.kick=Math.max(0,this.kick-dt*7); this.cool=Math.max(0,this.cool-dt); this.aimT=Math.max(0,this.aimT-dt); const up=this.aimT>0; this.aim=clamp(this.aim+dt*(up?8.5:-2.6),0,1); const e=this.aim*this.aim*(3-2*this.aim), b=P.bob||0, w=1-e*.7;
      R.position.lerpVectors(A,B,e); R.position.x+=Math.cos(b*.5)*.006*w; R.position.y+=Math.sin(b)*.007*w+this.kick*.022; R.position.z+=this.kick*.05; const k=i=>lerp(this.RR0[i],this.RR1[i],e); R.rotation.set(k(0)+this.kick*.2,k(1),k(2));
      L.position.lerpVectors(C,D,e); L.position.x+=Math.cos(b*.5+1)*.007*w; L.position.y+=Math.sin(b+1.4)*.008*w+this.kick*.018*e; L.position.z+=this.kick*.045*e; L.quaternion.copy(this.LQ0).slerp(this.LQ1,e);
      this.lampK=clamp(this.lampK+dt*(this.lamp?1.8:-3),0,1); const lk=1-this.lampK*this.lampK*(3-2*this.lampK); L.visible=this.lampK>.01; L.position.y-=lk*.34; L.position.x-=lk*.05; });
    let b=$('#fire'); if(!b){ b=document.createElement('button'); b.id='fire'; b.className='ring'; b.textContent='사격'; $('#hud').appendChild(b); b.addEventListener('pointerdown',e=>{ e.stopPropagation(); GUN.shoot(); }); }
    b.classList.add('on');
    let c=$('#crouch'); if(!c){ c=document.createElement('button'); c.id='crouch'; c.className='ring small'; c.textContent='웅크림'; $('#hud').appendChild(c); c.addEventListener('pointerdown',e=>{ e.stopPropagation(); if(S.phase!=='play'||!P.free||S.busy) return; ME.setCrouch(!ME.crouch); AUDIO.click(); }); }
    c.classList.add('on');
    if(!this.fk){ this.fk=true; addEventListener('keydown',e=>{ if(e.code==='KeyF'&&!e.repeat) GUN.shoot(); }); } },
  // 애벌레가 얼굴에 붙으면 : 총은 가려지고 · 그 빛이 얼굴 앞의 살을 비춘다 (빛 개수를 바꾸면 화면이 멈칫하니 옮기기만 한다)
  face(on){ if(!this.held) return; this.body.visible=!on; this.fill.position.set(on?-.19:0,on?.26:-.1,on?.22:-.45); this.fill.intensity=on?1.8:.95; this.fill.distance=on?2.4:1.3; },
  drop(){ if(this.held){ camera.remove(this.held); this.held=null; } ['#fire','#crouch'].forEach(s=>{ const b=$(s); if(b) b.classList.remove('on'); }); },
  // 쏘기 : 화면 가운데로 · 가장 가까운 과녁 (과녁 = {center():Vector3, r, hit(), alive()})
  // 맞힌 표시 : 조준점이 잠깐 빨갛게 (죽이면 더 크게)
  marker(kill){ const r=$('#reticle'); r.classList.remove('hit','kill'); void r.offsetWidth; r.classList.add(kill?'kill':'hit'); setTimeout(()=>r.classList.remove('hit','kill'),kill?420:180); },
  shoot(){ if(typeof LARVA==='undefined') return; if(LARVA.grab){ LARVA.struggle(); return; } if(!this.held||S.phase!=='play'||TALK.on||this.cool>0||HIDE.in||HIDE.busy) return;
    // 왼손이 먼저 받친다 (내려 들고 있었으면 0.12 초 뒤에 나간다) — 1.6 초 동안 겨눈 자세
    this.aimT=1.6; if(this.aim<.75){ this.cool=.2; setTimeout(()=>this.fire(),120); return; } this.fire(); },
  fire(){ if(!this.held||S.phase!=='play'||TALK.on||HIDE.in||HIDE.busy||LARVA.grab) return; this.cool=.32; this.kick=1; this.aimT=1.6;
    SFX.play('shot');
    const o=camera.getWorldPosition(new THREE.Vector3()), d=camera.getWorldDirection(new THREE.Vector3());
    let hit=null, best=40, bp=-1;      // 과녁 고르기 : prio 가 높은 것(성체의 약점) 먼저 · 같으면 가까운 것
    for(const t of this.targets){ if(t.alive&&!t.alive()) continue; const c=t.center(), k=c.clone().sub(o).dot(d), pr=t.prio||0; if(k<0||k>40||pr<bp||(pr===bp&&k>best)) continue;
      if(o.clone().addScaledVector(d,k).distanceTo(c)<t.r&&clearShot(o,c)){ hit=t; best=k; bp=pr; } }
    if(typeof STALK!=='undefined') STALK.noise(5);      // 총소리는 성체를 부른다
    // 벽에 막히면 거기까지
    let far=hit?best:40; if(!hit) for(let k=.5;k<40;k+=.25){ const p=o.clone().addScaledVector(d,k); if(SOLID.hit(p.x,p.z,p.y-.03,p.y+.03,.02)){ far=k; break; } }
    const m=this.muzzle.getWorldPosition(new THREE.Vector3()), end=o.clone().addScaledVector(d,far);
    // 레이저 빛줄기 · 총구 빛 · 맞은 자리 불꽃
    /* 5.3 : 쏠 때마다 빛 · 빛줄기를 새로 만들면 빛 개수가 바뀌어 모든 재질의 셰이더를 다시 만든다(멈칫) → 빛줄기는 하나를 다시 쓰고, 총구 빛은 카메라의 손 빛을 잠깐 밝힌다 */
    const beam=this.beam||(this.beam=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,6,1,true),new THREE.MeshBasicMaterial({color:0xff9a50,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})));
    const len=m.distanceTo(end); beam.scale.y=len; beam.position.copy(m).lerp(end,.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.clone().sub(m).normalize()); beam.material.opacity=.95; beam.visible=true; if(!beam.parent) WORLD.add(beam);
    const fl=this.fill, i0=TICK.indexOf(this.fade); if(i0>=0) TICK.splice(i0,1);
    let t=0; const fade=this.fade=dt=>{ t+=dt; const k=Math.max(0,1-t*12); beam.material.opacity=Math.max(0,.95-t*9); fl.color.setHex(0xfff1dc).lerp(new THREE.Color(0xffa060),k); fl.intensity=.95+4*k; fl.distance=1.3+5.7*k; if(t>.12){ beam.visible=false; fl.color.setHex(0xfff1dc); fl.intensity=.95; fl.distance=1.3; TICK.splice(TICK.indexOf(fade),1); this.fade=null; } }; TICK.push(fade);
    if(hit) hit.hit(end,d); else BLOOD.spray(end,6,1.2,0xffb070); },
};
// 두 점 사이를 벽 · 가구가 막지 않나 (몸 충돌 칸으로)
function clearShot(a,b,step=.3){ const d=b.clone().sub(a), L=d.length(); d.normalize(); for(let k=.6;k<L-.5;k+=step){ const p=a.clone().addScaledVector(d,k); if(SOLID.hit(p.x,p.z,p.y-.04,p.y+.04,.03)) return false; } return true; }
// 얼굴에 달라붙었을 때 : 화면 · E 연타도 떼어 내기
addEventListener('pointerdown',()=>{ if(typeof LARVA!=='undefined'&&LARVA.grab) LARVA.struggle(); },{capture:true});
addEventListener('keydown',e=>{ if(typeof LARVA!=='undefined'&&LARVA.grab&&(e.code==='KeyE'||e.code==='Space')&&!e.repeat) LARVA.struggle(); });
// 우주복 헬멧 : 화면 가장자리의 헬멧 테 · 유리 반사 · 산소 표시(style.css #helmet) + 헬멧 안 숨소리 — 1호 에어록에서 공기를 확인하고 벗는다 (scenes/part2.js board)
// rate : 숨 빠르기 (1 = 보통 · 4.26 — 놀라거나 산소가 모자라면 헐떡인다 · BELT.pant)
// 이어서 하기 (4.26) : 장면이 시작될 때마다 그 장면 이름을 이 기기에 적어 둔다 — 새로 고침해도 그 장면부터 (main.js)
const SAVE={key:()=>'mayday.cp'+(typeof GAME!=='undefined'?GAME.part:1), at(k){ try{ localStorage.setItem(this.key(),k); }catch(_){} }, get(){ try{ return localStorage.getItem(this.key()); }catch(_){ return null; } }, clear(){ try{ localStorage.removeItem(this.key()); }catch(_){} }};
/* 5.6 사용자 : 우주복을 입어도 헬멧 느낌이 보이지 않았다 (어두운 1호 안에서 검은 테만으로는 안 보인다)
   → 빛을 받는 헬멧 테 · 푸른 바이저 유리 · 숨 쉴 때마다 아래쪽에 김이 서렸다 걷힌다 · 왼쪽 위 슈트 압력 (실제 EVA 우주복 29.6 kPa 순수 산소) · 맞으면 유리에 금 (crack)
   on(k) : 장갑도 같이 (HANDS.suit — 권총 손 · 손전등 손도 흰 장갑으로) */
const HELMET={is:false,t:0,rate:1,
  tick(dt){ if(!this.is) return; this.t-=dt*this.rate; if(this.t<=0){ this.t=3.4; SFX.play('breath',{vol:Math.min(1,.5+.16*(this.rate-1))}); const e=FXEL('helmet'); e.classList.add('fog'); clearTimeout(this._fg); this._fg=setTimeout(()=>e.classList.remove('fog'),900); } },
  on(k){ const e=FXEL('helmet'); if(k&&!e.firstChild) e.innerHTML='<div class="visor"></div><div class="fogb"></div><div class="rim"></div><div class="edge"></div><div class="glare"></div><div class="glare g2"></div><div class="crk"></div><div class="tl">SUIT 29.6 kPa · O₂ 100 % · CO₂ 0.1 %</div><div class="hud">EVA 우주복 · 산소 100 %<div class="o2"><i style="width:100%"></i></div></div>';
    e.classList.toggle('on',!!k); if(!k) e.classList.remove('cracked'); this.is=!!k; this.t=1; this._f=this._f||(dt=>this.tick(dt)); if(k&&!TICK.includes(this._f)) TICK.push(this._f); this.suit(k); },
  crack(){ if(this.is) FXEL('helmet').classList.add('cracked'); },
  suit(k){ if(typeof HANDS==='undefined'||!HANDS.src) return; HANDS.suit=!!k; let a=null; HANDS.src.traverse(o=>{ if(o.isMesh&&o.material.name==='arms') a=o.material; }); const g=HANDS.glove();
    if(typeof GUN!=='undefined'&&GUN.held) GUN.held.traverse(o=>{ if(o.isMesh&&(o.material===a||o.material===g)) o.material=k?g:a; }); } };
