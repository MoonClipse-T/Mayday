/* ============================================================
   2부 첫머리 (4.33 사용자 · 2026-12-03) — 습격은 아직 없다. 어둠 속에서 1호에 무슨 일이 있었는지 본다
   ① 에어록 : VEGA 코어 칩을 1호 단말에 옮겨 꽂는다 → 비상 계통(문 잠금 · 단말 몇 개)만 산다 · 불은 그대로 꺼져 손전등이 비춘 곳만
   ② 함교 문 : 비상 봉쇄 — 선장 레아의 출입증이 필요하다 (어디 있는지는 알려 주지 않는다 · 시신마다 이름표)
   ③ 동면 구역 C 문 : 방향 자물쇠 — 문에 그린 성운 항로도(미로) · 왼쪽 경로 카드(현 위치 → 말머리 → 마귀할멈 → 장미) · 오른쪽 작은 포스터(DARK · EMISSION · REFLECTION · NEBULA)
        → 정답 ↑ → ↑ → ↓ ← (현 위치 → DN → RN → EN, 꺾는 곳 여섯) → 레아 (숨진 지 넉 달) → 옷 속 출입증
   ④ 함교 키패드에 출입증 → 비상 프로토콜 2차 암호 : 복도 맞은편 포스터 둘(세로 글줄) + 창 카드(위 · 아래 글자 사이 가려진 글자) → LIGHT
   ⑤ 함교 → (중간 지점) 애벌레 습격 → GAME.hunt
   ============================================================ */
'use strict';
const VG1=t=>({who:'VEGA',ch:'1호 비상 계통',kind:'vega',t});      // 칩을 옮긴 뒤의 VEGA (1호 안에서 말한다)
const ATROX={
  // 정답 · 자리
  MAZE:['U','R','U','R','D','L'], PASS:'LIGHT',
  // 에어록 단말 : 왼쪽 벽 (통로 폭 x 49.2 ~ 50.6) · 안쪽(+x)을 본다 / 복도 북쪽 벽면 z 9.3 · 남쪽 11.8 (문은 8.7 에 움푹)
  TERM:{x:49.21,y:1.32,z:7.65}, KEY:{x:1.25,y:1.35,z:9.34}, CRYO:27, DZ:8.7, WN:9.34, WS:11.78,
  CREW:['항법사 J. 카터','기관사 미하일 소콜로프','의무관 나오미 키무라','통신사 이준호','지질학자 R. 알바레스','조종사 토마스 하스','연구원 린 응우옌','기관 보조 박서윤','보안 담당 M. 오코예'],

  /* ---- 그림 ---- */
  cv(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; },
  img(f){ return this._im[f]||(this._im[f]=new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src='web/assets/'+f+'?v='+(window.V||''); })); }, _im:{},
  tex(c){ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; },
  // 벽에 붙인 판 : 손전등에 비춰야 보인다 (glow 면 스스로 빛나는 화면)
  wall(c,w,h,x,y,z,yaw,{glow=false}={}){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glow?new THREE.MeshBasicMaterial({map:this.tex(c),toneMapped:false}):new THREE.MeshStandardMaterial({map:this.tex(c),roughness:.85,metalness:0})); m.position.set(x,y,z); m.rotation.y=yaw; WORLD.add(m); return m; },
  // 그 자리의 실제 벽면 (복도 가운데 z 10.55 에서 dir 쪽으로 광선 — 맵 메시만) : 판의 위 · 가운데 · 아래 중 가장 복도 쪽 면 + 1.5 cm
  surf(x,y,h,dir){ const rc=this._rc||(this._rc=new THREE.Raycaster()), ms=this._ms||(this._ms=(()=>{ const a=[]; WORLD.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||o.material===PICK) return; for(let q=o;q;q=q.parent) if(/^LV_/.test(q.name)){ a.push(o); break; } }); return a; })());
    let best=dir<0?-1e9:1e9; for(const dy of [-h*.45,0,h*.45]) for(const dx of [-.12,0,.12]){ rc.set(new THREE.Vector3(x+dx,y+dy,10.55),new THREE.Vector3(0,0,dir)); rc.far=3; const hit=rc.intersectObjects(ms,false)[0]; if(hit) best=dir<0?Math.max(best,hit.point.z):Math.min(best,hit.point.z); }
    return Math.abs(best)>1e8?(dir<0?this.WN:this.WS):best-dir*.015; },
  pick(x,y,z,w=.6,h=.7,d=.35){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),PICK); m.position.set(x,y,z); WORLD.add(m); return m; },
  font:(w,s)=>`${w} ${s}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`,
  // 커버 자르기
  cover(g,im,x,y,w,h){ if(!im){ g.fillStyle='#111'; g.fillRect(x,y,w,h); return; } const k=Math.max(w/im.width,h/im.height), sw=w/k, sh=h/k; g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h); },

  // 성운 항로도 (문에 그린 미로) : 격자 9×9 · 통로 · 기호(DN 암흑 · EN 방출 · RN 반사) — 정답 길 하나 + 막다른 길 · 미끼 기호
  EDGES:[[1,8,1,5],[1,5,3,5],[3,5,3,2],[3,2,7,2],[7,2,7,6],[7,6,5,6],      // 정답 : ↑ → ↑ → ↓ ←
    [1,5,1,1],[1,5,0,5],[1,8,4,8],[3,2,3,0],[3,0,6,0],[5,2,5,3],[7,6,8,6],[8,6,8,8]],
  NODES:[[3,2,'DN'],[7,6,'RN'],[5,6,'EN'],[1,1,'EN'],[4,8,'DN'],[6,0,'RN']],
  mazeCV(){ const S=1024, c=this.cv(S,S), g=c.getContext('2d'), M=118, st=(S-2*M)/8, X=i=>M+i*st, Y=j=>M+24+j*st*.96;
    g.fillStyle='#0b1218'; g.fillRect(0,0,S,S); g.strokeStyle='#2c4250'; g.lineWidth=8; g.strokeRect(16,16,S-32,S-32);
    g.fillStyle='#9fd8ff'; g.font=this.font(700,40); g.textAlign='left'; g.fillText('HUY-1 · 성운 항로도',44,74); g.font=this.font(500,24); g.fillStyle='#5f8aa0'; g.fillText('NEBULA ROUTE MAP',44,106);
    g.fillStyle='#1c2a33'; for(let i=0;i<=8;i++) for(let j=0;j<=8;j++){ g.beginPath(); g.arc(X(i),Y(j),3,0,7); g.fill(); }
    g.lineCap='round'; g.lineJoin='round';
    for(const [w,col] of [[58,'#22394a'],[40,'#7fb3c9']]){ g.lineWidth=w; g.strokeStyle=col; for(const [a,b,c2,d] of this.EDGES){ g.beginPath(); g.moveTo(X(a),Y(b)); g.lineTo(X(c2),Y(d)); g.stroke(); } }
    g.textAlign='center'; g.textBaseline='middle';
    for(const [i,j,k] of this.NODES){ g.fillStyle='#0b1218'; g.beginPath(); g.arc(X(i),Y(j),40,0,7); g.fill(); g.lineWidth=5; g.strokeStyle='#e9f6ff'; g.stroke(); g.fillStyle='#fff'; g.font=this.font(800,30); g.fillText(k,X(i),Y(j)+2); }
    // 현 위치 : 붉은 핀
    const sx=X(1), sy=Y(8); g.fillStyle='#ff3b30'; g.beginPath(); g.arc(sx,sy-40,26,Math.PI*.85,Math.PI*.15); g.lineTo(sx,sy-2); g.closePath(); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(sx,sy-42,10,0,7); g.fill();
    g.fillStyle='#ffd4cf'; g.font=this.font(800,26); g.fillText('현 위치',sx,sy+40);
    return c; },
  // 경로 카드 : 위에서부터 현 위치 → 말머리 성운 → 마귀할멈 성운 → 장미 성운 (사진)
  async clueCV(){ const [h,w,r]=await Promise.all(['neb_horse.jpg','neb_witch.jpg','neb_rosette.jpg'].map(f=>this.img(f))), W=640, H=1190, c=this.cv(W,H), g=c.getContext('2d');
    g.fillStyle='#ece6d8'; g.fillRect(0,0,W,H); g.strokeStyle='#2a2f3a'; g.lineWidth=6; g.strokeRect(12,12,W-24,H-24);
    g.fillStyle='#2a2f3a'; g.textAlign='center'; g.textBaseline='middle'; g.font=this.font(800,40); g.fillText('경로 카드',W/2,62);
    let y=104; const arrow=()=>{ g.fillStyle='#c8382a'; g.beginPath(); g.moveTo(W/2-24,y+8); g.lineTo(W/2+24,y+8); g.lineTo(W/2,y+42); g.closePath(); g.fill(); y+=54; };
    g.fillStyle='#2a2f3a'; g.fillRect(150,y,W-300,104); g.fillStyle='#ff3b30'; g.beginPath(); g.arc(230,y+44,22,Math.PI*.85,Math.PI*.15); g.lineTo(230,y+84); g.closePath(); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(230,y+42,8,0,7); g.fill();
    g.fillStyle='#fff'; g.font=this.font(800,38); g.fillText('현 위치',W/2+40,y+52); y+=116; arrow();
    for(const [im,nm] of [[h,'말머리 성운'],[w,'마귀할멈 성운'],[r,'장미 성운']]){ this.cover(g,im,90,y,W-180,190); g.strokeStyle='#2a2f3a'; g.lineWidth=4; g.strokeRect(90,y,W-180,190); g.fillStyle='#2a2f3a'; g.font=this.font(700,30); g.fillText(nm,W/2,y+218); y+=244; if(nm!=='장미 성운') arrow(); }
    g.fillStyle='#7a7468'; g.font=this.font(400,16); g.fillText('사진 : 말머리 Gianni Lacroce (CC0) · 마귀할멈 Zdeněk Bardon/ESO (CC BY 4.0)',W/2,H-58); g.fillText('장미 N.A.Sharp/NOIRLab (CC BY 4.0)',W/2,H-34);
    return c; },
  // 작은 포스터 : 기호 풀이
  legendCV(){ const W=700, H=520, c=this.cv(W,H), g=c.getContext('2d'); g.fillStyle='#f2efe6'; g.fillRect(0,0,W,H); g.fillStyle='#1c2a44'; g.fillRect(0,0,W,92);
    g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'; g.font=this.font(800,40); g.fillText('우주 낱말 · SPACE WORDS',W/2,48);
    const L=[['암흑','DARK'],['방출','EMISSION'],['반사','REFLECTION'],['성운','NEBULA']]; L.forEach(([a,b],i)=>{ const y=150+i*96; g.fillStyle='#1c2a44'; g.font=this.font(800,46); g.textAlign='right'; g.fillText(a,250,y); g.fillStyle='#c8382a'; g.textAlign='center'; g.fillText('=',300,y); g.fillStyle='#1c2a44'; g.textAlign='left'; g.font=this.font(800,46); g.fillText(b,345,y); });
    return c; },
  // 방향 자물쇠 (문 옆 벽)
  lockCV(){ const W=256, H=384, c=this.cv(W,H), g=c.getContext('2d'); g.fillStyle='#2b3138'; g.fillRect(0,0,W,H); g.strokeStyle='#59636d'; g.lineWidth=8; g.strokeRect(6,6,W-12,H-12);
    g.fillStyle='#c9d2da'; g.textAlign='center'; g.textBaseline='middle'; g.font=this.font(800,26); g.fillText('DIRECTION',W/2,40); g.fillText('LOCK',W/2,72);
    for(let i=0;i<6;i++){ g.fillStyle='#0b1218'; g.fillRect(24+i*36,100,30,34); }
    const btn=(x,y,a)=>{ g.fillStyle='#4a535c'; g.beginPath(); g.arc(x,y,30,0,7); g.fill(); g.fillStyle='#e9eef2'; g.save(); g.translate(x,y); g.rotate(a); g.beginPath(); g.moveTo(0,-14); g.lineTo(12,8); g.lineTo(-12,8); g.closePath(); g.fill(); g.restore(); };
    btn(W/2,190,0); btn(W/2-70,258,-Math.PI/2); btn(W/2+70,258,Math.PI/2); btn(W/2,326,Math.PI); return c; },
  // 함교 키패드 화면
  keyCV(state){ const c=this._kc||(this._kc=this.cv(384,512)), g=c.getContext('2d'), col={lock:'#ff4a3a',two:'#ffb23a',ok:'#58d68d'}[state];
    g.fillStyle='#05080a'; g.fillRect(0,0,384,512); g.strokeStyle=col; g.lineWidth=8; g.strokeRect(10,10,364,492); g.fillStyle=col; g.textAlign='center'; g.textBaseline='middle';
    g.font=this.font(800,30); g.fillText('함교 · BRIDGE',192,62);
    if(state==='lock'){ g.font=this.font(800,34); g.fillText('EMERGENCY',192,160); g.fillText('LOCKDOWN',192,200); g.font=this.font(700,30); g.fillText('비상 봉쇄',192,256); g.font=this.font(500,24); g.fillStyle='#ffd2cc'; g.fillText('선장 출입증을',192,330); g.fillText('대십시오',192,364); }
    if(state==='two'){ g.font=this.font(800,32); g.fillText('인증 1 / 2',192,160); g.font=this.font(700,26); g.fillText('비상 프로토콜',192,222); g.fillText('2차 암호',192,258); g.font=this.font(500,24); g.fillStyle='#ffe6bf'; g.fillText('영문 다섯 글자',192,330); }
    if(state==='ok'){ g.font=this.font(800,40); g.fillText('UNLOCKED',192,220); g.font=this.font(700,30); g.fillText('봉쇄 해제',192,280); }
    if(this._km) this._km.material.map.needsUpdate=true; return c; },
  // 포스터 (세로 글줄 · 띠 제목 · 은하 사진 · 아래 글)
  STRIPS:{a:'BEYOND THE EDGE OF THE GALAXY',b:'WE SHINE IN THE DARK'},
  async posterCV(k){ const im=await this.img(k==='a'?'gal_m51.jpg':'gal_sombrero.jpg'), W=600, H=900, c=this.cv(W,H), g=c.getContext('2d'), s=this.STRIPS[k];
    g.fillStyle='#000'; g.fillRect(0,0,W,H); this.cover(g,im,70,0,W-70,H);
    const gr=g.createLinearGradient(0,H*.6,0,H); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.85)'); g.fillStyle=gr; g.fillRect(70,H*.6,W-70,H*.4);
    // 세로 글줄 : 칸마다 한 글자 · 띄어쓰기는 검은 칸
    const n=s.length, ch=(H-8)/n; g.textAlign='center'; g.textBaseline='middle';
    for(let i=0;i<n;i++){ const y=4+i*ch, l=s[i]; if(l===' '){ g.fillStyle='#000'; g.fillRect(8,y+1,54,ch-2); g.strokeStyle='#fff'; g.lineWidth=2; g.strokeRect(8,y+1,54,ch-2); continue; }
      g.fillStyle='#fff'; g.fillRect(8,y+1,54,ch-2); g.fillStyle='#000'; g.font=this.font(900,Math.min(40,ch*.86)); g.fillText(l,35,y+ch/2+1); }
    // 띠 제목
    const rb=k==='a'?'WHIRLPOOL':'SOMBRERO'; g.fillStyle='rgba(0,0,0,.88)'; g.beginPath(); g.moveTo(96,0); g.lineTo(156,0); g.lineTo(156,rb.length*40+70); g.lineTo(126,rb.length*40+110); g.lineTo(96,rb.length*40+70); g.closePath(); g.fill();
    g.fillStyle='#fff'; g.font=this.font(800,30); [...rb].forEach((l,i)=>g.fillText(l,126,34+i*40)); g.fillText('✦',126,rb.length*40+56);
    // 아래 글
    g.textAlign='left'; g.font=this.font(800,38); const sub=k==='a'?[['은하의 끝에서 ','#fff'],['다시 만나자','#ff4fa8']]:[['어둠 속에서도 ','#fff'],['우리는 빛난다','#ff4fa8']];
    let x=96; g.lineWidth=6; g.strokeStyle='#000'; for(const [t,col] of sub){ g.strokeText(t,x,H-70); g.fillStyle=col; g.fillText(t,x,H-70); x+=g.measureText(t).width; }
    g.fillStyle='rgba(255,255,255,.55)'; g.font=this.font(400,14); g.fillText(k==='a'?'M51 · NASA, ESA, S. Beckwith (STScI), Hubble Heritage Team':'M104 · NASA, ESA, Hubble Heritage Team (STScI/AURA)',96,H-22);
    return c; },
  // 창 카드 (2차 암호 화면) : 칸마다 [위 글자 · 번호 · 아래 글자] — 포스터 글줄에서 위 · 아래가 같은 곳을 찾으면 가운데(번호 자리)가 그 번째 글자
  WIN:[['A','A',''],['H','N',''],['D','E','#ffc400'],['S','I',''],[' ','H','#ff3b30']],
  winCV(){ const W=900, H=380, c=this.cv(W,H), g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,W,H); g.textAlign='center'; g.textBaseline='middle';
    this.WIN.forEach(([a,b,fr],i)=>{ const x=60+i*165, cw=120, cell=(y,t,inv)=>{ g.fillStyle=inv||t===' '?'#000':'#fff'; g.fillRect(x,y,cw,96); g.strokeStyle='#000'; g.lineWidth=3; g.strokeRect(x,y,cw,96); if(t!==' '){ g.fillStyle=inv?'#fff':'#000'; g.font=this.font(900,64); g.fillText(t,x+cw/2,y+52); } };
      cell(34,a); g.fillStyle=fr?'#000':'#fff'; g.fillRect(x,142,cw,96); g.fillStyle=fr?'#fff':'#000'; g.font=this.font(900,64); g.fillText(String(i+1),x+cw/2,194); cell(250,b);
      if(fr){ g.strokeStyle=fr; g.lineWidth=12; g.strokeRect(x-10,24,cw+20,332); } });
    return c; },

  /* ---- 1호를 불러온 뒤 : 잠긴 문 · 벽의 판 · 이름표 ---- */
  async setup(){ const f=S.flags, D=SHIP.doors, Z=this.DZ; this._ms=null;
    SHIP.lock.airlock=()=>f.chip?null:'문 제어가 잠겨 있다. 옆 단말이 응답하지 않는다.';
    SHIP.lock.bridge=()=>f.bridgeOpen?null:'비상 봉쇄 중입니다. 선장 출입증이 있어야 열립니다.';
    SHIP.lock.cryo=()=>f.cryoOpen?null:'잠겨 있습니다.';
    // ① 에어록 단말
    { const t=this.TERM, c=this.cv(256,320), g=c.getContext('2d'); g.fillStyle='#05080a'; g.fillRect(0,0,256,320); g.strokeStyle='#3a4650'; g.lineWidth=10; g.strokeRect(5,5,246,310); g.fillStyle=f.chip?'#58d68d':'#3a4650'; g.textAlign='center'; g.font=this.font(800,26); g.fillText(f.chip?'VEGA · 접속':'NO POWER',128,120); g.fillStyle='#1b232a'; g.fillRect(84,220,88,34); g.fillStyle='#c9a227'; g.fillRect(96,232,64,10);
      const box=new THREE.Mesh(new THREE.BoxGeometry(.4,.52,.08),new THREE.MeshStandardMaterial({color:0x3c444c,metalness:.5,roughness:.5})); box.rotation.y=Math.PI/2; box.position.set(t.x-.03,t.y,t.z); WORLD.add(box);
      this.termScr=this.wall(c,.34,.42,t.x+.015,t.y,t.z,Math.PI/2,{glow:f.chip}); this.termC=c; this.termPick=this.pick(t.x+.2,t.y,t.z,.35,.7,.6); }
    // ② 함교 키패드
    { const k=this.KEY; k.z=this.surf(k.x,k.y,.46,-1)+.03; const box=new THREE.Mesh(new THREE.BoxGeometry(.34,.46,.06),new THREE.MeshStandardMaterial({color:0x2e353c,metalness:.5,roughness:.5})); box.position.set(k.x,k.y,k.z-.02); WORLD.add(box);
      this._km=this.wall(this.keyCV(f.bridgeOpen?'ok':f.card?'two':'lock'),.27,.36,k.x,k.y,k.z+.015,0,{glow:true}); this.keyPick=this.pick(k.x,k.y,k.z+.2,.6,.7,.4);
      this.keyIt=interact(this.keyPick,f.card?'출입증을 댄다 · 함교 키패드':'살펴본다 · 함교 키패드',async()=>{ if(this._kb) return; this._kb=true;
        try{ if(!f.card){ AUDIO.tone(180,.25,'square',.04); await this.view('함교 키패드',this.keyCV('lock'),'함교 문 옆');
            if(!f.lockSeen){ S.phase='cut'; P.free=false; await TALK.say([I('비상 봉쇄… 선장 출입증이 있어야 풀린다.'),I('선장… 레아. 어디 있는 거지.')]); f.lockSeen=true; SAVE.at('lea'); S.phase='play'; P.free=true; } }
          else await this.pass(); } finally{ this._kb=false; } },{range:2.4,enabled:()=>!f.bridgeOpen}); }
    // ③ 동면 구역 C 문 : 미로 지도(문짝 두 장에 반씩) · 경로 카드 · 작은 포스터 · 방향 자물쇠
    { const d=D.cryo, mz=this.tex(this.mazeCV()); d.updateMatrixWorld(true); const leaves=d.children.filter(o=>o.isGroup&&Math.abs(Math.abs(o.position.x)-1.7/4)<.01);
      leaves.forEach(l=>{ const s=Math.sign(l.position.x), t=mz.clone(); t.needsUpdate=true; t.repeat.set(.5,1); t.offset.set(s>0?0:.5,0); const m=new THREE.Mesh(new THREE.PlaneGeometry(.84,1.5),new THREE.MeshStandardMaterial({map:t,roughness:.8})); m.position.set(0,1.28,-.046); m.rotation.y=Math.PI; l.add(m); });
      // 문은 깊이 1.2 m 홈 안 · 홈 양쪽 기둥(x 26 · 28)이 튀어나와 있다 → 판은 기둥 바깥 벽에 (복도에서 문을 보면 셋이 함께 보이게)
      const x=this.CRYO, cx=x-2.05, rx=x+2.05, wc=this.surf(cx,1.45,.7,-1), wl=this.surf(rx,1.78,.37,-1), wk=this.surf(rx,1.12,.33,-1)+.01; this.wall(await this.clueCV(),.4,.74,cx,1.45,wc,0); this.wall(this.legendCV(),.5,.37,rx,1.78,wl,0); this.wall(this.lockCV(),.22,.33,rx,1.12,wk,0);
      this.cluePick=this.pick(cx,1.45,wc+.18,.55,.85,.35); this.legPick=this.pick(rx,1.8,wl+.18,.6,.45,.35); this.lockPick=this.pick(rx,1.1,wk+.2,.45,.45,.4); }
    // ④ 복도 맞은편 포스터 둘 (함교 문 앞)
    { const za=this.surf(-1.0,1.55,.93,1), zb=this.surf(1.0,1.55,.93,1); this.wall(await this.posterCV('a'),.62,.93,-1.0,1.55,za,Math.PI); this.wall(await this.posterCV('b'),.62,.93,1.0,1.55,zb,Math.PI); this.posPick=[this.pick(-1.0,1.55,za-.2,.7,1,.35),this.pick(1.0,1.55,zb-.2,.7,1,.35)]; }
    // 시신마다 이름표 (레아가 아니다) — 애벌레가 깨어나기 전까지
    (GAME.hosts||[]).forEach((h,i)=>{ const nm=this.CREW[i%this.CREW.length], p=this.pick(h.x,.5,h.z,1.1,1,1.1); interact(p,'살펴본다 · 쓰러진 대원',()=>{ toast('이름표 — '+nm+'. …레아가 아니다.',2600); },{range:2.6,enabled:()=>!LARVA.on}); });
    // 문 그림을 보는 것은 문(복도 쪽)을 눌러서
    const it=INTER.find(i=>i.name==='문 · 동면 구역 C'); if(it){ const fn=it.fn; it.name='살펴본다 · 동면 구역 C 문'; it.fn=()=>f.cryoOpen?fn():this.view('동면 구역 C 문',this.mazeCV(),'문짝 가득 그려진 지도'); }
    interact(this.cluePick,'본다 · 경로 카드',async()=>this.view('경로 카드',await this.clueCV(),'문 왼쪽 벽에 붙은 카드'),{range:2.6});
    interact(this.legPick,'본다 · 작은 포스터',()=>this.view('작은 포스터',this.legendCV(),'문 오른쪽 벽'),{range:2.6});
    interact(this.lockPick,'방향 자물쇠',()=>this.dirLock(),{range:2.4,enabled:()=>!f.cryoOpen});
    this.posPick.forEach((p,i)=>interact(p,'본다 · 포스터',async()=>this.view('포스터',await this.posterCV(i?'b':'a'),'함교 문 맞은편 벽'),{range:2.8}));
    // 문 상태
    if(f.chip) D.airlock.open(); if(f.cryoOpen) D.cryo.open(); if(f.bridgeOpen) D.bridge.open();
    STORY.once(27,10.3,2.6,()=>{ if(!f.cryoOpen) TALK.say([I('…이 문만 잠겨 있다. 문에 지도가 그려져 있어.')]); }); },
  // 크게 보기 (문서 창)
  view(t,c,dt){ if(this._v) return; this._v=true; return doc(t,'<img src="'+c.toDataURL('image/jpeg',.9)+'" class="atv">',dt).finally(()=>this._v=false); },

  /* ---- ① VEGA 칩 ---- */
  async chip(){ const f=S.flags, t=this.TERM; goal('VEGA 칩을 1호 단말에 꽂는다 — 에어록 문 옆');
    await new Promise(res=>interact(this.termPick,'꽂는다 · VEGA 코어 칩',async()=>{ if(f.chip) return; f.chip=true; S.phase='cut'; P.free=false; goal('');
      await camTo({x:t.x+.85,z:t.z-.1,yaw:yawTo(t.x,t.z),pitch:-.1,eye:1.55},.8); const h=HANDS.make('R','pinch'), p=new THREE.Vector3(t.x+.04,t.y-.12,t.z);
      await HANDS.enter(h,WORLD,p.clone().add(new THREE.Vector3(.22,-.05,0)),new THREE.Vector3(0,1,0),.6); await HANDS.to(h,p,new THREE.Vector3(0,1,0),.35); AUDIO.tone(1500,.04,'square',.05); AUDIO.noise(.12,.12,0,2400); await sleep(250); HANDS.pose(h,'open',.15); await HANDS.exit(h,.45);
      AUDIO.tone(220,.6,'sine',.05,0,600); await sleep(500); const g=this.termC.getContext('2d'); g.fillStyle='#05080a'; g.fillRect(10,10,236,300); g.fillStyle='#58d68d'; g.textAlign='center'; g.font=this.font(800,26); g.fillText('VEGA · 접속',128,120); g.font=this.font(500,18); g.fillText('1호 비상 계통',128,160);
      this.termScr.material=new THREE.MeshBasicMaterial({map:this.tex(this.termC),toneMapped:false}); AUDIO.tone(660,.08,'square',.04); AUDIO.tone(990,.12,'square',.04,.1);
      await TALK.say([VG1('…1호 비상 계통입니다. 에어록 문을 엽니다.')]); await SHIP.doors.airlock.open();
      await TALK.say([VG1('이 단말로는 문 몇 개가 전부입니다. 1호의 기록과 항법은 함교 중앙 컴퓨터에 있습니다.'),VG1('칩을 다시 뽑아 가십시오. 중앙 컴퓨터에 꽂으면, 그때 1호 전체를 볼 수 있습니다.')]);
      // 4.34 : 칩을 다시 뽑는다 (함교 중앙 컴퓨터에 꽂을 것 — scenes/atrox2.js) · VEGA 는 그때까지 이 배 안에서 말하지 못한다
      { const h2=HANDS.make('R','pinch'); await HANDS.enter(h2,WORLD,p.clone().add(new THREE.Vector3(.22,-.05,0)),new THREE.Vector3(0,1,0),.5); await HANDS.to(h2,p,new THREE.Vector3(0,1,0),.3); AUDIO.tone(900,.05,'square',.04); await HANDS.to(h2,p.clone().add(new THREE.Vector3(.2,-.04,0)),new THREE.Vector3(0,1,0),.35); await HANDS.exit(h2,.4); }
      g.fillStyle='#05080a'; g.fillRect(10,10,236,300); g.fillStyle='#ffb347'; g.font=this.font(800,24); g.fillText('코어 분리됨',128,120); g.font=this.font(500,18); g.fillText('문 제어 · 수동',128,160); this.termScr.material.map.needsUpdate=true;
      await TALK.say([{...VG('…R-1 무전으로 돌아갑니다. 1호 선체가 두꺼워서 곧—'),fx:()=>AUDIO.noise(1.8,.08,0,2600)},I('VEGA? …끊겼다.'),I('함교. 중앙 컴퓨터.')]);
      S.phase='play'; P.free=true; res(); },{range:2.4})); },

  /* ---- ② 함교 문 키패드 : 처음엔 비상 봉쇄 ---- */
  bridgeLock(){ const f=S.flags; if(f.lockSeen) return Promise.resolve(); goal('함교로 — 1호의 기록은 함교에 있다'); return until(()=>f.lockSeen); },

  /* ---- ③ 방향 자물쇠 ---- */
  async dirLock(){ const f=S.flags; if(f.cryoOpen||this._dl) return; this._dl=true; S.phase='cut'; P.free=false;
    const ok=await dirPad({hd:'동면 구역 C · 방향 자물쇠',html:'<p class="note">여섯 번 — 방향을 차례로 누른다</p>',answer:this.MAZE});
    this._dl=false; if(ok){ f.cryoOpen=true; AUDIO.tone(520,.1,'square',.05); AUDIO.tone(780,.14,'square',.05,.12); await SHIP.doors.cryo.open(); SAVE.at('lea'); }
    S.phase='play'; P.free=true; },

  /* ---- ③ 레아 : 숨진 지 넉 달 · 옷 속 출입증 ---- */
  async findLea(){ const f=S.flags, lx=24.5, lz=-5.0, le=GAME.leah; goal('선장 레아의 출입증을 찾는다');
    await new Promise(res=>interact(le.pick,'살펴본다 · 쓰러진 대원',()=>{ if(f.leahFound) return; f.leahFound=true; res(); },{range:3.2,enabled:()=>!f.leahFound}));
    S.phase='cut'; P.free=false; await camTo({x:lx+.9,z:lz-.6,yaw:yawTo(lx,lz-1.3),pitch:-.75,eye:1.55},1); P.look=true;
    await TALK.say([I('…대원복 가슴에 선장 표식. 레아. 1호 선장.'),I('차갑다. 숨진 지… 몇 달은 됐어.'),I('그럼 그동안 MAYDAY 를 보낸 건, 누구지.'),I('…함교. 기록이 남아 있을 거야.')]);
    S.phase='play'; P.free=true; P.look=false; goal('레아의 옷 안을 살펴본다');
    await new Promise(res=>interact(le.pick,'옷 안을 뒤진다 · 레아',()=>{ if(f.card) return; f.card=true; res(); },{range:3.2,enabled:()=>f.leahFound&&!f.card}));
    S.phase='cut'; P.free=false; await camTo({x:lx+.8,z:lz-.8,yaw:yawTo(lx,lz-1.2),pitch:-.85,eye:1.3},.7);
    const h=HANDS.make('R','open'), p=new THREE.Vector3(lx+.05,.32,lz-1.15); await HANDS.enter(h,WORLD,p.clone().add(new THREE.Vector3(.2,.15,0)),new THREE.Vector3(0,0,-1),.6); SFX.play('cloth',{vol:.5}); await HANDS.to(h,p,new THREE.Vector3(0,0,-1),.4); HANDS.pose(h,'grip',.2); await sleep(500); SFX.play('cloth',{vol:.4}); await HANDS.exit(h,.5);
    await camTo({eye:1.66,pitch:-.1},.6);
    await doc('선장 출입증','<img src="'+GAME.cardCV().toDataURL()+'" class="atv card"><p class="dim">레아의 대원복 안주머니. 모서리에 말라붙은 피.</p>','하위헌스 1호 · 동면 구역 C');
    await TALK.say([I('선장 출입증. 이거면 함교 봉쇄를 풀 수 있어.'),I('…미안해요, 선장. 빌려 갈게요.')]);
    this.keyIt&&(this.keyIt.name='출입증을 댄다 · 함교 키패드'); this.keyCV('two'); SAVE.at('pass'); S.phase='play'; P.free=true; },

  /* ---- ④ 출입증 → 비상 프로토콜 2차 암호 (LIGHT) ---- */
  async pass(){ const f=S.flags, k=this.KEY; S.phase='cut'; P.free=false;
    if(!f.swiped){ await camTo({x:k.x-.1,z:k.z+.8,yaw:yawTo(k.x,k.z),pitch:-.05,eye:1.6},.7); const h=HANDS.make('R','grip'), p=new THREE.Vector3(k.x,k.y-.05,k.z+.06); await HANDS.enter(h,WORLD,p.clone().add(new THREE.Vector3(0,-.08,.2)),new THREE.Vector3(0,1,0),.55); await HANDS.to(h,p,new THREE.Vector3(0,1,0),.3);
      AUDIO.tone(1320,.08,'square',.05); await sleep(300); await HANDS.exit(h,.4); f.swiped=true; this.keyCV('two'); AUDIO.tone(880,.08,'square',.04); AUDIO.tone(660,.12,'square',.04,.1);
      await TALK.say([I('인증 1단계 통과… 그런데 2차 암호?'),I('영문 다섯 글자. 레아… 마지막까지 이 문을 지키려 했군.')]); }
    const ok=await codePad({hd:'함교 · 비상 프로토콜 2차 암호',html:'<img src="'+this.winCV().toDataURL()+'" class="atv win"><p class="note">영문 다섯 글자</p>',answer:this.PASS});
    if(ok){ f.bridgeOpen=true; this.keyCV('ok'); AUDIO.tone(520,.1,'square',.05); AUDIO.tone(780,.14,'square',.05,.12); await SHIP.doors.bridge.open(); SAVE.at('pass'); }
    S.phase='play'; P.free=true; return ok; },
  // 함교 문이 열릴 때까지 (키패드는 bridgeLock 이 단 것 — 출입증이 있으면 2차 암호로)
  bridgeOpen(){ const f=S.flags; if(f.bridgeOpen) return Promise.resolve(); goal('함교로 — 출입증을 키패드에 댄다'); return until(()=>f.bridgeOpen); },
};

/* ---- 방향 자물쇠 판 : ↑ ↓ ← → 를 차례로 (codePad 와 같은 틀 · 가로 화면 두 칸) → 맞으면 true · [닫기] 면 null ---- */
function dirPad({hd,html,answer}){ const n=answer.length, AR={U:'↑',D:'↓',L:'←',R:'→'}; return new Promise(res=>{ const q=document.createElement('div'); q.id='podlock'; q.className='dir';
  q.innerHTML=`<button class="x" aria-label="닫기">닫기 ✕</button><div class="lt"><p class="hd">${hd}</p>${html}</div><div class="rt"><div class="slots">${'<i></i>'.repeat(n)}</div><p class="msg"></p>
    <div class="kb"><button data-c="⌫" class="bk">⌫</button><button data-c="U">↑</button><span></span><button data-c="L">←</button><button data-c="D">↓</button><button data-c="R">→</button></div><div class="row"><button class="ok">확인</button></div></div>`;
  document.body.appendChild(q); requestAnimationFrame(()=>q.classList.add('on'));
  let s=[], end=false; const slots=[...q.querySelectorAll('.slots i')], msg=q.querySelector('.msg'), draw=()=>slots.forEach((e,i)=>e.textContent=s[i]?AR[s[i]]:'');
  const key=c=>{ if(end) return; AUDIO.tick(); if(c==='⌫') s.pop(); else if(s.length<n) s.push(c); else return; q.classList.remove('bad'); msg.textContent=''; draw(); };
  const ok=()=>{ if(end) return; if(s.length<n){ msg.textContent='방향 '+n+' 개를 넣자'; return; }
    if(s.join('')===answer.join('')){ end=true; AUDIO.tone(880,.12,'sine',.08); q.classList.add('good'); msg.textContent='찰칵 — 열렸다'; removeEventListener('keydown',kb,true); setTimeout(()=>{ q.remove(); res(true); },1000); return; }
    AUDIO.tone(180,.25,'square',.05); THUD&&THUD(.12); q.classList.add('bad'); msg.textContent='열리지 않는다'; s=[]; setTimeout(draw,350); };
  q.querySelectorAll('.kb button').forEach(b=>b.onclick=()=>key(b.dataset.c)); q.querySelector('.ok').onclick=ok;
  q.querySelector('.x').onclick=()=>{ if(end) return; end=true; AUDIO.click(); removeEventListener('keydown',kb,true); q.classList.remove('on'); setTimeout(()=>q.remove(),300); res(null); };
  const kb=e=>{ if(TALK.on) return; const k={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',KeyW:'U',KeyS:'D',KeyA:'L',KeyD:'R',Backspace:'⌫'}[e.code]||(e.code==='Enter'?'ok':null); if(!k) return; e.preventDefault(); e.stopPropagation(); k==='ok'?ok():key(k); };
  addEventListener('keydown',kb,true); }); }
