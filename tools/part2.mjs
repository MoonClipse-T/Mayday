// 2부만 따로 배포 (4.38 · 2026-12-03 사용자 "깃허브로 2부도 따로 배포해줘")
//   Mayday/atrox.html → ../Mayday-The-Atrox/index.html  (2부가 그 사이트의 첫 화면)
//   Mayday/web/       → ../Mayday-The-Atrox/web/        (통째로 · 지난 것은 지우고 새로)
//   1부로 가는 바로 가기(?s=depart 같은 것 · Ctrl+숫자)는 Mayday 사이트로 보낸다 (window.PAGES — web/main.js 의 PAGE)
// 쓰기 : Mayday 폴더에서  node tools/part2.mjs  → 그 폴더에서 커밋 · 푸시
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(ROOT, '..', 'Mayday-The-Atrox');
const PART1 = 'https://moonclipse-t.github.io/Mayday/';

fs.mkdirSync(OUT, { recursive: true });

// web/ : 지우고 통째로 복사
const web = path.join(OUT, 'web');
fs.rmSync(web, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'web'), web, { recursive: true });

// index.html : atrox.html + 1부 · 2부 주소
let html = fs.readFileSync(path.join(ROOT, 'atrox.html'), 'utf8');
const mark = '<script>\n';
if (!html.includes(mark)) throw new Error('atrox.html 의 첫 <script> 를 못 찾음');
html = html.replace(mark, mark + `window.PAGES={1:'${PART1}',2:'index.html'};      // 2부만 따로 배포한 사이트 (tools/part2.mjs 가 넣는다)\n`);
fs.writeFileSync(path.join(OUT, 'index.html'), html);

fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'README.md'),
`# Mayday_The Atrox (2부)

「MAYDAY」 2부만 따로 올린 사이트입니다. 1부는 ${PART1}

원본은 Mayday 저장소입니다. 여기 파일은 직접 고치지 말고 Mayday 에서 \`node tools/part2.mjs\` 로 다시 만드세요.
`);

const n = (d) => fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.name !== '.git').reduce((a, e) => a + (e.isDirectory() ? n(path.join(d, e.name)) : 1), 0);
console.log('2부 →', OUT, '· 파일', n(OUT), '개');
