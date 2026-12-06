# 에어록 배치 점검 (5.6) — 복도 · 에어록(hall.glb) 위에 우주복함 · 산소통 거치대 · 생명줄 고리 · 해치 위 환풍구를 게임 좌표 그대로 놓고 위에서 본다 → renders/airlock_plan.png
#   blender -b --factory-startup -P tools/airlock_plan.py      (Blender x, y, z = three x, −z, y)
import bpy, os, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'web', 'assets', 'hall.glb'))
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'web', 'assets', 'suitlocker.glb'))
lk = bpy.data.objects.new('LK', None); bpy.context.scene.collection.objects.link(lk)
for o in set(bpy.data.objects) - before:
    if o.parent is None and o is not lk: o.parent = lk
lk.location = (51.3, -7.4, 0); lk.rotation_euler = (0, 0, -math.pi / 2)      # 게임 yaw −π/2 (앞이 −x) = Blender z 축 −90°
def mk(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = 1.5; return m
def cyl(loc, r, h, m):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc); bpy.context.object.data.materials.append(m)
def box(loc, s, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = s; o.data.materials.append(m)
G, O, Y, R, B = mk('tank', (.15, .8, .3)), mk('ring', (1, .6, .1)), mk('vent', (1, 1, .2)), mk('hatch', (1, .15, .1)), mk('me', (.2, .6, 1))
for x, z in ((51.46, 6.03), (51.46, 6.3)): cyl((x, -z, .95), .1, .85, G)
box((49.23, -8.05, 1.05), (.08, .16, .16), O)
box((50.4, -6.6, 2.0), (.95, .95, .02), Y)
box((50.3, -5.88, 1.2), (1.9, .04, 2.4), R)
box((49.78, -8.05, 1.0), (.3, .3, .3), B)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.scene.collection.objects.link(cam)
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 6.2; cam.data.clip_start = .01; cam.data.clip_end = 10; cam.location = (50.4, -7.6, 2.15); cam.rotation_euler = (0, 0, 0)
bpy.context.scene.camera = cam
l = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = 4; bpy.context.scene.collection.objects.link(l)
w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.color = (.3, .3, .32)
sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 700, 700; sc.render.filepath = os.path.join(ROOT, 'renders', 'airlock_plan.png')
bpy.ops.render.render(write_still=True); print('done')
