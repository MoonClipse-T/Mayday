// 이미 줄인 웹용 GLB 를 한 번 더 가볍게 : 메시 이름마다 줄이는 정도를 따로 (4.28 · 디벗 렉)
//   node tools/slim.mjs <입력.glb> <결과.glb> "<정규식>=<오차>" ... [기본=<오차>]
//   예) node tools/slim.mjs web/assets/deck.glb web/assets/deck.glb "podlaha|wall_wall=.01" "기본=.004"
//   오차 = 메시 크기에 대한 비율 (평평한 바닥 · 벽판은 크게, 가구는 작게) · 그림은 건드리지 않는다
// 필요 : npm i -g @gltf-transform/cli (그 안의 core · functions · meshoptimizer 를 빌려 쓴다)
import { createRequire } from 'module';
import path from 'path';
const G = path.join(process.env.APPDATA || '', 'npm/node_modules/@gltf-transform/cli/node_modules/');
const req = createRequire(G);
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { dequantize, simplifyPrimitive, meshopt, prune } = req('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = req('meshoptimizer');

const [src, out, ...rules] = process.argv.slice(2);
const R = rules.map(r => { const i = r.lastIndexOf('='); return [r.slice(0, i), +r.slice(i + 1)]; });
const def = (R.find(([k]) => k === '기본') || [0, 0])[1];
const pick = n => { for (const [k, e] of R) if (k !== '기본' && new RegExp(k).test(n)) return e; return def; };

await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
await doc.transform(dequantize());
const tri = p => (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
let a = 0, b = 0;
for (const m of doc.getRoot().listMeshes()) {
  const e = pick(m.getName()), use = m.listParents().filter(x => x.propertyType === 'Node').length || 1;
  for (const p of m.listPrimitives()) {
    const t0 = tri(p); a += t0 * use;
    if (e > 0 && t0 > 200) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: 0, error: e, lockBorder: false });
    const t1 = tri(p); b += t1 * use;
    if (t1 < t0 * .9) console.log(m.getName().padEnd(34), String(t0).padStart(6), '→', String(t1).padStart(6), '×' + use);
  }
}
await doc.transform(prune({ keepLeaves: true, keepAttributes: true, keepExtras: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(out, doc);
console.log('삼각형 (배치 포함)', Math.round(a), '→', Math.round(b));
