// 4.42 : tools/todo.json → ElevenLabs 한 번에 만들 묶음 (tools/batches.json)
//   묶음마다 prompt(읽기 쉽게 고친 글 + [long pause]) · 원문 줄 · 첫 번호(lines.json 뒤에 잇는다) · 줄 글자 수(split_audio 용)
import fs from 'fs';
const T=JSON.parse(fs.readFileSync('tools/todo.json','utf8')), L=JSON.parse(fs.readFileSync('web/audio/voice/lines.json','utf8'));
const MOOD={chris:'[low, tense, thoughtful]',vega:'[calm, precise, synthetic AI voice]',elena:'[worried, quiet, serious]',maya:'[emotional, relieved]',daniel:'[young engineer, over the radio]'};
const OVR={
  '연주 시차가 1초(1″)일 때의 거리가 1 파섹, 1 pc. 그래서 거리(pc) = 1 ÷ 연주 시차(″).':'연주 시차가 1초일 때의 거리가 1 파섹. 그래서 거리는, 1 나누기 연주 시차.',
  '항법 컴퓨터와 같은 값입니다. 1/39,600 pc — 1 pc 는 약 20만 6천 AU 이므로 약 5.2 AU. 태양에서 약 7억 8천만 km, 목성 궤도와 거의 같은 거리입니다.':'항법 컴퓨터와 같은 값입니다. 39,600분의 1 파섹. 1 파섹은 약 20만 6천 에이유이므로, 약 5.2 에이유. 태양에서 약 7억 8천만 킬로미터, 목성 궤도와 거의 같은 거리입니다.',
  '일곱 달째 같은 신호가 이틀에 한 번꼴로 와요. 그런데 이상해요. 보통은 배 이름이랑 위치를 붙이는데, 이건 MAYDAY 뿐이에요.':'일곱 달째 같은 신호가 이틀에 한 번꼴로 와요. 그런데 이상해요. 보통은 배 이름이랑 위치를 붙이는데, 이건 메이데이뿐이에요.'};
const SAY=[[/1 pc, 1 pc. 그래서 거리(pc) = 1 ÷ 연주 시차(″)/g,'1 파섹. 그래서 거리는 1 나누기 연주 시차'],[/pc 면/g,'pc 면'.replace(' 면','이면')],[/S-(\d)(\d)/g,(m,a,b)=>'에스 '+(a==='0'?'공':a)+(b==='0'?'공':b)],[/HUY-217 e/g,'휴 이백십칠 이'],[/HUY-1/g,'에이치 유 와이 원'],[/HUY-1호|하위헌스/g,'하위헌스'],[/NGC 3500/g,'엔지씨 삼천오백'],
  [/R-1 의/g,'알 원의'],[/R-1/g,'알 원'],[/MAYDAY 를/g,'메이데이를'],[/MAYDAY/g,'메이데이'],[/VEGA/g,'베가'],[/ARGO/g,'아르고'],[/EVA/g,'이 브이 에이'],[/18 Hz/g,'18 헤르츠'],[/5,500 K/g,'5500 켈빈'],[/1\/39,600 pc/g,'39,600분의 1 파섹'],
  [/(\d) ?pc/g,'$1 파섹'],[/\bpc\b/g,'파섹'],[/(\d) ?AU/g,'$1 에이유'],[/(\d) ?km/g,'$1 킬로미터'],[/(\d) ?cm/g,'$1 센티미터'],[/(\d) ?m\b/g,'$1 미터'],[/−/g,'마이너스 '],[/\(1″\)/g,''],[/\(pc\)|\(″\)/g,''],[/1초/g,'1초'],
  [/H, U, Y, G/g,'에이치, 유, 와이, 지'],[/B 산소/g,'비 산소'],[/ — /g,', '],[/—/g,''],[/^…/,''],[/…([.?!,])/g,'$1'],[/…/g,', '],[/^\s+/,'']];
const say=t=>OVR[t]||SAY.reduce((s,[a,b])=>s.replace(a,b),t).replace(/ +/g,' ').replace(/(메이데이|베가|파섹|알 원|휴 이백십칠 이) (를|는|가|에는|에|보다|의|이면|이)(?=[ .,?!]|$)/g,'$1$2').replace(/ ,/g,',').replace(/,+/g,',').replace(/([.?!]),/g,'$1').trim();
const tag=t=>/!/.test(t)?'[urgent] ':/^…/.test(t)?'[quietly] ':'';
const out=[]; for(const [k,arr] of Object.entries(T)){ const lines=arr.map(x=>x[0]).filter(t=>!/ $/.test(t)&&say(t).replace(/[.\s,?!]/g,'').length>0); let n=(L[k]||[]).length;
  for(let i=0;i<lines.length;i+=22){ const part=lines.slice(i,i+22), sp=part.map(say);
    out.push({k,first:n,lines:part,lens:sp.map(s=>s.length),prompt:MOOD[k]+' '+part.map((t,j)=>tag(t)+sp[j]).join('\n[long pause]\n')}); n+=part.length; } }
fs.writeFileSync('tools/batches.json',JSON.stringify(out,null,1)); out.forEach((b,i)=>console.log(i,b.k,b.first,b.lines.length,b.prompt.length));
