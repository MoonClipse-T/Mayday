/* 시작 : 시작 화면 뒤의 장면(GAME.title) → 단추 → GAME.begin
   1부 index.html = scenes/part1.js (회의 → 여정 → 1호를 찾기) · 2부 atrox.html = scenes/part2.js (도킹 → 1호 안 → 돌아가기)
   제작용 바로 가기 ?s=<장면> — 다른 부의 장면이면 그 부의 파일로 넘어간다
   단축키 Ctrl + 숫자 : 장소별로 (SPOTS) 그 장소를 처음부터 다시 연다 — 4.39 : 1부 · 2부가 따로 (1부 1~6 · 2부도 1부터 1~0 · 그 부 안에서만)
   이어서 하기 (4.26) : 장면마다 SAVE.at(이름) → 다시 열면 시작 화면에 [이어서 하기 · 장소] · [처음부터] (죽어서 다시 할 때는 sessionStorage mayday.auto 로 바로) */
'use strict';
// 1부 · 2부 페이지 주소 (4.38 : 2부만 따로 배포한 저장소 Mayday-The-Atrox 에서는 index.html 이 2부 → 그 index.html 이 window.PAGES 로 바꾼다 · tools/part2.mjs)
const PAGE=n=>(window.PAGES||{1:'index.html',2:'atrox.html'})[n];
// 수업에서 학생이 쓰지 못하게 하려면 DEBUG_KEYS 를 false 로
// 4.39 사용자 : 2부만 따로 배포한 사이트에서도 쓰게 — 1부 · 2부 단축키를 나누고 2부도 Ctrl+1 부터
const DEBUG_KEYS=true, SPOTS_ALL={
  1:[['Digit1',1,'depart','지구 궤도'],['Digit2',1,'jupiter','목성 앞'],['Digit3',1,'seek','웜홀 이후'],['Digit4',1,'holo','로비 홀로그램 — 1호 찾기'],['Digit5',1,'belt','소행성 지대'],['Digit6',1,'site','선체 밖']],
  2:[['Digit1',2,'cockpit','1호 도킹'],['Digit2',2,'board','1호 에어록 → 동면 구역'],['Digit3',2,'lea','레아를 찾아서'],['Digit4',2,'hunt','미션 1 · 기관실 문'],['Digit5',2,'engine','기관실 · 다 탄 큐브'],
     ['Digit6',2,'labcube','연구실 예비 큐브'],['Digit7',2,'battery','성체 추격 · 배터리'],['Digit8',2,'route','함교 항로 · 시'],['Digit9',2,'balloon','웜홀 앞 · 풍선 · 태양계'],['Digit0',2,'isolate','우주복 입고 · 성체 격리']]},      /* 5.5 사용자 : 큐브 넣기(점화)는 빼고 · 마지막 격리 장면을 넣는다 */
  SPOTS=SPOTS_ALL[GAME.part===1?1:2];
// 4.22 : Shift 는 달리기 키라 달리며 숫자를 누르면 장면이 넘어갔다 → Ctrl (크롬의 Ctrl+숫자 탭 이동 · Ctrl+0 확대 되돌리기는 막는다 · 계산기 숫자 입력보다 먼저 받는다)
if(DEBUG_KEYS) addEventListener('keydown',e=>{ if(!e.ctrlKey||e.repeat||e.shiftKey||e.altKey||e.metaKey) return; const k=SPOTS.find(k=>k[0]===e.code); if(!k) return; e.preventDefault(); e.stopPropagation();
  const q=new URLSearchParams(location.search); q.set('s',k[2]); location.href=PAGE(k[1])+'?'+q; },true);
(async function boot(){
  const ONE=GAME.part===1;
  $('#title .how').innerHTML=ONE?(IS_TOUCH?'왼쪽 끌기 이동 · 오른쪽 끌기 둘러보기 · 물건을 눌러 조사':'W A S D 이동 · 마우스 끌기 둘러보기 · Shift 달리기 · E 조사')
    :(IS_TOUCH?'왼쪽 끌기 이동 · 오른쪽 끌기 둘러보기 · [사격] · [웅크림] · 물건을 눌러 조사 · 숨기':'W A S D 이동 · 마우스 끌기 둘러보기 · F 사격 · C 웅크리기 · Shift 달리기 · E 조사 · 숨기');
  requestAnimationFrame(frame);
  const jump=(location.search.match(/[?&]s=(\w+)/)||[])[1], OTHER=ONE?['cockpit','board','lea','pass','core','survivor','hunt','power','engine','bridge','stalk','lure','wormhole','home']:['meeting','launch','depart','jupiter','seek','holo','warp','belt','crash','eva','site','found','end'];
  if(OTHER.includes(jump)) return location.replace(PAGE(ONE?2:1)+location.search);
  const btn=$('#start'), go1=btn.dataset.go||'시작', NAME={meeting:'NASA 회의',launch:'발사',depart:'지구 궤도',jupiter:'목성 앞',seek:'웜홀 이후',holo:'로비 홀로그램',warp:'도약',belt:'소행성 지대',crash:'충돌 뒤',eva:'나갈 채비',site:'선체 밖',found:'1호 발견',end:'1부 끝',cockpit:'1호 도킹',board:'1호 에어록',lea:'레아를 찾아서',pass:'함교 봉쇄 해제',core:'함교 중앙 컴퓨터',survivor:'동면 구역 C',hunt:'애벌레 사냥',power:'뜯긴 배전반',engine:'기관실 · 다 탄 큐브',labcube:'연구실 예비 큐브',reactor:'원자로 점화',blackout:'정전',battery:'라운지 배터리',route:'함교 항로',balloon:'풍선 우주',galley:'식당 산소통',blowout:'에어록 폭파',isolate:'우주복 · 성체 격리',bridge:'함교',lure:'미끼',wormhole:'웜홀 속',home:'귀환'};
  const cp=SAVE.get(), ok=cp&&GAME.stages.includes(cp); let auto=false; try{ auto=sessionStorage.getItem('mayday.auto')==='1'; sessionStorage.removeItem('mayday.auto'); }catch(_){}
  CLUES.restore();      /* 4.41 : 챙긴 단서 카드도 이어서 */
  const resume=k=>{ $('#title').classList.add('off'); document.body.classList.remove('at-title'); AUDIO.init(); S.phase='cut'; return GAME.jump(k); };
  try{
    if(!jump&&auto&&ok) return resume(cp);      // 산소가 바닥나 다시 — 시작 화면 없이 그 자리부터
    if(jump&&GAME.stages.includes(jump)){ toast('점검 · '+((SPOTS.find(k=>k[2]===jump)||[])[3]||jump),2500); $('#title').classList.add('off'); document.body.classList.remove('at-title'); AUDIO.init(); return GAME.jump(jump); }
    // 불러오는 만큼 단추에 
    const bar=$('#loading .bar i'), iv=setInterval(()=>{ const w=parseInt(bar.style.width)||0; if(w) btn.textContent='불러오는 중 '+w+' %'; },300);
    await GAME.title(); clearInterval(iv); await fade(false,1800);
    btn.disabled=false; btn.textContent=go1;
  }catch(e){ console.error(e); btn.textContent='불러오기 실패 — '+e.message; return; }
  btn.onclick=async()=>{ if(S.phase!=='title') return; AUDIO.init(); AUDIO.beep(); if(ok&&btn.dataset.resume){ resume(cp); return; } S.phase='cut'; $('#title').classList.add('off'); document.body.classList.remove('at-title'); await GAME.begin(); };
  // 이어서 하기 : 이 기기에서 하던 장면이 있으면 큰 단추가 '이어서 하기' · 옆에 작은 [처음부터]
  if(ok&&cp!=='meeting'){ btn.dataset.resume='1'; btn.textContent='이어서 하기 · '+(NAME[cp]||cp); const nb=document.createElement('button'); nb.id='restart'; nb.textContent='처음부터'; btn.after(nb); nb.onclick=()=>{ if(S.phase!=='title') return; SAVE.clear(); CLUES.reset(); delete btn.dataset.resume; btn.textContent=go1; nb.remove(); btn.onclick(); }; }
})();
