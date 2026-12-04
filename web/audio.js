/* ============================================================
   소리 (4.2) — ElevenLabs 로 만든 목소리 · 배경 음악 · 효과음 (web/audio/)
   VOICE : 대사 글과 같은 줄의 목소리 (web/audio/voice/<인물>_<번호>.mp3 · 줄 목록 voice/lines.json = tools/lines.json)
           TALK 가 한 줄을 띄우면 그 목소리를 틀고, 넘기면 멈춘다
   MUSIC : brief(회의) · space(구조정) · derelict(1호 탐색) · chase(쫓길 때) — 천천히 바꿔 튼다
   SFX   : 효과음 (가까울수록 크게 · 왼쪽 오른쪽으로) — 파일을 아직 못 받았으면 합성음으로
   ============================================================ */
'use strict';
const SFX=(()=>{ const buf={}, base='web/audio/sfx/';
  const NAMES=['shot','burst','larva_hiss','larva_hurt','larva_die','larva_leap','jumpscare','struggle','thrown','bite','locker_open','locker_close','crawl','breath','gasp','found','beast_roar','beast_growl','beast_step','beast_eat','dock','thruster','airlock','heartbeat','beast_call','vent_rumble',
    /* 4.42 */ 'thud','scream','sting','squelch','creak','door','beast_near','static','alarm','swipe',
    /* 4.43 */ 'beast_roar2','beast_roar3','beast_growl2','beast_growl3','beast_call2','beast_call3','reactor_up','cube_lock',
    /* 4.44 */ 'scream_m','scream_m2','scream_f','blast','decompress'];
  // 4.43 사용자 : 울음이 한 종류라 덜 무섭다 → 같은 이름을 부르면 여럿 가운데 하나 (바로 전 것은 피해서)
  const VAR={beast_roar:['beast_roar','beast_roar2','beast_roar3'],beast_growl:['beast_growl','beast_growl2','beast_growl3'],beast_call:['beast_call','beast_call2','beast_call3']}, last={};
  const pick=n=>{ const v=VAR[n]; if(!v) return n; const ok=v.filter(k=>buf[k]&&k!==last[n]); return last[n]=ok.length?ok[Math.random()*ok.length|0]:n; };
  const ALIAS={cloth:'crawl',kneel:'crawl'}, VOL={creak:.55,beast_near:.8,static:.5,alarm:.4,door:.7,shot:.55,larva_hiss:.45,breath:.5,heartbeat:.8,beast_step:.7,crawl:.6,thruster:.35};
  // 합성음 (파일이 없을 때)
  const SYN={shot:()=>{ AUDIO.noise(.12,.35,0,5200,'highpass'); AUDIO.tone(1800,.18,'sawtooth',.06,0,-1500); },burst:()=>{ AUDIO.noise(.5,.3,0,700); AUDIO.tone(900,.4,'sawtooth',.05,0,600); },
    thud:v=>AUDIO.noise(.25,.18*v,0,180),squelch:v=>{ AUDIO.noise(.35,.2*v,0,700); AUDIO.tone(90,.3,'sine',.08*v,0,-40); },
    sting:v=>{ AUDIO.noise(.8,.7*v,0,4200); AUDIO.tone(1500,.75,'sawtooth',.13*v,0,-1250); AUDIO.tone(52,1.1,'square',.12*v); },scream:v=>{ AUDIO.tone(620,1.1,'sawtooth',.07*v,0,380); AUDIO.noise(1,.15*v,0,1800); },
    door:v=>{ AUDIO.noise(.9,.2*v,0,900); AUDIO.tone(140,.5,'sawtooth',.05*v); },static:v=>AUDIO.noise(1.6,.08*v,0,2600),swipe:v=>AUDIO.tone(1320,.08,'square',.05*v),
    jumpscare:()=>{ AUDIO.noise(.8,.7,0,4200); AUDIO.tone(1500,.75,'sawtooth',.13,0,-1250); AUDIO.tone(52,1.1,'square',.12); },heartbeat:()=>{ AUDIO.tone(48,.18,'sine',.1); setTimeout(()=>AUDIO.tone(42,.14,'sine',.08),160); }};
  async function load(n){ if(buf[n]!==undefined||!AUDIO.ctx) return; buf[n]=null; try{ const r=await fetch(base+n+'.mp3?v='+(window.V||'')); if(!r.ok) throw 0; buf[n]=await AUDIO.ctx.decodeAudioData(await r.arrayBuffer()); }catch(e){ buf[n]=false; } }
  function preload(){ AUDIO.init(); NAMES.forEach(load); }
  // at : 소리 난 자리 (없으면 머리 안) · vol : 크기 · rate : 빠르기(조금씩 달리)
  // far : 멀어도 들린다 (성체의 울음 — 방향만 왼쪽 오른쪽으로)
  function play(name,{at=null,vol=1,rate=null,far=false}={}){ name=pick(ALIAS[name]||name); const c=AUDIO.ctx; if(!c) return;
    const b=buf[name]; if(!b){ if(b===undefined) load(name); if(SYN[name]) SYN[name](vol); return; }
    const s=c.createBufferSource(); s.buffer=b; s.playbackRate.value=rate||(.94+Math.random()*.12); const g=c.createGain(); let v=vol*(VOL[name]||1);
    let node=s; if(at){ const cp=camera.getWorldPosition(new THREE.Vector3()), d=cp.distanceTo(new THREE.Vector3(at.x,at.y||1,at.z)); if(far) v*=clamp(1.15-d/60,.45,1); else { v*=1/(1+Math.max(0,d-1)/3.5); if(d>30) return; }
      const p=c.createStereoPanner?c.createStereoPanner():null; if(p){ const r=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion), dir=new THREE.Vector3(at.x-cp.x,0,at.z-cp.z).normalize(); p.pan.value=clamp(dir.dot(r),-1,1)*.8; s.connect(p); node=p; } }
    g.gain.value=v; node.connect(g).connect(c.destination); s.start(); return s; }
  return {play,preload,NAMES}; })();

const MUSIC={cur:null,el:null,vol:.42,
  play(name,{vol=this.vol,fade=2.5}={}){ if(this.cur===name) return; this.cur=name; const old=this.el;
    if(old) this.ramp(old,0,fade,()=>{ old.pause(); old.src=''; });
    if(!name){ this.el=null; return; }
    const el=new Audio('web/audio/music/'+name+'.mp3?v='+(window.V||'')); el.loop=true; el.volume=0; el.play().catch(()=>{}); this.el=el; this.ramp(el,vol,fade); },
  ramp(el,to,sec,done){ const from=el.volume, t0=performance.now(); const f=()=>{ const k=Math.min(1,(performance.now()-t0)/(sec*1000)); el.volume=from+(to-from)*k; if(k<1) setTimeout(f,50); else done&&done(); }; f(); },
  duck(on){ if(this.el) this.ramp(this.el,on?this.vol*.45:this.vol,.4); } };

const VOICE={map:null,el:null,
  async load(){ if(this.map) return; this.map={}; try{ const L=await (await fetch('web/audio/voice/lines.json?v='+(window.V||''))).json();
    for(const [k,arr] of Object.entries(L)) arr.forEach((t,i)=>{ if(t.replace(/[….\s]/g,'')) this.map[t]=k+'_'+i; }); }catch(e){} },
  play(t){ this.stop(); const f=this.map&&this.map[t]; if(!f) return; const el=new Audio('web/audio/voice/'+f+'.mp3?v='+(window.V||'')); el.volume=1; el.play().catch(()=>{}); this.el=el; MUSIC.duck(true); el.onended=()=>MUSIC.duck(false); },
  stop(){ if(this.el){ this.el.pause(); this.el=null; MUSIC.duck(false); } } };
// 대사 한 줄 = 목소리 한 줄 (TALK 를 감싼다)
{ const show=TALK.show.bind(TALK), next=TALK.next.bind(TALK);
  TALK.show=function(){ const L=this.q[this.i]; VOICE.play(L&&(L.v||L.t)); show(); };      // L.v : 자막이 기기마다 달라도 목소리는 같은 줄 (원문으로 찾는다)
  TALK.next=function(){ const done=$('#talk .txt').textContent.length>=this.full.length; if(done) VOICE.stop(); next(); }; }
addEventListener('pointerdown',()=>{ SFX.preload(); VOICE.load(); },{once:true,capture:true});
addEventListener('keydown',()=>{ SFX.preload(); VOICE.load(); },{once:true,capture:true});
// MAYDAY 는 목소리가 아니라 모스 부호 (4.23 사용자) — 짧고 긴 소리 · 표기
const MORSE={C:{M:'--',A:'.-',Y:'-.--',D:'-..',S:'...',O:'---'},
  text(w){ return w.split('').map(c=>(this.C[c]||'').replace(/\./g,'·').replace(/-/g,'—')).join('   '); },
  // 소리 : 한 점 u 초 · 선은 셋 · 글자 사이 셋 — 끝나는 데 걸리는 초를 돌려준다
  play(w,{u=.085,f=760,vol=.07}={}){ const c=AUDIO.ctx; if(!c) return 0; let t=0; const g=c.createGain(); g.gain.value=0; g.connect(c.destination); const o=c.createOscillator(); o.type='sine'; o.frequency.value=f; o.connect(g); const t0=c.currentTime+.05;
    for(const ch of w){ for(const m of this.C[ch]||''){ const d=m==='-'?3*u:u; g.gain.setTargetAtTime(vol,t0+t,.004); g.gain.setTargetAtTime(0,t0+t+d,.004); t+=d+u; } t+=2*u; }
    o.start(t0); o.stop(t0+t+.2); AUDIO.noise(t+.4,.03,0,2600,'bandpass'); return t; } };
