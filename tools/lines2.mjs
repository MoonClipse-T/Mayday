// 4.42 : 모든 장면 파일에서 인물별 대사를 뽑아, 아직 목소리(web/audio/voice/lines.json)가 없는 줄만 보인다
//   node tools/lines2.mjs → tools/todo.json { 인물: [[대사, 파일]…] }
import fs from 'fs';
const dir='web/scenes/', F=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>dir+f);
const H={VG:'vega',VG1:'vega',VGC:'vega',V:'vega',I:'chris',C:'chris',me:'chris',RADIO:'radio',G:'gray',A:'amara',E:'elena',MY:'maya',SJ:'seojun',DN:'daniel',R:'control'};
const WHO={'크리스':'chris','VEGA':'vega','레아 문':'leah','레아':'leah','HUY-1':'radio','하위헌스 1호':'radio','다니엘':'daniel','마야':'maya','그레이 국장':'gray','그레이':'gray','엘레나':'elena','서준':'seojun','아마라 박사':'amara'};
const Q=String.raw`'((?:[^'\\]|\\.)*)'`, all={}, add=(k,t,f)=>{ if(!k||!t.replace(/[….\s]/g,'')) return; (all[k]=all[k]||new Map()); if(!all[k].has(t)) all[k].set(t,f); };
const re=s=>new RegExp(s,'g');
for(const f of F){ const s=fs.readFileSync(f,'utf8'), b=f.replace(dir,'');
  for(const m of s.matchAll(re(String.raw`(?<![A-Za-z_.$0-9])(VG1|VGC|VG|V|I|C|me|RADIO|G|A|E|MY|SJ|DN|R)\(`+Q))) add(H[m[1]],m[2],b);
  for(const m of s.matchAll(re(String.raw`(?<![A-Za-z_.$0-9])(VG|V|I|C)\(byDevice\(`+Q+','+Q+String.raw`\),`+Q))) add(H[m[1]],m[4],b);
  for(const m of s.matchAll(re(String.raw`RAD\(`+Q+','+Q))) add(WHO[m[1]]||'radio_'+m[1],m[2],b);
  for(const m of s.matchAll(re(String.raw`\{who:`+Q+String.raw`[^{}]*?\bt:`+Q))) add(WHO[m[1]]||'?'+m[1],m[2],b);
  for(const m of s.matchAll(re(String.raw`\{kind:'me'[^{}]*?\bt:`+Q))) add('chris',m[1],b); }
const L=JSON.parse(fs.readFileSync('web/audio/voice/lines.json','utf8')), have=new Set(Object.values(L).flat());
const todo={}; let n=0, ch=0; for(const [k,m] of Object.entries(all)) for(const [t,f] of m) if(!have.has(t)){ (todo[k]=todo[k]||[]).push([t,f]); n++; ch+=t.length; }
fs.writeFileSync('tools/todo.json',JSON.stringify(todo,null,1));
for(const [k,v] of Object.entries(todo)) console.log(k,v.length,v.reduce((a,[t])=>a+t.length,0)); console.log('total',n,ch,'· voiced',have.size);
