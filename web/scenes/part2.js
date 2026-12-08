/* ============================================================
   2부 「Mayday_The Atrox」 (4.13 · atrox.html) — 1호를 찾고 나서 돌아가기까지
   시작 화면 = 노란 변광성 곁에서 도는 죽은 1호 → [1호로 간다] → 지난 이야기 → 제목 → ① 1호 앞 640 m 에서 직접 몰아 도킹 · 우주복 · 1호의 문 (scenes/flight.js · 4.16 에 1부에서 옮김) → 1호를 불러온다 → 에어록
   ② 1호 : 암흑 · 손전등 · 찢긴 시신 · 피 · 첫 목표 = 1호 선장 레아 찾기 (4.24 — 에어록 바닥의 선장 신분증 → 칩의 출입 기록) → ③ 동면 구역 C 의 생명 신호 = 넉 달 전에 숨진 레아의 몸 안 (생존자는 없다 — 4.23) → 가슴에서 애벌레 → 첫 사격
   ⑥ 함교 : 통신 기록 — MAYDAY 의 마지막 송신은 사흘 전. 그 신호를 보낸 것은 사람이 아니었다
   ④ 5.0 사용자 : 미션으로 — ① 기관실 문을 연다 (출입 인증 LIGHT) ② 원자로를 살핀다 → 점화 소켓의 큐브는 이미 다 탔다 → 연구실 시료 보관함의 예비 큐브 (남은 애벌레를 모두 없앤다)
      ③ 예비 큐브를 점화 소켓에 → 점화 — 불이 들어오는 순간 정전 · 성체 등장 (숨기 · VEGA 18 Hz 추적) (scenes/reactor.js · atrox4.js)
      애벌레는 권총 세 발 · 세 번 물리면 그 미션의 처음부터 · 성체는 한 번
   ⑤ 라운지 배터리 → 함교 홀로 : 항로(레아의 시 · 성운 · 성단 5고개) → 주름길로 한 번에 웜홀 앞 → 풍선 팽창 · 우리 은하 속 태양 자리 → 식당 산소통 → 에어록 폭파(MAYDAY 미끼 · 생명줄) → 웜홀 (scenes/atrox4.js)
   1부(회의 → 발사 → 웜홀 → 1호를 찾기까지)는 scenes/part1.js (index.html)
   저장 지점 : 미션마다 (GAME.cp) · 제작용 바로 가기 atrox.html?s=cockpit(도킹) · board · lea · pass · core · hunt(미션 1) · engine(다 탄 큐브) · labcube(연구실) · reactor(점화) · blackout · battery · route · balloon · galley · blowout · stalk
   ============================================================ */
'use strict';
// 시신 : 자리 · 모델(a 벽에 기대 앉은 방호복 — 등이 모델의 −z · b · c 대원복 차림으로 쓰러진 몸) · 방향 · 애벌레(1 복도 · 2 기관실 — 4.43 : 다섯 가운데 셋만 시신에)
//   4.7 사용자 : 천에 덮여 있으면 안 된다 (덮어 줄 여유가 없었다) → 대원복(Tripo 비행복 모델)을 칠해 쓰러진 그대로 보이게 · 얼굴은 어둡게 · 돌려서
const BODIES=[[22,10.6,'b',1.57,1],[46,10.4,'c',1.9,1],[35.5,9.4,'a',0],[16.6,-3.2,'b',1],[29.4,5.2,'c',0],[41,3.6,'b',.5],[9,9.3,'a',0],[2,-1.2,'b',.8],[24,21,'c',2],[60.2,19.4,'b',2.3,2]];      // 5.6 : x 45 시신 다리가 복도 바닥 덕트(숨는 곳)를 뚫었다 → 복도를 따라 눕혀 x 46 으로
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
  stages:['cockpit','board','lea','pass','core','hunt','engine','labcube','reactor','blackout','battery','route','balloon','galley','blowout','isolate','wormhole','home','stalk'],
  // 시작 화면 : 변광성 곁에서 도는 죽은 1호를 밖에서 본다 (도킹 장면을 그대로 쓴다)
  async title(){ await FLIGHT.build(); const c=new THREE.Vector3(), G=FLIGHT.G; FLIGHT.rig.visible=false; const zf=FLIGHT.hb.min.z; let t=0; const lamp=new THREE.SpotLight(0xe8f0ff,1.1,260,.3,.7,1); WORLD.add(lamp,lamp.target);
    TICK.push(dt=>{ if(S.phase!=='title'){ lamp.intensity=0; return; } t+=dt; G.rotation.z+=dt*FLIGHT.W; c.set(62+Math.sin(t*.05)*8,14,zf-34); camera.position.copy(c); camera.lookAt(12,0,zf+58); lamp.position.copy(c); lamp.target.position.set(0,0,zf+30+Math.sin(t*.3)*24); }); },
  // [1호로 간다] : 지난 이야기 → 2부 제목 → 도킹 → 1호 에어록
  async begin(){ S.phase='cut'; document.body.classList.add('overfade'); await fade(true,1200); MUSIC.play('derelict',{fade:4}); prefetch(SHIP.list().map(l=>l[0]).concat('corpse_a','larva','beast')); SHIP.preload();      /* 4.41 : 지난 이야기(검은 글 화면) · 도킹 동안 1호 방들을 미리 풀고 셰이더까지 데워 둔다 — 2부로 나뉜 뒤 빠져 있어 1호에 들어갈 때 검은 화면이 길었다 */      // 도킹하는 동안 1호 안을 받아 둔다 (푸는 것은 들어갈 때)
    await this.recap([['2091년 3월 · NASA 존슨 우주 센터','목성 곁에 열린 웜홀. 그 너머의 별을 돌며 생명이 살 행성을 찾던 하위헌스 1호 — 대원 열두 명이 312일째 소식이 없다'],
      ['MAYDAY','일곱 달째, 1호 쪽에서 같은 조난 신호가 되풀이된다. 배 이름도 위치도 없이 — 그리고 신호 사이사이, 사람 목소리도 기계 소리도 아닌 18 헤르츠의 낮은 울림'],
      ['구조정 R-1 · 크리스','한 사람 · 동면 캡슐 하나 · 연료는 편도분. 돌아오려면 1호를 깨워 몰고 와야 한다. 구조정 AI VEGA 와 함께 — 그레이 국장은 권총을 쥐여 주었다'],
      ['넉 달의 동면, 목성','별의 시차로 웜홀까지의 거리를 재고 — 시공간에 뚫린 구멍을 건넜다'],
      ['외부 은하 NGC 3500','변광성의 밝기로 거리를 재어 100 pc 를 뛰었다. 소행성대에 부딪혀 우주 유영으로 배를 고치고'],
      ['변광성 S-09 곁 · 640 m','마침내 1호를 찾았다. 불빛도 대답도 없이 — 홀로 돌고 있다']]);
    await this.titleFx();
    document.body.classList.remove('overfade'); FLIGHT.rig.visible=true; return this.dock(); },
  async dock(){ SAVE.at('cockpit'); LOADING.show('1호 정보 받는 중'); await SHIP.preload(); LOADING.hide(); await FLIGHT.run(); await this.ship(); FLIGHT.free(); GUN.held.visible=true; HELMET.on(true); return this.board(); },      // 4.42 사용자 : 날아가는 동안 1호 방을 풀고 셰이더를 데우느라 도킹 고리로 갈 때 끊겼다 → 검은 화면(지난 이야기) 동안 끝낸다
  // 5.0 사용자 : 2부 제목 — MAYDAY 를 치고 THE ATROX 를 붉게 친 뒤, 그 글자에서 피가 흘러내리며 뜻(공포)이 떠오른다
  //   5.2 사용자 : 녹는 글자는 'AI 같다' → 진짜 피처럼 (bleed) · 뜻과 '공포' 는 오래 (3 → 7.5 초)
  titleFx(){ const e=document.createElement('div'); e.id='atx'; e.innerHTML='<p class="k">2부</p><h1><span class="m"></span><span class="a"></span></h1><p class="mean"><i>atrox</i> — 라틴어 · 끔찍한, 무시무시한</p><p class="fear">공포</p>'; document.body.appendChild(e);
    const type=async(el,t,ms)=>{ for(const ch of t){ const b=document.createElement('b'); b.textContent=ch===' '?' ':ch; el.appendChild(b); AUDIO.tone(1700+Math.random()*300,.02,'square',.02); await sleep(ms); } };
    return (async()=>{ requestAnimationFrame(()=>e.classList.add('on')); await sleep(700); await type(e.querySelector('.m'),'MAYDAY',110); await sleep(260); await type(e.querySelector('.a'),' THE ATROX',125); await sleep(600);
      const stop=this.bleed(e); AUDIO.tone(70,2.4,'sawtooth',.05,0,40); AUDIO.noise(2,.05,.3,400); await sleep(3000);
      e.classList.add('show'); STING(.45); await sleep(7500); e.classList.remove('on'); await sleep(1000); stop(); e.remove(); })(); },
  // 피 : 글자 아래 가장자리에 피가 고여 부풀었다가 → 멈칫멈칫 흘러내린다(끈적임 · 끝에 방울) → 몇 줄기는 방울이 떨어진다
  //   캔버스에 글자 · 줄기 · 방울을 그리고 SVG 필터로 한 덩어리 액체(goo) + 젖은 광택(specular) — 글자 모양은 DOM 글자 자리 그대로
  bleed(e){ const a=e.querySelector('.a'), bs=[...a.querySelectorAll('b')], r=a.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1), PAD=24, Wd=Math.round(r.width+PAD*2), H=Math.round(r.height+Math.min(330,innerHeight*.45)), rnd=Math.random;
    if(!document.getElementById('atxBlood')){ const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('width','0'); s.setAttribute('height','0'); s.style.position='absolute';
      s.innerHTML='<filter id="atxBlood" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="2.3" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="g"/><feGaussianBlur in="g" stdDeviation="2.2" result="h"/><feSpecularLighting in="h" surfaceScale="5" specularConstant="1.05" specularExponent="30" lighting-color="#ffe2e2" result="s"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting><feComposite in="s" in2="g" operator="in" result="si"/><feComposite in="g" in2="si" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0"/></filter>';
      document.body.appendChild(s); }
    const cv=document.createElement('canvas'); cv.className='blood'; cv.width=Wd*dpr; cv.height=H*dpr; Object.assign(cv.style,{left:(r.left-PAD)+'px',top:r.top+'px',width:Wd+'px',height:H+'px'}); e.appendChild(cv);
    const g=cv.getContext('2d'); g.scale(dpr,dpr); const cs=getComputedStyle(bs[bs.length-1]), font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily; g.font=font;
    const mm=g.measureText('M'), fs=parseFloat(cs.fontSize), asc=mm.fontBoundingBoxAscent||fs*.8, des=mm.fontBoundingBoxDescent||fs*.2;
    const gl=bs.filter(b=>b.textContent.trim()).map(b=>{ const q=b.getBoundingClientRect(); return {ch:b.textContent,x:q.left-r.left+PAD,y:q.top-r.top+(q.height-asc-des)/2+asc}; });
    const ink=(c,col)=>{ c.font=font; c.textBaseline='alphabetic'; c.fillStyle=col; gl.forEach(q=>c.fillText(q.ch,q.x,q.y)); };
    // 줄기가 나올 자리 : 칸마다 가장 아래 잉크 (글자의 밑 가장자리 — 피는 아래로 모인다)
    const o=document.createElement('canvas'); o.width=Wd; o.height=H; const oc=o.getContext('2d'); ink(oc,'#fff'); const px=oc.getImageData(0,0,Wd,H).data, edge=[];
    for(let x=PAD;x<Wd-PAD;x+=2) for(let y=H-1;y>0;y--) if(px[(y*Wd+x)*4+3]>140){ edge.push([x,y]); break; }
    const yb=Math.max(...edge.map(p=>p[1])), feet=edge.filter(p=>p[1]>=yb-fs*.16), NB=Math.max(9,Math.round(Wd/34)), src=[];      /* 글자 발치에서만 (T 가로대 밑에서 흘리면 덩어리가 진다) · 너비를 고르게 나눠 */
    for(let i=0;i<NB;i++){ const x0=PAD+(Wd-2*PAD)*i/NB, x1=PAD+(Wd-2*PAD)*(i+1)/NB, c=feet.filter(p=>p[0]>=x0&&p[0]<x1&&src.every(s=>Math.abs(s[0]-p[0])>9)); if(c.length&&rnd()<.85) src.push(c[rnd()*c.length|0]); }
    const k=Math.max(.8,fs/60), drips=src.map(([x,y],i)=>({x,y0:y-1,r0:(3.6+rnd()*4)*k,t0:.15+rnd()*3.4,sw:0,len:0,v:0,tv:0,nt:0,max:(30+Math.pow(rnd(),1.4)*(H-y-50))*(i%4===0?1:.75),wob:rnd()*6,drop:null,done:false}));
    const grad=g.createLinearGradient(0,0,0,r.height); grad.addColorStop(0,'#bd0b0b'); grad.addColorStop(1,'#7c0303');
    let T=0, last=performance.now(), live=true; cv.style.opacity='0'; requestAnimationFrame(()=>{ cv.style.opacity='1'; a.classList.add('wet'); });
    const step=now=>{ if(!live) return; const dt=Math.min(.05,(now-last)/1000); last=now; T+=dt; g.clearRect(0,0,Wd,H); ink(g,grad); g.fillStyle='#7c0202';
      for(const d of drips){ if(T<d.t0) continue;
        if(d.sw<1) d.sw=Math.min(1,d.sw+dt/(.7+d.r0*.12));      // 고여 부푼다
        else if(!d.done){ d.nt-=dt; if(d.nt<=0){ d.nt=.15+rnd()*.55; d.tv=rnd()<.3?0:(12+rnd()*68)*k*(1-.55*d.len/d.max); }      // 멈칫 · 주르륵 (끈적임)
          d.v+=(d.tv-d.v)*Math.min(1,dt*4); d.len=Math.min(d.max,d.len+d.v*dt);
          if(d.len>=d.max){ d.done=true; if(rnd()<.45){ d.drop={y:d.y0+d.r0*.6+d.len,vy:d.v,r:d.r0*.85}; d.len*=.97; } } }
        const b=d.r0*d.sw, ty=d.y0+b*.6+d.len, wx=y=>d.x+Math.sin(y/(17*k)+d.wob)*.9*k;
        g.beginPath(); g.ellipse(d.x,d.y0+b*.45,b*1.45,b*1.05,0,0,7); g.fill();      // 밑 가장자리에 고인 피
        if(d.len>.5){ const w0=d.r0*1.4, w1=d.r0*.85, N=10; g.beginPath(); for(let i=0;i<=N;i++){ const y=d.y0+(ty-d.y0)*i/N, w=w0+(w1-w0)*i/N; g.lineTo(wx(y)-w/2,y); } for(let i=N;i>=0;i--){ const y=d.y0+(ty-d.y0)*i/N, w=w0+(w1-w0)*i/N; g.lineTo(wx(y)+w/2,y); } g.fill();
          const br=d.r0*(.9+.3*Math.min(1,d.len/(40*k))); g.beginPath(); g.ellipse(wx(ty),ty,br,br*1.12,0,0,7); g.fill(); }      // 끝의 방울
        const q=d.drop; if(q){ q.vy+=1500*dt; q.y+=q.vy*dt; const st=Math.min(2.2,1+q.vy/900); g.beginPath(); g.ellipse(d.x,q.y,q.r/Math.sqrt(st),q.r*st,0,0,7); g.fill(); if(q.y>H+20){ d.drop=null; AUDIO.tone(700+rnd()*500,.05,'sine',.012,0,-300); } } }
      requestAnimationFrame(step); };
    requestAnimationFrame(step); return ()=>{ live=false; }; },
  // 지난 이야기 : 검은 화면에 한 장면씩 (화면을 누르거나 Space 로 건너뛴다)
  recap(list){ const e=document.createElement('div'); e.id='recap'; e.innerHTML='<p class="k">지난 이야기</p><h2></h2><p class="s"></p><button>건너뛰기</button>'; document.body.appendChild(e); requestAnimationFrame(()=>e.classList.add('on'));
    return new Promise(res=>{ let i=-1, tm=0, over=false; const end=()=>{ if(over) return; over=true; clearTimeout(tm); removeEventListener('keydown',kb); e.classList.remove('on'); setTimeout(()=>{ e.remove(); res(); },700); };
      const step=()=>{ clearTimeout(tm); if(over) return; if(++i>=list.length) return end(); e.classList.remove('show'); setTimeout(()=>{ if(over) return; e.querySelector('h2').textContent=list[i][0]; e.querySelector('.s').textContent=list[i][1]; e.classList.add('show'); },350); tm=setTimeout(step,2600+(list[i][0]+list[i][1]).length*75); };      // 4.42 : 글이 길면 그만큼 오래
      const kb=ev=>{ if(ev.code==='Space'||ev.code==='Enter') step(); }; addEventListener('keydown',kb); e.addEventListener('pointerdown',step); e.querySelector('button').addEventListener('pointerdown',ev=>{ ev.stopPropagation(); end(); }); step(); }); },
  // 바로 가기
  async jump(key){ const f=S.flags; S.phase='cut'; P.free=false;
    if(key==='cockpit') return this.dock();
    if(key==='survivor') key='lea';      // 4.33 : 동면 구역 C 의 생존자 장면은 없어졌다 → 레아를 찾는 탐색으로
    if(key==='wormhole') return A3.wormhole(); if(key==='home') return A3.home();      // 4.36 : 바깥 장면은 배를 싣지 않는다
    if(key==='power') key='engine';      // 4.43 : 배전반 단계는 없어졌다
    if(key==='bridge') key='route'; if(key==='lure') key='galley';      // 4.44 : 예전 단계 이름
    const iso=key==='isolate'; if(iso) key='blowout';      /* 5.5 : 격리 — 산소통을 달고 우주복을 입은 뒤(생명줄 고리부터) */
    const AT=['board','lea','pass','core','hunt','engine','labcube','reactor','blackout','battery','route','balloon','galley','blowout'], at=key==='stalk'?8:AT.indexOf(key);
    if(at>=1) Object.assign(f,{chip:true,lockSeen:true}); if(at>=2) Object.assign(f,{cryoOpen:true,leahFound:true,card:true}); if(at>=3) Object.assign(f,{swiped:true,bridgeOpen:true});
    if(at>=4) Object.assign(f,{coreIn:true,argo:true,login:true,vega:true}); if(at>=5) Object.assign(f,{engIn:true,engSeen:true});      // 4.34 : 중앙 컴퓨터
    if(at>=5) f.engOpen=true; if(at>=6) f.burnt=true; if(at>=7) Object.assign(f,{spare:true,cube:true,mods:['cube']}); if(at>=8) f.ignited=true;      // 5.0 : 다 탄 큐브 · 연구실 예비 큐브 · 점화
    await this.ship();
    if(key==='board') return this.board();
    fade(false,1200);
    if(key==='lea'){ warp(50.4,10.5,Math.PI/2); return this.explore(); }
    if(key==='pass'){ warp(4,10.5,Math.PI/2); return this.explore(); }
    if(key==='core'){ warp(0,6.4,0); S.phase='play'; P.free=true; return this.bridgeIn(); }
    if(key==='hunt'){ warp(4.2,10.5,-Math.PI/2); return this.mission(); }
    if(key==='engine'){ warp(56.3,10.5,-Math.PI/2); return this.mission(); }
    if(key==='labcube'){ warp(57.5,10.5,Math.PI/2); return this.mission(); }
    if(key==='reactor'){ warp(56.3,10.5,-Math.PI/2); return this.mission(); }
    Object.assign(f,{hunted:true}); LARVA.on=false; LARVA.hosts.forEach(h=>h.done=true);
    if(key==='stalk'){ warp(27,7,Math.PI); return this.sandbox(); }
    // 5.0 : 점화 뒤 (scenes/atrox4.js) — 단계마다 깃발 · 정전 뒤로는 어둠과 손전등
    const k2=AT.indexOf(key); if(k2>=9) Object.assign(f,{blackout:true,holoDead:true}); if(k2>=10) Object.assign(f,{battery:true,mods:['cube','battery']}); if(k2>=11) Object.assign(f,{routed:true,arrived:true}); if(k2>=12) f.balloon=true; if(k2>=13) f.tank=true; if(iso){ f.charged=true; HELMET.on(true); }
    if(k2>=9){ f.power=false; f.dark=true; LIGHTS.apply(); $('#torch').classList.add('deep'); GUN.setLamp(true); STORY.torch(1); } else { f.power=true; this.lightsOn(); }
    if(key==='blackout') warp(63.3,4.6,0); else if(key==='battery') warp(57,10.5,Math.PI/2); else if(key==='route'||key==='balloon') warp(0,5,Math.PI); else if(key==='blowout') warp(44,10.5,-Math.PI/2); else warp(-1,2,Math.PI/2);
    return A4.go(); },

  // 전력 복구 : 방 불빛 · 빛 띠 · 화면이 돌아온다 (손전등은 그대로 · 조금 약하게)
  lightsOn(){ ROOMS.power(); STORY.dark(false); $('#torch').classList.remove('deep'); $('#torch').classList.add('on'); STORY.torch(.5); SHIP.dim=.75; if(SHIP.hemi) SHIP.hemi.intensity=.38; },
  // 추격 시험 (?s=stalk · &vent 를 붙이면 처음부터 환풍구로) — 미션을 넣기 전의 빈 배에서 성체만 (scenes/stalk.js)
  async sandbox(){ S.phase='play'; P.free=true; goal('자유 탐색 — 성체가 찾아온다 (숨을 곳 : 옷장 · 침대 밑 · 화물 상자 · 동면 캡슐)'); this.save(27,7,Math.PI,async()=>STALK.reset(15));
    if(/[?&]vent/.test(location.search)) STALK.force='vent'; await STALK.start({first:12,onCatch:()=>this.died()}); },
  /* ---- 1호 불러오기 (어둠 · 시신 · 피) ---- */
  async ship({music=true}={}){ const f=S.flags; await SCENES.ship.enter(); if(music) MUSIC.play(f.engIn||f.hunted?'hunt':'derelict',{fade:3}); STORY.show('h1',true); ME.bar=true;      // 4.43 : 체력 막대
    // 4.34 : 불은 LIGHTS.apply (scenes/atrox2.js) — 비상등이 고장 난 건물처럼 깜빡이는 배(권총만) → 성체가 배전을 끊는다(손전등) → 원자로
    Object.entries(SHIP.doors).forEach(([k,d])=>{ if(!['airlock','bridge','cryo','engine'].includes(k)) d.open(); });      /* 5.0 사용자 : 기관실 문도 처음엔 닫혀 있다 (출입 인증 LIGHT — scenes/reactor.js) */      // 전력이 없어 문은 열린 채 — 4.33 : 에어록(VEGA 칩) · 함교(비상 봉쇄) · 동면 구역 C(방향 자물쇠)만 닫혀 있다 (scenes/atrox1.js)
    // 시신 · 피 (gore) : CCTV 영상(지난 일)을 볼 때는 감춘다 (scenes/atrox2.js CCTV)
    let w0=new Set(WORLD.children); STALK.stop(); STALK.b=null; await this.bodies(); this.gore=WORLD.children.filter(o=>!w0.has(o));
    BEAST.vents(); STALK.vents(); await HIDE.setup(); TICK.push(dt=>HIDE.tick(dt)); await GUN.hold(); ME.heal(); ME.onDeath=()=>this.died(); DREAD.on(); LIGHTS.apply();
    w0=new Set(WORLD.children); this.leah=await this.leahBody(24.5,-5.0); BLOOD.pool(24.5,-6.0,1.8); this.gore.push(...WORLD.children.filter(o=>!w0.has(o))); await ATROX.setup(); await CORE.setup(); await RX.setup(); await LARVA.warm();      // 레아는 동면 구역 C 바닥에 (애벌레 없음 — 4.33)
    // 어둠 속 소리 : 몇 초마다 어딘가에서 (가끔 머리 위 쿵)
    let t=6; TICK.push(dt=>{ if(S.phase!=='play') return; t-=dt; if(t<=0){ t=7+Math.random()*8; const mon=LARVA.on||f.hunted||f.ignited;      // 4.42 사용자 : 괴물 소리(울음 · 머리 위 쿵)는 괴물이 나온 뒤부터 — 그 전엔 배가 삐걱이는 소리만
      mon&&Math.random()<.45?GROWL(.035):mon&&Math.random()<.5?THUD(.1):SFX.play('creak',{vol:.45+Math.random()*.4,rate:.8+Math.random()*.3}); } });
    // 입김 : 차가운 배
    { let b=0; TICK.push(dt=>{ b-=dt; if(b<=0&&S.phase==='play'&&!f.power){ b=3+Math.random(); const p=camera.getWorldPosition(new THREE.Vector3()).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(.35)); p.y-=.12; breath(p); } }); } },
  // 시신 놓기 : 바닥에 피 웅덩이 · 애벌레 등록
  // 대원복 차림의 몸 : 반듯이(lie) 또는 엎드려(prone) · (x,z) 가 몸 한가운데 · ry 로 머리 쪽 · 칠한 재질은 모델마다 한 번만 만들어 같이 쓴다
  async crewBody(x,z,ry,n){ const [kind,pose]=CREW[n%CREW.length], p=await PEOPLE.spawn({kind,name:'',pose,at:{x,z,yaw:0},clip:false}); p.sleep=true; p.watch=false; p.solid=false; p.pick.visible=false;
    const up=pose==='lie', w=p.wrap; w.rotation.order='YXZ'; w.rotation.set(up?-Math.PI/2:Math.PI/2,ry,0);      // 반듯이 : 머리가 −z 쪽 · 엎드려 : +z 쪽 (그다음 ry 만큼 돈다)
    const k=up?-1:1, dx=Math.sin(ry)*k, dz=Math.cos(ry)*k; w.position.set(x-dx*.85,floorAt(x,z)+.13,z-dz*.85); w.updateMatrixWorld(true);
    const C=this._crewMat||(this._crewMat={}); if(!C[kind]){ WEAR.paint(p.g,CREW_WEAR); C[kind]=[]; p.g.traverse(o=>{ if(o.isMesh&&o.material!==PICK) C[kind].push(o.material); }); } else { let i=0; p.g.traverse(o=>{ if(o.isMesh&&o.material!==PICK) o.material=C[kind][i++]||o.material; }); }
    return p; },
  async bodies(){ const M={a:loadGLB('corpse_a').then(s=>{ WEAR.paint(s,WEARS.a); return s; })}; this.hosts=[]; this.lbod=[]; this._lv=false; this._d5=false; this._crewMat=null; let n=0;
    for(const [x0,z0,k,ry0,lv] of BODIES){ let ry=ry0, [x,z]=freeSpot(x0,z0,k==='a'?{r:.42,y1:.05,y2:1.15}:{r:.55,y1:.05});
      if(k!=='a') await this.crewBody(x,z,ry,n++); else { const src=await M[k], o=src.clone();
      if(k==='a'){ const w=HIDE.wall(x,z); if(w&&!SOLID.hit(w.x,w.z,.05,1.15,.26)){ x=w.x+Math.sin(w.yaw)*.42; z=w.z+Math.cos(w.yaw)*.42; ry=w.yaw; } }      // 벽 쪽 큰 배관에 등을 기댄다 (바닥 가의 붉은 관을 뚫지 않게 그만큼 앞으로)
      const bb=new THREE.Box3().setFromObject(o), sz=bb.getSize(new THREE.Vector3()), s=k==='a'?1:1.8/Math.max(sz.x,sz.z);
      o.scale.setScalar(s); o.rotation.y=ry; const g=new THREE.Group(); g.add(o); const c=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); o.position.x-=c.x; o.position.z-=c.z; o.position.y-=bb.min.y*s;
      g.position.set(x,0,z); WORLD.add(g); }
      BLOOD.pool(x+(Math.random()-.5)*.4,z+(Math.random()-.5)*.4,2.2+Math.random()*.8);
      // 어디서 끌려왔나 : 가장 멀리 트인 쪽으로 핏줄기 · 둘레에 찢긴 옷 조각
      { let best=0, ang=0; for(let i=0;i<12;i++){ const a=i/12*6.283+ry; let t=.6; while(t<5.5&&!SOLID.hit(x+Math.sin(a)*t,z+Math.cos(a)*t,.05,.6,.2)) t+=.25; if(t>best){ best=t; ang=a; } } if(best>1.4) BLOOD.trail(x+Math.sin(ang)*.3,z+Math.cos(ang)*.3,ang,Math.min(best-.3,3.2+Math.random()*1.6),.5+Math.random()*.25); }
      BLOOD.scraps(x,z,8,RAGS[k]);
      this.hosts.push({x,z}); if(lv) this.lbod.push({x,z,near:k==='a'?4.5:5.2,lv}); } },
  // 애벌레 — 복도 시신 둘 · 복도 덕트 하나(x 30) · 기관실 시신 하나 (5.0 : 연구실 쪽 셋은 예비 큐브를 찾으러 갈 때 — A4.labCube)
  larvae(){ const f=S.flags; if(this._lv) return; this._lv=true;
    if(!f.engIn){ this.lbod.filter(b=>b.lv===1).forEach(b=>LARVA.host(b)); const v=BEAST.VENTS.find(v=>v.x===30); LARVA.host({x:v.x,z:v.z,near:3.4,duct:{y:v.y,open:()=>BEAST.openVent(v)}}); }
    if(!f.burnt) this.lbod.filter(b=>b.lv===2).forEach(b=>LARVA.host(b)); },
  // 죽으면 : 마지막 저장 지점부터 — 몸(눈높이 · 걸음) · 손전등 · 숨기 · 애벌레 · 성체를 모두 처음 상태로 (4.18)
  async died(){ if(this.dying) return; this.dying=true; S.phase='cut'; P.free=false; HIDE.n++; camAnim=null; SCREAM(.5); await fade(true,1400);
    const c=this.cp||{x:50.43,z:7,yaw:Math.PI}; HIDE.reset(); ME.setCrouch(false); P.eye=1.66; P.speed=2.2; P.look=false; P.jump=false; FX.black(0); GUN.aimT=0; LARVA.back(c); FXEL('grabfx').classList.remove('on'); GUN.face(false);
    warp(c.x,c.z,c.yaw); ME.heal(); await LARVA.restore(c.lv);
    if(c.reset) await c.reset(); else if(STALK.on) STALK.reset(20);
    await sleep(500); camAnim=null; await fade(false,1200); toast('다시 — 마지막 저장 지점',2200); S.phase='play'; P.free=true; this.dying=false; },
  save(x,z,yaw,reset){ this.cp={x,z,yaw,reset,lv:LARVA.snap()}; },      /* 5.4 : 애벌레 상태도 함께 저장 → 죽으면 되돌린다 */

  /* ---- ② 1호 에어록 → 복도 ---- */
  async board(){ SAVE.at('board'); const f=S.flags; warp(50.43,6.6,Math.PI); P.eye=1.66; P.look=false; P.pinY=false; this.save(50.43,6.6,Math.PI); await fade(false,1800); S.phase='play'; P.free=true;
    // 우주복을 입고 건너왔다 (scenes/flight.js) : VEGA 가 1호 안의 공기를 재고 → 헬멧을 벗는다 (그제야 입김이 보인다)
    if(HELMET.is){ await TALK.say([VG('기압 정상. 산소 19 퍼센트. 독성 기체 없음. 숨 쉴 수 있습니다, 크리스.'),I('…믿는다, VEGA.')]); SFX.play('airlock',{vol:.5}); SFX.play('cloth'); HELMET.on(false); await sleep(1100); }
    // 4.36 사용자 : 에어록 단말에 칩을 옮겨 꽂던 단계는 없앴다 — 칩은 곧장 함교 중앙 컴퓨터에 꽂는다 (scenes/atrox2.js) · 에어록 안쪽 문은 VEGA 가 R-1 에서 연다
    if(!f.chip){ await TALK.say([I('…춥다. 입김이 나.'),I('불은… 켜져 있긴 한데. 계속 깜빡인다.'),VG('1호 주 전원은 꺼져 있습니다. 비상 전력으로 불만 겨우 들어와 있습니다.'),
        VG('출발 전에 뽑아 드린 제 코어 칩을 함교 중앙 컴퓨터에 꽂아 주십시오. 그러면 1호 전체를 볼 수 있습니다.'),VG('에어록 안쪽 문은 여기서 열어 드리겠습니다.')]);
      f.chip=true; await SHIP.doors.airlock.open();
      await TALK.say([{...VG('…1호 선체가 두꺼워서 무전이 곧—'),fx:()=>SFX.play('static',{vol:.8})},I('VEGA? …끊겼다.'),I('함교. 중앙 컴퓨터.')]); }
    f.cut=!f.vega;      // 4.42 : 여기서부터 중앙 컴퓨터에 칩을 꽂을 때까지 VEGA 는 말이 없다 (문 단말이 대신 — scenes/ship.js)
    return this.explore(); },
  // 4.33 사용자 : 2부 앞부분은 습격 없이 — 각 구역의 처참한 모습을 보며 1호에 무슨 일이 있었는지 알아 간다 (scenes/atrox1.js)
  //   함교 비상 봉쇄 → 선장 레아의 출입증 (어디 있는지는 알려 주지 않는다) → 동면 구역 C 방향 자물쇠 → 레아 → 출입증 → 함교 봉쇄 해제 → 함교 → (중간 지점) 애벌레
  async explore(){ const f=S.flags; S.phase='play'; P.free=true; this.save(P.x,P.z,P.yaw);
    STORY.once(45,9.7,3.2,()=>TALK.say([I('…사람이다. 아니, 사람이었던 것.')]));      // 4.42 사용자 : 들어와서 혼잣말은 이 한 줄만
    await ATROX.bridgeLock(); if(!f.card) await ATROX.findLea(); await ATROX.bridgeOpen(); return this.bridgeIn(); },
  // 함교에 들어서면 : 기록은 원자로를 살려야 열린다 → 시신 쪽 생체 반응 (중간 지점 — 애벌레 습격이 시작된다)
  async bridgeIn(){ const f=S.flags; goal('함교로 들어간다'); await until(()=>SHIP.zoneAt(P.x,P.z)==='bridge'&&S.phase==='play');
    if(!f.coreIn){ S.phase='cut'; P.free=false; goal(''); await TALK.say([I('…함교.'),I('왼쪽 벽 항법석 — 저게 중앙 컴퓨터다. VEGA 를 여기에.')]); S.phase='play'; P.free=true; }
    // 4.34 : 중앙 컴퓨터에 VEGA 칩 → ARGO 포맷 → 색 픽셀 로그인(HYHS) → 1호의 기록 · CCTV 영상 넷 → VEGA 전환 완료 (scenes/atrox2.js)
    if(!f.vega) await CORE.run();
    return this.mission(); },
  // 선장 출입증 : web/assets/card_leah.jpg (5.0 사용자 : 그린 카드가 너무 AI 같았다 → 실사 사진 · ElevenLabs gpt-image-2)
  // 레아의 몸 : 대원복(Tripo) 을 칠해 찢고 더럽힌다 · 바닥에 누워 (발이 남 · 머리가 북쪽 벽)
  async leahBody(lx,lz){ const le=await PEOPLE.spawn({kind:'maya',name:'레아',role:'1호 선장',pose:'lie',at:{x:lx,z:lz,yaw:0}}); le.watch=false; le.solid=false; le.sleep=true;
    le.wrap.rotation.set(-Math.PI/2,0,0); le.wrap.position.y=.1; le.wrap.updateMatrixWorld(true); le.wear=WEAR.paint(le.g,LEAH_WEAR); BLOOD.scraps(lx,lz-.9,7,[[.2,.21,.23],[.12,.13,.15]],1); return le; },
  // 가슴에서 애벌레 : 경련 · 피 · 붉은 섬광 → 내 쪽으로 뛰어든다
  async birth(le){ const w=le.wrap.position, chest=new THREE.Vector3(w.x,.3,w.z-1.25);
    let shake=true; const sh=()=>{ if(shake){ le.wrap.position.y=.1+Math.abs(Math.sin(S.t*31))*.05; le.wrap.rotation.y=Math.sin(S.t*27)*.05; } }; TICK.push(sh); AUDIO.noise(1.6,.12,0,500);
    await TALK.say([I('…몸이, 움직인다.')]);
    BLOOD.spray(chest,30,3); SFX.play('burst',{at:chest}); await sleep(500); BLOOD.spray(chest,40,3.6); AUDIO.noise(.6,.3,0,900); await sleep(400);
    const fl=new THREE.PointLight(0xff2010,8,6,1.6); fl.position.copy(chest); WORLD.add(fl); setTimeout(()=>WORLD.remove(fl),160);
    BLOOD.spray(chest,70,5); AUDIO.tone(1100,.5,'sawtooth',.07,0,700); STING(.8); FX.flash('#ff2010',300); FX.shake(.5,.05);
    shake=false; untick(sh); le.wrap.rotation.set(-Math.PI/2+.12,0,0); le.wrap.position.y=.1; le.wear&&le.wear.add([[.5,.68,.9,.11,'w'],[.5,.6,.85,.13,'b']]);
    const l=await LARVA.spawn(chest.x,chest.z,0); l.state='rise'; l.t=1.4; l.wrap.rotation.y=Math.atan2(P.x-chest.x,P.z-chest.z); l.wrap.position.y=.0;
    LARVA.hosts.push({x:chest.x,z:chest.z,done:true}); await sleep(900); return l; },
  leahDead(){ const lx=24.5, lz=-5.0; this.leahBody(lx,lz).then(le=>{ le.wear.add([[.5,.68,.9,.11,'w'],[.5,.6,.85,.13,'b']]); le.wrap.rotation.x=-Math.PI/2+.12; }); BLOOD.pool(lx,lz-1,2.2); S.flags.leahFound=true; },

  /* ---- ④ 미션 (5.0 사용자) : 기관실 문 → 원자로를 살피면 큐브가 다 탔다 → 연구실 예비 큐브 (남은 애벌레) → 점화 소켓 → 정전 (scenes/reactor.js · atrox4.js) ---- */
  //   애벌레는 미션을 하는 길에 시신 곁 · 덕트 밑에서 덮친다 · 죽으면 그 미션의 처음부터
  async mission(){ const f=S.flags, id=this.mid=(this.mid||0)+1, gone=()=>id!==this.mid; this.guard(); S.phase='play'; P.free=true; ME.bar=true; ME.show(); LARVA.on=true; LARVA.onKill=null; MUSIC.play('hunt',{fade:2}); this.larvae();
    if(!f.engIn){ SAVE.at('hunt'); this.save(4.2,10.5,-Math.PI/2); goal('미션 1 · 기관실 문을 연다 — 복도 동쪽 끝');
      if(!f.larvaTold){ f.larvaTold=true; S.phase='cut'; P.free=false; await TALK.say([VGC('크리스, 하나 알려 드립니다. 애벌레는 권총 세 발이면 죽습니다.'),VGC('시신 곁이나 덕트 밑을 지날 때 — 깨어나면 쏘십시오. 세 번 물리면 버티지 못합니다.')]); if(gone()) return; S.phase='play'; P.free=true; }
      /* 4.44 사용자 : 기관실 문은 처음부터 잠겨 있다 — 출입 인증 암호(LIGHT)가 열쇠 (scenes/reactor.js engDoor) */
      await until(()=>gone()||f.engOpen||(P.x>52.3&&S.phase==='play'&&!TALK.on)); if(gone()) return; if(!f.engOpen&&!f.engLock){ f.engLock=true; S.phase='cut'; P.free=false; await TALK.say([I('…잠겨 있다. 기관실 출입 인증 — 영문 다섯 글자.'),I('문 위에 화면, 문짝마다 포스터. …누가 일부러 붙여 둔 거야.')]); if(gone()) return; S.phase='play'; P.free=true; goal('미션 1 · 기관실 출입 인증 암호를 알아낸다 — 문 위 화면 · 문짝 포스터 둘'); }
      await until(()=>gone()||f.engIn||SHIP.zoneAt(P.x,P.z)==='engine'&&S.phase==='play'); if(gone()) return; f.engIn=true; }
    if(!f.burnt){ SAVE.at('engine'); this.save(56.3,10.5,-Math.PI/2);
      if(!f.engSeen){ f.engSeen=true; S.phase='cut'; P.free=false; goal(''); await TALK.say([I('…기관실. 원자로가 죽어 있다.'),VGC('원자로 받침 둘레에 장치가 셋 있습니다. 노심 점화 소켓부터 확인하십시오.')]); if(gone()) return; S.phase='play'; P.free=true; }
      goal('미션 2 · 원자로를 살핀다 — 원자로 받침 둘레의 노심 점화 소켓'); this.bt=id; await RX.burnt(); if(gone()) return; }
    if(!f.spare){ await A4.labCube(); if(gone()) return; }
    SAVE.at('reactor'); this.save(56.3,10.5,-Math.PI/2); LARVA.on=false;
    goal('미션 3 · 예비 큐브를 노심 점화 소켓에 넣고 점화한다 — 기관실 원자로'); await RX.ignite(); if(gone()) return;
    return A4.go(); },      // 점화 → 정전 → … (scenes/atrox4.js)
  /* 5.7 사용자 : 기관실 문이 열려 들어가도 열에 둘은 '미션 1'에 멈춰 있던 것 — 미션을 잇는 기다리기가 끊겨도 (대사 겹침 · 일 목록에서 빠짐)
     1 초마다 따로 본다 : 문이 열렸고 · 기관실 안에 서 있고 · 대사도 연출도 없는데 3 초째 미션 2 로 넘어가지 않으면 → 기관실에서부터 다시 잇는다 (앞의 것은 gone 으로 멈춘다) */
  guard(){ if(this._gd) return; let n=0; this._gd=setInterval(()=>{ const f=S.flags;
      /* 5.7 2차 : 연출(cut)에 9 초 · 대사에 30 초째 그대로면 다시 잇는다 · 미션 2 목표를 띄운 뒤 소켓 살피기가 안 걸린 것도 (bt) */
      const inEng=SHIP.zoneAt(P.x,P.z)==='engine', busy=this.dying||LARVA.grab||(typeof HIDE!=='undefined'&&(HIDE.in||HIDE.busy))||(typeof RX!=='undefined'&&RX._cd)||document.getElementById('sim');
      const pend=!!(SHIP.doors&&SHIP.doors.engine&&f.vega&&f.engOpen&&!f.burnt&&inEng&&!busy&&((!f.engIn||!f.engSeen)||this.bt!==this.mid));
      const idle=S.phase==='play'&&P.free&&!TALK.on&&!camAnim;
      n=pend?n+(idle?1:TALK.on?.1:.34):0; if(n<3) return; n=0; console.warn('미션 감시 : 기관실에 들어왔는데 미션 2 로 넘어가지 않아 다시 잇는다'); f.engIn=true; if(f.engSeen&&TALK.on) TALK.next(); this.mission(); },1000); },
};
// 입김 : 작은 흰 안개가 퍼지며 사라진다
function breath(p){ const t=BREATH_TEX(); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:.0})); sp.position.copy(p); sp.scale.setScalar(.15); WORLD.add(sp);
  let k=0; const f=dt=>{ k+=dt; sp.material.opacity=Math.sin(Math.min(1,k/1.6)*Math.PI)*.18; sp.scale.setScalar(.15+k*.25); sp.position.y+=dt*.05; if(k>1.6){ WORLD.remove(sp); untick(f); } }; TICK.push(f); }
const BREATH_TEX=()=>BREATH_TEX.t||(BREATH_TEX.t=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(230,236,245,.9)'); r.addColorStop(1,'rgba(230,236,245,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })());
