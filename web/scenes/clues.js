/* ============================================================
   단서 카드 (4.41 사용자 : 진짜 방탈출처럼 단서를 모아 두고, 문제 화면과 바로바로 번갈아 · 나란히 본다)
   본 단서(포스터 · 카드 · 지도 …)는 그림 그대로 손의 카드 묶음에 들어간다 → 왼쪽 아래 [단서 n] 을 누르면(또는 Tab) 손에 든 카드가 올라온다
     걸으면서도 · 문제 창을 연 채로도 본다 (문제 창은 오른쪽으로 비켜 선다 · body.cluesup) · ‹ › 넘기기 · [두 장] 나란히 · [크게]
   CLUES.reg(id,제목,자리,그림 만드는 함수) → CLUES.add(id) (본 순간) · CLUES.show([id…]) (문제가 열릴 때 그 단서를 펼쳐 둔다)
   이 기기에 id 를 적어 두고(부마다) 이어서 하기 때 다시 그린다 (CLUES.restore)
   ============================================================ */
'use strict';
const CLUES={list:[], gen:{}, cur:[0], up:false, pend:new Set(),
  key(){ return 'mayday.clues'+(typeof GAME!=='undefined'?GAME.part:1); },
  reg(id,title,where,fn){ this.gen[id]={title,where,fn}; if(this.pend.has(id)) this.add(id,true); },      /* 이어서 하기 : 되살릴 단서는 그 장면이 등록할 때 넣는다 */
  idx(id){ return this.list.findIndex(c=>c.id===id); },
  async add(id,quiet){ if(this.idx(id)>=0){ if(!quiet){ this.cur=[this.idx(id)]; this.draw(); } return; } const g=this.gen[id]; if(!g) return; const c=await g.fn(); if(this.idx(id)>=0||!c) return;
    this.pend.delete(id); this.list.push({id,title:g.title,where:g.where,src:typeof c==='string'?c:c.toDataURL('image/jpeg',.88)}); this.cur=[this.list.length-1]; this.save(); this.draw();
    if(!quiet){ toast('단서 카드에 넣었다 — '+g.title,1800); AUDIO.tone(1046,.07,'sine',.05); SFX.play('cloth',{vol:.2}); const e=this.ui(); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } },
  save(){ try{ localStorage.setItem(this.key(),JSON.stringify([...this.list.map(c=>c.id),...this.pend])); }catch(_){} },
  async restore(){ let ids=[]; try{ ids=JSON.parse(localStorage.getItem(this.key())||'[]'); }catch(_){} this.pend=new Set(ids); for(const id of ids) if(this.gen[id]) await this.add(id,true); },
  reset(){ this.list=[]; this.pend=new Set(); this.cur=[0]; this.save(); this.toggle(false,true); this.draw(); },
  // 글로 된 단서(수첩 · 쪽지)를 카드 그림으로 : 종이 · 제목 줄 · 줄바꿈 ([b]굵게[/b])
  textCard(title,lines,sub=''){ const W=900, c=document.createElement('canvas'); c.width=W; const g=c.getContext('2d'), F=(w,s)=>w+' '+s+'px "IBM Plex Sans KR","Malgun Gothic",sans-serif', wrap=[]; g.font=F(400,34);
    for(const ln of lines){ let cur=''; for(const w of ln.split(' ')){ const t=cur?cur+' '+w:w; if(g.measureText(t.replace(/\[\/?b\]/g,'')).width>W-110&&cur){ wrap.push(cur); cur=w; } else cur=t; } wrap.push(cur); wrap.push(''); }
    const H=Math.max(700,170+wrap.length*48+60); c.height=H; g.fillStyle='#f2eee3'; g.fillRect(0,0,W,H); g.fillStyle='#1c2a44'; g.fillRect(0,0,W,96); g.fillStyle='#fff'; g.font=F(700,40); g.textBaseline='middle'; g.fillText(title,52,50); if(sub){ g.font=F(400,24); g.textAlign='right'; g.fillText(sub,W-40,52); g.textAlign='left'; }
    let y=160; for(const ln of wrap){ let x=55; for(const [i,p] of ln.split(/\[\/?b\]/).entries()){ g.font=F(i%2?700:400,34); g.fillStyle=i%2?'#a2261b':'#22262d'; g.fillText(p,x,y); x+=g.measureText(p).width; } y+=48; } return c; },
  ui(){ if(this.el) return this.el; const e=this.el=document.createElement('div'); e.id='clues';
    e.innerHTML='<button class="stack" aria-label="단서 카드"><i></i><i></i><i></i><b></b></button><div class="held"><div class="cards"></div><div class="bar"><button class="pv" aria-label="앞 카드">‹</button><span class="t"></span><button class="nx" aria-label="다음 카드">›</button><button class="two">두 장</button><button class="big">크게</button><button class="dn">내리기</button></div></div>';
    document.body.appendChild(e); const q=s=>e.querySelector(s);
    q('.stack').onclick=()=>this.toggle(); q('.pv').onclick=()=>this.go(-1); q('.nx').onclick=()=>this.go(1); q('.dn').onclick=()=>this.toggle(false);
    q('.two').onclick=()=>{ const n=this.list.length; if(n<2) return; AUDIO.tick(); this.cur=this.cur.length>1?[this.cur[0]]:[this.cur[0],(this.cur[0]+1)%n]; this.draw(); };
    q('.big').onclick=()=>{ const c=this.list[this.cur[0]]; if(c) doc(c.title,'<img src="'+c.src+'" class="atv">',c.where); };
    addEventListener('keydown',ev=>{ if(ev.code==='Tab'&&!ev.ctrlKey&&!ev.altKey&&this.list.length&&!document.body.classList.contains('at-title')){ ev.preventDefault(); this.toggle(); } });
    return e; },
  toggle(on=!this.up,quiet){ if(on&&!this.list.length){ if(!quiet) toast('아직 챙긴 단서가 없다',1200); return; } this.up=on; document.body.classList.toggle('cluesup',on); if(!quiet){ AUDIO.tone(on?700:500,.05,'sine',.04); SFX.play('cloth',{vol:.2}); } this.draw(); },
  go(d){ const n=this.list.length; if(!n) return; AUDIO.tick(); this.cur=this.cur.map(i=>(i+d+n)%n); this.draw(); },
  // 문제가 열릴 때 : 그 문제의 단서를 (챙긴 것만) 한두 장 펼쳐 둔다
  show(ids){ const k=ids.map(id=>this.idx(id)).filter(i=>i>=0).slice(0,2); if(!k.length) return false; this.cur=k; this.toggle(true,true); return true; },
  draw(){ const e=this.ui(), n=this.list.length; e.classList.toggle('has',n>0); e.querySelector('.stack b').textContent='단서 '+n; this.cur=this.cur.filter(i=>i<n); if(!this.cur.length) this.cur=[0];
    const C=this.cur.map(i=>this.list[i]).filter(Boolean); e.querySelector('.cards').innerHTML=C.map(c=>`<figure><img src="${c.src}" alt=""><figcaption>${c.title}</figcaption></figure>`).join('');
    e.querySelector('.held').classList.toggle('pair',C.length>1); e.querySelector('.t').textContent=n?(this.cur[0]+1)+' / '+n:''; e.querySelector('.two').classList.toggle('on',C.length>1); e.querySelector('.two').disabled=n<2; },
};

/* ---- 진짜 방향 자물쇠 (4.41) : 몇 번인지 모른다 · 손잡이를 위 · 아래 · 왼쪽 · 오른쪽으로 밀 때마다 '딸깍' — 아무것도 보이지 않는다
   다 밀었으면 걸쇠를 당긴다 → 맞으면 열리고, 틀리면 안 열리며 처음부터 (걸쇠를 당기면 넣은 것이 지워진다 — 실제 자물쇠처럼)
   그림 : blender/14_방향자물쇠.blend → web/assets/dlock_shut · dlock_open · dlock_knob.png (같은 틀에 겹친다) → 열리면 true · [닫기] 면 null */
function dirLock({hd,answer}){ const A=answer.join(''); return new Promise(res=>{ const q=document.createElement('div'); q.id='podlock'; q.className='dlock';
  q.innerHTML=`<button class="x" aria-label="닫기">닫기 ✕</button><p class="hd">${hd}</p><div class="lk"><img class="op" src="web/assets/dlock_open.png" alt=""><img class="sh" src="web/assets/dlock_shut.png" alt=""><img class="kn" src="web/assets/dlock_knob.png" alt=""><div class="pad" aria-label="손잡이"></div><div class="hook" aria-label="걸쇠"></div></div>
    <p class="msg">손잡이를 밀어 방향을 넣는다 — 다 넣었으면 걸쇠를 당긴다</p><div class="row"><button class="pull">걸쇠를 당긴다</button></div>`;
  document.body.appendChild(q); requestAnimationFrame(()=>q.classList.add('on'));
  let seq='', end=false, busy=false; const kn=q.querySelector('.kn'), msg=q.querySelector('.msg'), lk=q.querySelector('.lk'), D={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
  const push=d=>{ if(end||busy) return; seq+=d; if(seq.length>40) seq=seq.slice(-40); const [x,y]=D[d]; kn.style.transform=`translate(${x*4.2}%,${y*3}%)`; AUDIO.tone(2600,.018,'square',.035); AUDIO.noise(.04,.05,0,3200,'highpass'); setTimeout(()=>{ kn.style.transform=''; AUDIO.tone(1900,.015,'square',.025); },150); msg.textContent=''; };
  const pull=()=>{ if(end||busy) return; busy=true; AUDIO.noise(.12,.08,0,900);
    if(seq===A){ end=true; lk.classList.add('open'); AUDIO.tone(880,.12,'sine',.08); AUDIO.tone(1320,.18,'sine',.07,.1); msg.textContent='찰칵 — 열렸다'; removeEventListener('keydown',kb,true); setTimeout(()=>{ q.remove(); res(true); },1200); return; }
    lk.classList.add('tug'); THUD&&THUD(.1); AUDIO.tone(160,.2,'square',.04); msg.textContent='걸쇠가 꿈쩍도 않는다 — 넣은 것이 지워졌다'; seq=''; setTimeout(()=>{ lk.classList.remove('tug'); busy=false; },450); };
  // 밀기 : 손잡이를 누른 채 한쪽으로 끈다 (한 번 끌 때 한 칸 · 손을 떼야 다음)
  const pad=q.querySelector('.pad'); let st=null; pad.addEventListener('pointerdown',e=>{ e.preventDefault(); st=[e.clientX,e.clientY,false]; pad.setPointerCapture&&pad.setPointerCapture(e.pointerId); });
  pad.addEventListener('pointermove',e=>{ if(!st||st[2]) return; const dx=e.clientX-st[0], dy=e.clientY-st[1]; if(Math.hypot(dx,dy)<16) return; st[2]=true; push(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U')); });
  ['pointerup','pointercancel'].forEach(n=>pad.addEventListener(n,()=>st=null));
  q.querySelector('.hook').onclick=pull; q.querySelector('.pull').onclick=pull;
  q.querySelector('.x').onclick=()=>{ if(end) return; end=true; AUDIO.click(); removeEventListener('keydown',kb,true); q.classList.remove('on'); setTimeout(()=>q.remove(),300); res(null); };
  const kb=e=>{ if(TALK.on) return; const k={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',KeyW:'U',KeyS:'D',KeyA:'L',KeyD:'R'}[e.code]; if(k){ e.preventDefault(); e.stopPropagation(); if(!e.repeat) push(k); return; } if(e.code==='Enter'||e.code==='Space'){ e.preventDefault(); e.stopPropagation(); pull(); } };
  addEventListener('keydown',kb,true); }); }
