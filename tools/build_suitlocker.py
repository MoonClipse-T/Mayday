# 에어록 우주복함 (5.6) → blender/22_우주복함.blend + web/assets/suitlocker.glb
#   blender -b --factory-startup -P tools/build_suitlocker.py
#   예전 suits.glb(폭 2.1 m 걸이)가 해치 앞까지 튀어나오고 산소통과 겹쳤다 → 벽에 붙는 폭 1.6 · 깊이 0.6 · 높이 2.15 m 함
#   원점 = 바닥 · 함 한가운데 · 앞 = Blender −Y (three +Z) · 뒤판은 +0.3 (hide.js BACK .3)
#   suit_L · suit_R : suits.glb 의 우주복(원점 = 걸이 고리) — 입으면 suit_L 을 숨긴다 · 숨으면 흔들린다
import bpy, os, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'web', 'assets', 'suits.glb'))
src = bpy.data.objects
keep = {'suit_L', 'suit_R'}
for o in list(src):
    if o.name not in keep: bpy.data.objects.remove(o, do_unlink=True)
root = bpy.data.objects.new('suitlocker', None); bpy.context.scene.collection.objects.link(root)

def mat(name, rgb, rough=.6, metal=0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    return m
M = {'body': mat('sl_body', (.3, .31, .33), .55, .4), 'dark': mat('sl_dark', (.05, .055, .06), .7, .2), 'steel': mat('sl_steel', (.5, .52, .55), .35, .9),
     'yellow': mat('sl_yellow', (.85, .62, .05), .5), 'light': mat('sl_light', (1, 1, 1), .3, emit=((.85, .93, 1), 1.2)),
     'green': mat('sl_led', (.1, 1, .3), .3, emit=((.1, 1, .3), 6)), 'blue': mat('sl_port', (.08, .25, .55), .4, .3), 'text': mat('sl_text', (.02, .02, .02), .8)}

def box(name, sx, sy, sz, m, loc):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(M[m]); o.parent = root; return o
def cyl(name, r, d, m, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=16, location=loc, rotation=rot); o = bpy.context.object; o.name = name
    o.data.materials.append(M[m]); o.parent = root; return o
def text(name, s, size, loc, m='text'):
    bpy.ops.object.text_add(location=loc, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.data.body = s; o.data.size = size
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.extrude = .002; bpy.ops.object.convert(target='MESH'); o = bpy.context.object; o.name = name
    o.data.materials.clear(); o.data.materials.append(M[m]); o.parent = root; return o

W, D, H = 1.6, .6, 2.15
box('sl_back', W, .03, H, 'body', (0, D / 2 - .015, H / 2))
for s in (-1, 1): box(f'sl_side{s}', .04, D, H, 'body', (s * (W / 2 - .02), 0, H / 2))
box('sl_top', W, D, .06, 'body', (0, 0, H - .03))
box('sl_header', W, .04, .2, 'dark', (0, -D / 2 + .02, H - .13))
box('sl_plinth', W, D, .08, 'dark', (0, 0, .04))
for i in range(8): box(f'sl_hz{i}', .1, .005, .08, 'yellow', (-W / 2 + .1 + i * .2, -D / 2 - .002, .04))
box('sl_div', .025, D - .06, H - .3, 'body', (0, .02, (H - .3) / 2 + .08))
box('sl_lamp', W - .1, .05, .02, 'light', (0, -.05, H - .23))
cyl('sl_bar', .015, W - .08, 'steel', (0, -.02, 1.98), (0, math.pi / 2, 0))
text('sl_sign', 'EVA SUIT', .1, (0, -D / 2 - .001, H - .13), 'yellow')
for k, x in (('1', -.4), ('2', .4)):
    cyl(f'sl_port{k}', .045, .05, 'blue', (x + .2, D / 2 - .04, 1.15), (math.pi / 2, 0, 0))
    cyl(f'sl_led{k}', .012, .01, 'green', (x + .2, D / 2 - .035, 1.3), (math.pi / 2, 0, 0))
    box(f'sl_tag{k}', .2, .005, .07, 'yellow', (x, D / 2 - .035, 1.62))
    text(f'sl_tagt{k}', 'EVA-' + k, .045, (x, D / 2 - .04, 1.62))
# 우주복 : 고리에 걸어 · 칸 가운데로 (0.77 배 — 팔이 칸 벽에 닿지 않게)
for n, x in (('suit_L', -.39), ('suit_R', .39)):
    o = bpy.data.objects[n]; o.parent = root; o.location = (x, -.04, 1.97); o.scale = (.77, .77, .77)

bpy.context.view_layer.update()
blend = os.path.join(ROOT, 'blender', '22_우주복함.blend'); bpy.ops.wm.save_as_mainfile(filepath=blend)
for o in bpy.context.view_layer.objects: o.select_set(True)
out = os.path.join(ROOT, 'web', 'assets', 'suitlocker.glb')
bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_format='GLB', export_apply=True, export_image_format='JPEG', export_image_quality=85,
                          export_yup=True, export_animations=False, export_cameras=False, export_lights=False)
# 미리보기 : 앞 비스듬히
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.scene.collection.objects.link(cam); cam.location = (1.6, -3.2, 1.5); cam.rotation_euler = (math.radians(84), 0, math.radians(26))
bpy.context.scene.camera = cam
for p, e in (((2, -3, 3), 600), ((-2, -2, 2), 300)):
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'POINT')); l.data.energy = e; l.location = p; bpy.context.scene.collection.objects.link(l)
w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.color = (.05, .05, .06)
sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 640, 640; sc.render.filepath = os.path.join(ROOT, 'renders', 'suitlocker.png')
try: sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError: pass
bpy.ops.render.render(write_still=True)
print('done', out, os.path.getsize(out))
