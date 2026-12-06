# =====================================================================
#  機体パーツの 3D モデルを Blender で作る
#   ・Blender の Python から実行する（MCP for Blender の execute_blender_code で
#     exec(open(このファイル).read()) とする）。作り直すときも同じ手順でよい（前の分は消してから作る）
#   ・シーン「Robo3D_Mech」に作る。ほかのシーンには触れない
#   ・座標はゲームと同じ考え方で書く：単位 m、x = 機体の正面、y = 機体の右、z = 上
#     （Blender の向きへは G() で直す。右は Blender の -Y になる）
#   ・パーツごとに根元の空オブジェクト（カスタムプロパティ part = "cat/id"）を置き、その下に部品をつなぐ。
#     書き出し（export_mech_models.py）は根元から下を、根元を原点として書き出す
#   ・動かす関節（hip.R など）は空オブジェクト。ゲーム側（js/mech3d.js）が名前で探して回す
#   ・色はマテリアル名 M_rrggbb（光るものは GLOW_rrggbb）。書き出しでは頂点の色になる
#
#  パーツの原点と高さ（ゲーム側の組み立て。js/mech3d.js）
#   legs     … 機体中心の地面。mount = 胴体の原点（腰のバーの高さ）、anim = 動かし方（ik2 / tank / hover / spider）
#   torso    … 腰のバーの高さ・機体中心。top = 頭の台の高さ、shoulder = 肩の高さ
#   headCpu  … 頭部Aソケット（JOINTS.headA）、headReg … 頭部Bソケット（JOINTS.headB）
#   arm      … 右の肩関節（JOINTS.shoulder）。左はゲーム側で左右反転
#   common/shoulder … 肩関節のキャップ（腕が無くても付く）
# =====================================================================
import bpy, bmesh, math
from mathutils import Vector, Matrix

SCENE_NAME = 'Robo3D_Mech'
ROOT_COLL = 'robo3d_parts'

# 細かさ：球・円柱の分割数と、箱の角の丸めの段数にかける倍率（ゲームを軽くするため、書いてある数より粗く作る）
#   1.0 にすると、それぞれの呼び出しに書いた分割数のまま作る
DETAIL = 0.6
THIN = 0.05   # これより細い円柱は、ふたを付けない（端はほとんど見えないので）


def detail(n, lo):
    """分割数 n を DETAIL 倍に減らす（lo より少なくはしない。もともと lo より少なければそのまま）"""
    return n if n <= lo else max(lo, round(n * DETAIL))

def G(x, y, z):
    """ゲームの向き（x 前・y 右・z 上）→ Blender の座標"""
    return Vector((x, -y, z))


# ------------------------------------------------------------ シーンとコレクション
def get_scene():
    sc = bpy.data.scenes.get(SCENE_NAME)
    if sc is None:
        sc = bpy.data.scenes.new(SCENE_NAME)
    return sc


def clear_scene(sc, name=None):
    """コレクション name（既定 ROOT_COLL）を中身ごと消して作り直す"""
    ROOT = name or ROOT_COLL
    coll = bpy.data.collections.get(ROOT)
    if coll:
        for c in list(coll.children_recursive) + [coll]:
            for o in list(c.objects):
                data = o.data
                bpy.data.objects.remove(o, do_unlink=True)
                if data is not None and data.users == 0 and isinstance(data, bpy.types.Mesh):
                    bpy.data.meshes.remove(data)
        for c in list(coll.children_recursive):
            bpy.data.collections.remove(c)
        bpy.data.collections.remove(coll)
    coll = bpy.data.collections.new(ROOT)
    sc.collection.children.link(coll)
    return coll


# ------------------------------------------------------------ マテリアル
def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(hexstr, glow=False):
    h = hexstr.lstrip('#').lower()
    name = ('GLOW_' if glow else 'M_') + h
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    rgb = [srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    m.diffuse_color = (*rgb, 1)
    m['hex'] = '#' + h
    m['glow'] = bool(glow)
    if m.node_tree:
        bsdf = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if bsdf:
            ins = {i.identifier: i for i in bsdf.inputs}
            if 'Base Color' in ins: ins['Base Color'].default_value = (*rgb, 1)
            if 'Roughness' in ins: ins['Roughness'].default_value = 0.55
            if 'Metallic' in ins: ins['Metallic'].default_value = 0.2
            if glow:
                if 'Emission Color' in ins: ins['Emission Color'].default_value = (*rgb, 1)
                if 'Emission Strength' in ins: ins['Emission Strength'].default_value = 3.0
    return m


# ------------------------------------------------------------ 部品（ノード）と形
class Node:
    """1つのオブジェクト。形を足していき、finish() で作る（形が無ければ空オブジェクト）"""

    def __init__(self, coll, name, parent=None, loc=(0, 0, 0)):
        self.coll, self.name, self.parent, self.loc = coll, name, parent, loc
        self.bm = bmesh.new()
        self.mats = []
        self.obj = None

    def mat_index(self, m):
        if m not in self.mats:
            self.mats.append(m)
        return self.mats.index(m)

    def append(self, tmp, m, smooth=True):
        """一時的な bmesh を、マテリアルを付けてこのノードに足す"""
        mi = self.mat_index(m)
        for f in tmp.faces:
            f.material_index = mi
            f.smooth = smooth
        me = bpy.data.meshes.new('_tmp')
        tmp.to_mesh(me)
        tmp.free()
        self.bm.from_mesh(me)
        bpy.data.meshes.remove(me)

    def finish(self):
        if len(self.bm.faces):
            me = bpy.data.meshes.new(self.name)
            self.bm.to_mesh(me)
            for m in self.mats:
                me.materials.append(m)
            try:
                me.set_sharp_from_angle(angle=math.radians(40))
            except Exception:
                pass
            o = bpy.data.objects.new(self.name, me)
        else:
            o = bpy.data.objects.new(self.name, None)
            o.empty_display_size = 0.12
            o.empty_display_type = 'PLAIN_AXES'
        self.bm.free()
        o['node'] = self.name   # ゲーム側で使う名前（オブジェクト名は重なると .001 が付くので使わない）
        self.coll.objects.link(o)
        if self.parent is not None:
            o.parent = self.parent.obj
        o.location = G(*self.loc)
        self.obj = o
        return o


def box(n, x0, x1, y0, y1, z0, z1, m, bevel=0.0, segs=2):
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    sx, sy, sz = x1 - x0, y1 - y0, z1 - z0
    bmesh.ops.scale(tmp, vec=(sx, sy, sz), verts=tmp.verts)
    if bevel > 0:
        b = min(bevel, sx / 2 - 1e-3, sy / 2 - 1e-3, sz / 2 - 1e-3)
        bmesh.ops.bevel(tmp, geom=list(tmp.edges) + list(tmp.verts), offset=b, segments=detail(segs, 1),
                        affect='EDGES', profile=0.5)
    c = G((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    # Blender では y が反転しているが、箱は左右対称なので大きさはそのままでよい
    bmesh.ops.translate(tmp, vec=c, verts=tmp.verts)
    n.append(tmp, m, smooth=bevel > 0)


def cyl(n, a, b, r, m, segs=12, r2=None, smooth=True):
    """点 a から点 b への円柱（r2 を渡すと先が細い円錐台）"""
    A, B = G(*a), G(*b)
    d = B - A
    L = d.length
    tmp = bmesh.new()
    bmesh.ops.create_cone(tmp, cap_ends=max(r, r2 or 0) > THIN, cap_tris=False, segments=detail(segs, 6),
                          radius1=r, radius2=r if r2 is None else r2, depth=L)
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(tmp, matrix=Matrix.Translation((A + B) / 2) @ rot, verts=tmp.verts)
    n.append(tmp, m, smooth=smooth)


def sphere(n, c, r, m, scale=(1, 1, 1), segs=16, rings=10, keep=None):
    """球。keep(x, y, z) を渡すと、面の中心（ゲームの向き・球の中心からの位置）が True の面だけ残す"""
    tmp = bmesh.new()
    bmesh.ops.create_uvsphere(tmp, u_segments=detail(segs, 6), v_segments=detail(rings, 4), radius=r)
    bmesh.ops.scale(tmp, vec=(scale[0], scale[1], scale[2]), verts=tmp.verts)
    if keep:
        drop = []
        for f in tmp.faces:
            p = f.calc_center_median()
            if not keep(p.x, -p.y, p.z):
                drop.append(f)
        bmesh.ops.delete(tmp, geom=drop, context='FACES')
    bmesh.ops.translate(tmp, vec=G(*c), verts=tmp.verts)
    n.append(tmp, m)


# ------------------------------------------------------------ パーツの根元
def part_root(coll, part, loc=(0, 0, 0), parent=None, **meta):
    sub = bpy.data.collections.new(part)
    coll.children.link(sub)
    root = Node(sub, 'part:' + part, parent, loc)
    o = root.finish()
    o['part'] = part
    for k, v in meta.items():
        o[k] = v
    return sub, root


# ------------------------------------------------------------ 各パーツ
C = dict(
    frame='#4b5055', joint='#6a7177', strut='#3e4246', outline='#1d1c19',
)


def build_shoulder(coll, parent, loc):
    sub, root = part_root(coll, 'common/shoulder', loc, parent)
    n = Node(sub, 'shoulderCap', root)
    sphere(n, (0, 0, 0), 0.3, material('#6d6a62'), segs=16, rings=10)
    cyl(n, (0, -0.32, 0), (0, -0.05, 0), 0.1, material(C['frame']))   # 胴体へつなぐ軸
    n.finish()
    return root


def build_torso_std(coll, parent, loc):
    sub, root = part_root(coll, 'torso/t_std', loc, parent, top=0.7, shoulder=0.45)
    n = Node(sub, 'torso', root)
    body = material('#b5b0a2')
    box(n, -0.65, 0.6, -0.68, 0.68, -0.15, 0.7, body, bevel=0.13, segs=3)
    box(n, -0.5, 0.0, -0.5, 0.5, 0.66, 0.74, material('#9c978a'), bevel=0.03)          # 上面のパネル
    box(n, 0.25, 0.37, -0.695, 0.695, -0.08, 0.715, material('#d98b2b'), bevel=0.02)  # 帯
    for k in (-1, 1):                                                                   # 背面の排気口
        box(n, -0.69, -0.6, k * 0.3 - 0.14, k * 0.3 + 0.14, 0.12, 0.45, material('#5a5850'), bevel=0.02)
        for i in range(3):
            box(n, -0.705, -0.66, k * 0.3 - 0.11, k * 0.3 + 0.11, 0.17 + i * 0.1, 0.2 + i * 0.1, material(C['outline']))
    cyl(n, (0.1, -0.8, 0.45), (0.1, 0.8, 0.45), 0.09, material(C['frame']))          # 肩のバー
    n.finish()
    return root


def build_cpu(coll, parent, loc, pid, color):
    """頭部A（回路ユニット）：共通のドームに、種類ごとの色のバイザー"""
    sub, root = part_root(coll, 'headCpu/' + pid, loc, parent)
    n = Node(sub, 'dome', root)
    sphere(n, (0, 0, 0), 0.34, material('#d6d2c6'), scale=(1, 1, 0.78), segs=20, rings=12,
           keep=lambda x, y, z: z > -0.01)
    cyl(n, (0, 0, -0.06), (0, 0, 0.0), 0.34, material('#d6d2c6'), segs=20)   # 台
    n.finish()
    v = Node(sub, 'visor', root)
    sphere(v, (0, 0, 0), 0.352, material(color, glow=True), scale=(1, 1, 0.79), segs=20, rings=12,
           keep=lambda x, y, z: abs(math.atan2(y, x)) < 0.9 and 0.05 < z < 0.17)
    v.finish()
    return root


CPU_COLORS = {'cpu_s': '#6fa8dc', 'cpu_m': '#7cc48f', 'cpu_x': '#e6a85c'}   # parts-art.js と同じ色




def prism(n, pts, z0, z1, m):
    """上から見た多角形 pts（ゲームの x, y）を z0〜z1 の厚さにした柱（角ばった面）"""
    tmp = bmesh.new()
    vb = [tmp.verts.new(G(x, y, z0)) for x, y in pts]
    vt = [tmp.verts.new(G(x, y, z1)) for x, y in pts]
    N = len(pts)
    tmp.faces.new(vb)
    tmp.faces.new(vt)
    for i in range(N):
        j = (i + 1) % N
        tmp.faces.new((vb[i], vb[j], vt[j], vt[i]))
    bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
    n.append(tmp, m, smooth=False)


# ------------------------------------------------------------ 頭部B（原点＝頭部Bソケット）
# fx_<動き>_<速さ> という名前の部品は、光り方をゲーム側で動かす（js/mech3d.js の fx）。pulse = sin で明滅
def reg_housing(sub, root):
    n = Node(sub, 'housing', root)
    box(n, -0.22, 0.18, -0.26, 0.26, 0.0, 0.28, material('#6e6b63'), bevel=0.06)
    box(n, -0.2, 0.1, -0.2, 0.2, 0.28, 0.31, material('#2d2d2a'), bevel=0.01)       # 上面の溝
    return n


def antenna(n, a, b):
    dark = material('#2d2d2a')
    cyl(n, a, b, 0.025, dark, segs=8)
    sphere(n, b, 0.045, dark, segs=8, rings=6)


def reg_lamp(sub, root):
    lamp = Node(sub, 'lamp', root)
    sphere(lamp, (0, 0, 0.31), 0.065, material('#ffd56a', glow=True), segs=10, rings=6)
    lamp.finish()


def build_reg_b(coll, parent, loc):
    sub, root = part_root(coll, 'headReg/reg_b', loc, parent)
    n = reg_housing(sub, root)
    antenna(n, (-0.12, -0.17, 0.28), (-0.55, -0.35, 0.8))   # 左後ろへ1本
    n.finish()
    reg_lamp(sub, root)
    return root


def build_reg_p(coll, parent, loc):
    sub, root = part_root(coll, 'headReg/reg_p', loc, parent)
    n = reg_housing(sub, root)
    for k in (-1, 1):                                       # 左右の後ろへ2本
        antenna(n, (-0.12, k * 0.17, 0.28), (-0.6, k * 0.4, 0.85))
    n.finish()
    reg_lamp(sub, root)
    return root


def build_reg_o(coll, parent, loc):
    sub, root = part_root(coll, 'headReg/reg_o', loc, parent)
    n = reg_housing(sub, root)
    prism(n, [(-0.2, -0.25), (-0.6, -0.45), (-0.3, -0.1)], 0.08, 0.2, material('#6e6b63'))   # 左後ろの翼
    antenna(n, (-0.1, 0.17, 0.28), (-0.35, 0.3, 0.6))
    n.finish()
    slot = Node(sub, 'fx_pulse_9', root)                    # 赤く明滅するリミッター解除の窓
    box(slot, -0.18, -0.06, -0.2, 0.2, 0.27, 0.335, material('#ff5a28', glow=True))
    slot.finish()
    reg_lamp(sub, root)
    return root


# ------------------------------------------------------------ 胴体（原点＝腰のバーの高さ・機体中心）
def shoulder_bar(n, z):
    cyl(n, (0.1, -0.8, z), (0.1, 0.8, z), 0.09, material(C['frame']))


def build_torso_light(coll, parent, loc):
    sub, root = part_root(coll, 'torso/t_light', loc, parent, top=0.6, shoulder=0.42)
    n = Node(sub, 'torso', root)
    frame = material(C['frame'])
    box(n, -0.45, 0.35, -0.38, 0.38, -0.12, 0.32, frame, bevel=0.05)                  # 骨組みの芯
    for x in (-0.3, 0.0, 0.25):                                                       # 横の骨
        cyl(n, (x, -0.5, 0.2), (x, 0.5, 0.2), 0.05, frame, segs=8)
    prism(n, [(0.55, 0), (0.3, 0.6), (-0.5, 0.55), (-0.65, 0), (-0.5, -0.55), (0.3, -0.6)], 0.3, 0.55, material('#c9c6bb'))
    box(n, -0.45, 0.25, -0.08, 0.08, 0.54, 0.6, material('#d98b2b'))                  # 帯
    box(n, -0.62, -0.42, -0.25, 0.25, 0.02, 0.28, material('#8a877d'), bevel=0.03)     # 背中の電池
    shoulder_bar(n, 0.42)
    n.finish()
    return root


def build_torso_heavy(coll, parent, loc):
    sub, root = part_root(coll, 'torso/t_heavy', loc, parent, top=0.92, shoulder=0.5)
    n = Node(sub, 'torso', root)
    plate = material('#a19c8e')
    box(n, -0.78, 0.72, -0.82, 0.82, -0.15, 0.85, material('#8c877a'), bevel=0.1, segs=2)
    for y0, y1 in ((-0.7, -0.15), (0.15, 0.7)):                                        # 上面の装甲板
        box(n, -0.6, 0.55, y0, y1, 0.82, 0.9, plate, bevel=0.03)
    for x, y in ((-0.5, -0.6), (0.45, -0.6), (-0.5, 0.6), (0.45, 0.6)):               # 鋲
        cyl(n, (x, y, 0.85), (x, y, 0.93), 0.05, material('#5d5a52'), segs=8)
    for k in (-1, 1):                                                                  # 横の増加装甲
        box(n, -0.7, 0.6, k * 0.82 - 0.05, k * 0.82 + 0.05, -0.05, 0.7, plate, bevel=0.03)
        cyl(n, (-0.9, k * 0.45, 0.15), (-0.9, k * 0.45, 1.05), 0.075, material('#3b3b38'), segs=10)   # 背中の排気管
    box(n, -0.86, -0.76, -0.6, 0.6, 0.05, 0.7, plate, bevel=0.03)                     # 背面の装甲
    shoulder_bar(n, 0.5)
    n.finish()
    return root


def build_torso_gen(coll, parent, loc):
    sub, root = part_root(coll, 'torso/t_gen', loc, parent, top=0.78, shoulder=0.45)
    n = Node(sub, 'torso', root)
    box(n, -0.72, 0.6, -0.72, 0.72, -0.15, 0.72, material('#a5adb5'), bevel=0.22, segs=3)
    cyl(n, (-0.25, 0, 0.6), (-0.25, 0, 0.78), 0.42, material('#3a4650'), segs=20)    # ジェネレーターの筐体
    for k in (-1, 1):                                                                  # 横の放熱板
        for i in range(4):
            x = -0.35 + i * 0.18
            box(n, x - 0.03, x + 0.03, k * 0.72 - 0.06, k * 0.72 + 0.06, 0.05, 0.55, material('#7d858d'))
    shoulder_bar(n, 0.45)
    n.finish()
    core = Node(sub, 'fx_pulse_4', root)                     # 脈打つ炉心の光（筐体の周りの輪・背面の窓）
    glow = material('#78dcff', glow=True)
    cyl(core, (-0.25, 0, 0.62), (-0.25, 0, 0.7), 0.5, glow, segs=20)
    for k in (-1, 1):
        box(core, -0.74, -0.68, k * 0.25 - 0.06, k * 0.25 + 0.06, 0.08, 0.5, glow)
    core.finish()
    return root


# ------------------------------------------------------------ 腕（原点＝右の肩関節）
def build_gatling(coll, parent, loc):
    sub, root = part_root(coll, 'arm/gatling', loc, parent, muzzle=1.55)
    n = Node(sub, 'body', root)
    body = material('#a0926a')
    box(n, -0.2, 0.8, -0.27, 0.27, -0.25, 0.25, body, bevel=0.07)
    box(n, -0.1, 0.55, 0.26, 0.36, -0.18, 0.12, material('#7a6f50'), bevel=0.03)    # 外側の弾倉
    box(n, 0.62, 0.7, -0.275, 0.275, -0.255, 0.255, material('#3b3b38'))           # 前の縁
    n.finish()
    spin = Node(sub, 'spin', root, loc=(0.8, 0, 0))                                   # 回る銃身（ゲーム側で回す）
    dark = material('#3b3b38')
    cyl(spin, (0, 0, 0), (0.1, 0, 0), 0.17, dark, segs=12)
    for i in range(3):
        a = math.radians(90 + 120 * i)
        y, z = math.cos(a) * 0.11, math.sin(a) * 0.11
        cyl(spin, (0.05, y, z), (0.74, y, z), 0.045, dark, segs=8)
    cyl(spin, (0.25, 0, 0), (0.33, 0, 0), 0.18, material('#55524a'), segs=12)       # 銃身をまとめる輪
    spin.finish()
    return root


def build_cannon(coll, parent, loc):
    sub, root = part_root(coll, 'arm/cannon', loc, parent, muzzle=1.9)
    n = Node(sub, 'body', root)
    box(n, -0.35, 0.6, -0.32, 0.32, -0.27, 0.27, material('#7f8a6e'), bevel=0.08)
    box(n, -0.25, 0.4, 0.31, 0.38, -0.15, 0.15, material('#5e6752'), bevel=0.02)     # 外側の装甲
    dark = material('#4a4f44')
    cyl(n, (0.55, 0, 0), (1.8, 0, 0), 0.13, dark, segs=14)                          # 砲身
    cyl(n, (0.55, 0, 0), (0.85, 0, 0), 0.17, material('#3d4138'), segs=14)            # 根元の太い所
    box(n, 1.72, 1.92, -0.18, 0.18, -0.18, 0.18, material('#2f322c'), bevel=0.03)    # 砲口の制退器
    n.finish()
    return root


def build_missile(coll, parent, loc):
    sub, root = part_root(coll, 'arm/missile', loc, parent, muzzle=0.7)
    n = Node(sub, 'body', root)
    box(n, -0.45, 0.7, -0.42, 0.42, -0.3, 0.3, material('#8a7d70'), bevel=0.06)
    for i in range(3):                                       # 上を向いた発射筒（垂直発射）
        for j in range(2):
            x, y = -0.05 + i * 0.27, -0.17 + j * 0.34
            cyl(n, (x, y, 0.22), (x, y, 0.315), 0.1, material('#2b2a28'), segs=12)
            sphere(n, (x, y, 0.27), 0.06, material('#c9c2b0'), segs=8, rings=6)   # ミサイルの頭
    box(n, 0.6, 0.7, -0.425, 0.425, -0.305, 0.305, material('#c94a3a'))
    n.finish()
    return root


def build_flamer(coll, parent, loc):
    sub, root = part_root(coll, 'arm/flamer', loc, parent, muzzle=1.25)
    n = Node(sub, 'body', root)
    tank = material('#c2702f')
    cyl(n, (-0.5, 0, 0.02), (0.0, 0, 0.02), 0.27, tank, segs=16)                    # 燃料タンク
    for x in (-0.5, 0.0):
        sphere(n, (x, 0, 0.02), 0.27, tank, scale=(0.45, 1, 1), segs=16, rings=8)
    box(n, -0.05, 0.95, -0.18, 0.18, -0.18, 0.18, material('#6c6a63'), bevel=0.05)
    box(n, 0.92, 1.25, -0.12, 0.12, -0.12, 0.12, material('#3a3936'), bevel=0.02)   # ノズル
    cyl(n, (-0.15, 0.2, 0.2), (0.4, 0.12, 0.17), 0.04, material('#3a3936'), segs=8)  # 燃料の管
    n.finish()
    pilot = Node(sub, 'fx_pulse_25', root)                   # 種火
    sphere(pilot, (1.28, 0, -0.08), 0.06, material('#50a0ff', glow=True), segs=8, rings=6)
    pilot.finish()
    return root


def build_blade(coll, parent, loc):
    sub, root = part_root(coll, 'arm/blade', loc, parent, muzzle=2.1)
    n = Node(sub, 'body', root)
    box(n, -0.15, 0.5, -0.22, 0.22, -0.22, 0.22, material('#6f6c66'), bevel=0.05)
    box(n, 0.4, 0.48, -0.26, 0.26, -0.12, 0.12, material('#3a3936'), bevel=0.02)     # 鍔
    w = lambda x: 0.15 * (2.1 - x) / 1.7
    prism(n, [(0.45, -w(0.45)), (0.95, -w(0.95)), (0.95, w(0.95)), (0.45, w(0.45))], -0.035, 0.035, material('#d0d0d0'))
    n.finish()
    heat = Node(sub, 'fx_pulse_6', root)                     # 赤熱した刃先
    prism(heat, [(0.95, -w(0.95)), (1.5, -w(1.5)), (1.5, w(1.5)), (0.95, w(0.95))], -0.03, 0.03, material('#ff9a3c', glow=True))
    prism(heat, [(1.5, -w(1.5)), (2.1, 0), (1.5, w(1.5))], -0.025, 0.025, material('#ff4a1c', glow=True))
    heat.finish()
    return root


# ------------------------------------------------------------ 脚部（原点＝機体中心の地面）
# 腰・膝・足首の2本の骨の脚（二脚・逆関節）。歩き方の値は meta に入れ、ゲーム側（js/mech3d.js の ik2）が使う
#   knee：膝の曲がる向き（1 = 前・-1 = 後ろ）、stride：足を前後に出す幅（m）、freq：歩く速さの倍率、
#   lift：足を上げる高さ（m）、hop：弾む高さ（m）
BIPED = dict(mount=1.05, hipX=-0.45, hipY=0.45, thigh=0.7, shin=0.68, ankle=0.15,
             knee=1, stride=0.5, freq=1.0, lift=0.28, hop=0.0)
RJOINT = dict(mount=1.1, hipX=-0.45, hipY=0.5, thigh=0.6, shin=0.85, ankle=0.12,
              knee=-1, stride=0.6, freq=1.2, lift=0.3, hop=0.07)


def ik_legs_root(coll, parent, loc, pid, P):
    sub, root = part_root(coll, 'legs/' + pid, loc, parent, anim='ik2', **P)
    pel = Node(sub, 'pelvis', root)
    cyl(pel, (P['hipX'], -P['hipY'], P['mount']), (P['hipX'], P['hipY'], P['mount']), 0.09, material(C['frame']))
    pel.finish()
    return sub, root


def build_biped(coll, parent, loc):
    B = BIPED
    sub, root = ik_legs_root(coll, parent, loc, 'biped', B)
    armor, strut, joint = material('#8d8a80'), material(C['strut']), material(C['joint'])
    for k, sfx in ((1, 'R'), (-1, 'L')):
        hip = Node(sub, 'hip.' + sfx, root, loc=(B['hipX'], k * B['hipY'], B['mount']))
        sphere(hip, (0, 0, 0), 0.15, joint, segs=12, rings=8)
        hip.finish()
        th = Node(sub, 'thigh.' + sfx, hip)
        box(th, -0.11, 0.11, -0.1, 0.1, -B['thigh'], 0, strut, bevel=0.03)
        box(th, 0.06, 0.16, -0.13, 0.13, -B['thigh'] + 0.12, -0.1, armor, bevel=0.03)
        th.finish()
        knee = Node(sub, 'knee.' + sfx, hip, loc=(0, 0, -B['thigh']))
        sphere(knee, (0, 0, 0), 0.13, joint, segs=12, rings=8)
        knee.finish()
        sh = Node(sub, 'shin.' + sfx, knee)
        box(sh, -0.13, 0.13, -0.14, 0.14, -B['shin'] + 0.05, 0.02, armor, bevel=0.05)
        box(sh, 0.12, 0.16, -0.08, 0.08, -B['shin'] + 0.15, -0.08, material('#5a5850'), bevel=0.015)   # すねの線
        sh.finish()
        ank = Node(sub, 'ankle.' + sfx, knee, loc=(0, 0, -B['shin']))
        sphere(ank, (0, 0, 0), 0.1, joint, segs=10, rings=6)
        ank.finish()
        ft = Node(sub, 'foot.' + sfx, ank)
        box(ft, -0.42, 0.42, -0.2, 0.2, -B['ankle'], 0.05, armor, bevel=0.06)
        box(ft, 0.2, 0.32, -0.205, 0.205, -B['ankle'] + 0.01, 0.06, material('#5a5850'), bevel=0.01)
        ft.finish()
    return root


def build_rjoint(coll, parent, loc):
    R = RJOINT
    sub, root = ik_legs_root(coll, parent, loc, 'rjoint', R)
    armor, strut, joint = material('#9a8466'), material(C['strut']), material(C['joint'])
    for k, sfx in ((1, 'R'), (-1, 'L')):
        hip = Node(sub, 'hip.' + sfx, root, loc=(R['hipX'], k * R['hipY'], R['mount']))
        sphere(hip, (0, 0, 0), 0.15, joint, segs=12, rings=8)
        hip.finish()
        th = Node(sub, 'thigh.' + sfx, hip)
        box(th, -0.1, 0.1, -0.09, 0.09, -R['thigh'], 0, strut, bevel=0.03)
        box(th, -0.15, 0.15, -0.14, 0.14, -R['thigh'] + 0.12, -0.08, armor, bevel=0.05)   # 太ももの装甲
        th.finish()
        knee = Node(sub, 'knee.' + sfx, hip, loc=(0, 0, -R['thigh']))
        sphere(knee, (0, 0, 0), 0.18, material('#6a5a44'), segs=12, rings=8)
        knee.finish()
        sh = Node(sub, 'shin.' + sfx, knee)
        box(sh, -0.07, 0.07, -0.08, 0.08, -R['shin'], 0, strut, bevel=0.02)
        cyl(sh, (0.1, 0, -0.1), (0.1, 0, -R['shin'] + 0.15), 0.04, material('#8a8f94'), segs=8)   # 緩衝器
        sh.finish()
        ank = Node(sub, 'ankle.' + sfx, knee, loc=(0, 0, -R['shin']))
        sphere(ank, (0, 0, 0), 0.09, joint, segs=10, rings=6)
        ank.finish()
        ft = Node(sub, 'foot.' + sfx, ank)
        prism(ft, [(0.7, 0), (-0.1, -0.25), (-0.1, 0.25)], -R['ankle'], -R['ankle'] + 0.12, armor)   # 前へとがった足
        box(ft, -0.3, -0.05, -0.06, 0.06, -R['ankle'], -R['ankle'] + 0.08, strut)                      # かかとの爪
        ft.finish()
    return root


def build_tank(coll, parent, loc):
    sub, root = part_root(coll, 'legs/tank', loc, parent, anim='tank', mount=0.85, pitch=0.28)
    n = Node(sub, 'hull', root)
    box(n, -0.85, 0.65, -0.5, 0.5, 0.35, 0.8, material(C['frame']), bevel=0.05)
    for k in (-1, 1):
        c = k * 0.775
        box(n, -1.25, 1.1, c - 0.275, c + 0.275, 0.0, 0.62, material('#2f312d'), bevel=0.26, segs=4)   # 履帯
        box(n, -0.9, 0.7, c - 0.16, c + 0.16, 0.6, 0.68, material('#5f6258'), bevel=0.02)             # 泥よけ
        for x in (-0.85, -0.3, 0.25, 0.75):                                                            # 転輪
            cyl(n, (x, c + k * 0.26, 0.28), (x, c + k * 0.3, 0.28), 0.2, material('#555a50'), segs=12)
    n.finish()
    for k, sfx in ((1, 'R'), (-1, 'L')):
        cl = Node(sub, 'cleats.' + sfx, root, loc=(0, k * 0.775, 0))   # 履帯の突起（ゲーム側で前へ流す）
        x = -0.95
        while x < 0.62:
            box(cl, x - 0.035, x + 0.035, -0.27, 0.27, 0.6, 0.65, material('#555a50'))
            x += 0.28
        cl.finish()
    return root


def build_hover(coll, parent, loc):
    sub, root = part_root(coll, 'legs/hover', loc, parent, anim='hover', mount=0.95)
    n = Node(sub, 'hull', root)
    body, dark = material('#6c8aa0'), material('#3d5566')
    sphere(n, (-0.2, 0, 0.5), 1.0, body, scale=(1.3, 1.2, 0.3), segs=32, rings=12)
    sphere(n, (-0.2, 0, 0.4), 1.0, dark, scale=(1.34, 1.24, 0.12), segs=32, rings=8)     # 下の縁（スカート）
    sphere(n, (-0.2, 0, 0.5), 1.0, dark, scale=(1.05, 0.95, 0.33), segs=32, rings=12)    # 上面の溝の輪
    sphere(n, (-0.2, 0, 0.5), 1.0, body, scale=(0.95, 0.85, 0.345), segs=32, rings=12)
    for k in (-1, 1):                                                                     # 後ろの噴射口
        cyl(n, (-1.1, k * 0.55, 0.55), (-1.5, k * 0.55, 0.55), 0.22, dark, segs=14)
    n.finish()
    jet = Node(sub, 'fx_pulse_40', root)
    for k in (-1, 1):
        cyl(jet, (-1.5, k * 0.55, 0.55), (-1.53, k * 0.55, 0.55), 0.15, material('#9fe0ff', glow=True), segs=14)
    jet.finish()
    return root


SPIDER_ANGS = (0.7, 1.57, 2.4)   # 脚の向き（正面からの角度。parts-art.js の spider と同じ）


def build_spider(coll, parent, loc):
    sub, root = part_root(coll, 'legs/spider', loc, parent, anim='spider', mount=1.05)
    body, strut, foot = material('#7d7466'), material(C['strut']), material('#4a463e')
    n = Node(sub, 'body', root)
    sphere(n, (-0.15, 0, 0.8), 0.7, body, scale=(1, 1, 0.42), segs=24, rings=10)
    sphere(n, (-0.15, 0, 0.62), 0.5, material(C['frame']), scale=(1, 1, 0.5), segs=16, rings=8)
    n.finish()
    for k, sfx in ((1, 'R'), (-1, 'L')):
        for i, a in enumerate(SPIDER_ANGS):
            leg = Node(sub, 'leg.%s%d' % (sfx, i), root, loc=(-0.15, 0, 0.8))   # x を外向きにした脚
            sphere(leg, (0.55, 0, 0), 0.12, material(C['joint']), segs=10, rings=6)
            cyl(leg, (0.55, 0, 0), (1.0, 0, 0.35), 0.08, strut, segs=8)
            sphere(leg, (1.0, 0, 0.35), 0.17, body, segs=12, rings=8)
            cyl(leg, (1.0, 0, 0.35), (1.6, 0, -0.7), 0.07, strut, segs=8, r2=0.04)
            sphere(leg, (1.6, 0, -0.7), 0.12, foot, segs=10, rings=6)
            o = leg.finish()
            o.rotation_euler = (0, 0, -k * a)   # 右（ゲームの +y）は Blender の -Y なので、右の脚は負の向きに回す
    return root


# ------------------------------------------------------------ 脚の姿勢（js/mech3d.js の legIK と同じ計算）
def leg_ik(dx, dz, L1, L2, knee=1):
    """腰から足首までの前方 dx・上下 dz（下が負）→ 腰の角度・膝の角度（足先を前へ振る向きが正）。knee = -1 は膝が後ろ"""
    d = min(math.hypot(dx, dz), (L1 + L2) * 0.999)
    a = math.atan2(dx, -dz)
    b = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
    k = math.acos(max(-1, min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))))
    return a + knee * b, -knee * (math.pi - k)


def pose_ik_legs(legs_root, P, foot_x=(0.0, 0.0)):
    nodes = {o.get('node'): o for o in legs_root.obj.children_recursive}
    for sfx, fx in zip(('R', 'L'), foot_x):
        th, kn = leg_ik(fx - P['hipX'], P['ankle'] - P['mount'], P['thigh'], P['shin'], P['knee'])
        # 足先を前へ振る角度 θ は、Blender の Y 軸まわりでは -θ（Y まわりの正の回転は下向きの脚を後ろへ振る）
        nodes['hip.' + sfx].rotation_euler = (0, -th, 0)
        nodes['knee.' + sfx].rotation_euler = (0, -kn, 0)
        nodes['ankle.' + sfx].rotation_euler = (0, th + kn, 0)


# ------------------------------------------------------------ 組み立て（Blender で見るための並べ方）
#   見本：初期の機体（二脚・標準胴体・cpu_m・reg_b・左ガトリング・右キャノン）を組んだもの
#   その後ろに、ほかのパーツを2列に並べる（書き出しはパーツごとなので、並べ方はゲームに関係しない）
def build_all():
    sc = get_scene()
    coll = clear_scene(sc)
    rig = bpy.data.collections.new('assembly')
    coll.children.link(rig)
    asm = Node(rig, 'mech_preview')
    asm.finish()
    legs = build_biped(coll, asm, (0, 0, 0))
    pose_ik_legs(legs, BIPED)
    torso = build_torso_std(coll, asm, (0, 0, BIPED['mount']))
    build_cpu(coll, torso, (0.3, 0, 0.7), 'cpu_m', CPU_COLORS['cpu_m'])
    build_reg_b(coll, torso, (-0.2, 0, 0.7))
    for k in (1, -1):
        sh = build_shoulder(coll, torso, (0.1, k * 0.95, 0.45))
        if k < 0:
            sh.obj.scale = (1, -1, 1)   # 左は左右反転（ゲーム側も同じ）
        (build_gatling if k < 0 else build_cannon)(coll, sh, (0, 0, 0))

    gal = Node(rig, 'gallery')
    gal.finish()
    row1 = [(build_rjoint, 0), (build_tank, 0), (build_hover, 0), (build_spider, 0),
            (build_torso_light, 1), (build_torso_heavy, 1), (build_torso_gen, 1)]
    row2 = [(lambda c, p, l: build_cpu(c, p, l, 'cpu_s', CPU_COLORS['cpu_s']), 1.5),
            (lambda c, p, l: build_cpu(c, p, l, 'cpu_x', CPU_COLORS['cpu_x']), 1.5),
            (build_reg_p, 1.5), (build_reg_o, 1.5), (build_missile, 1.5), (build_flamer, 1.5), (build_blade, 1.5)]
    for x, row in ((-6, row1), (-10, row2)):
        for i, (fn, z) in enumerate(row):
            r = fn(coll, gal, (x, (i - (len(row) - 1) / 2) * 3.6, z))
            if fn is build_rjoint:
                pose_ik_legs(r, RJOINT)
    return sc


# 実行したときだけ作る（build_enemies.py などが部品作りの関数だけを使うときは __name__ を 'lib' にして読み込む）
if __name__ == '__main__':
    sc = build_all()
    print('built', len([o for o in bpy.data.collections[ROOT_COLL].all_objects]), 'objects in', sc.name)
