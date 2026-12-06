# =====================================================================
#  エネミーの 3D モデルを Blender で作る（機体パーツと同じシーン「Robo3D_Mech」の、コレクション robo3d_enemies）
#   ・実行のしかた・座標の考え方・色の付け方は build_mech_parts.py と同じ（部品作りの関数もそこから借りる）
#   ・書き出しも同じ export_mech_models.py（パーツのキーは 'enemy/種類' と 'boss/…'）
#
#  雑魚（scarab / spitter / troll）… 最大100体出るので、ゲーム側では同じ形をまとめて描く（InstancedMesh）。
#    そのため関節は動かさず、歩きの1周期を frames コマに分けて、コマごとに1つの形（ノード f0, f1, …）に固めて作る。
#    コマは 2D（enemy-art.js）の動きと同じ式で作る。meta：frames = コマ数、rate = 1周期の角速度（e.anim × rate が位相）、
#    r = この大きさで作った半径（ENEMY_DEFS の r）、height = 背の高さ（HP バーの位置）
#  ボス（boss = 砂礫王 / spider = 蒼晶蜘蛛）… 1体なので部品ごとに動かす。長い脚はゲーム側（js/enemy3d.js）が
#    2D と同じ式で関節の位置を求めて円柱で描くので、ここでは作らない
#    名前が glow_ の部品は、光の色・明るさをゲーム側が状態に合わせて変える
# =====================================================================
import bpy, math, os, random

LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_mech_parts.py')
_g = {'__name__': 'lib', '__file__': LIB}
exec(compile(open(LIB, encoding='utf-8').read(), LIB, 'exec'), _g)
globals().update({k: v for k, v in _g.items() if not k.startswith('__')})

ENEMY_COLL = 'robo3d_enemies'


def rock(n, c, scale, m, seed, jit=0.18, subdiv=1):
    """角ばった岩の塊（正二十面体を少しゆがめる）"""
    tmp = bmesh.new()
    bmesh.ops.create_icosphere(tmp, subdivisions=subdiv if DETAIL >= 1 else max(1, subdiv - 1), radius=1.0)   # 細かさ（DETAIL）を下げたら1段粗く
    rnd = random.Random(seed)
    for v in tmp.verts:
        v.co *= 1 + (rnd.random() - 0.5) * 2 * jit
    bmesh.ops.scale(tmp, vec=scale, verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=G(*c), verts=tmp.verts)
    n.append(tmp, m, smooth=False)


def limb(n, pts, r, m, segs=6, joint=None):
    """点を結ぶ細い脚（円柱をつなぐ）。joint を渡すと関節に球を置く"""
    for a, b in zip(pts, pts[1:]):
        cyl(n, a, b, r, m, segs=segs)
    if joint:
        for p in pts[1:-1]:
            sphere(n, p, r * 1.4, joint, segs=6, rings=4)


def hide(o):
    o.hide_viewport = True
    o.hide_render = True


def frames_root(coll, key, loc, K, rate, r, height):
    return part_root(coll, key, loc, None, frames=K, rate=rate, r=r, height=height)


# ------------------------------------------------------------ サンドスカラベ（r 0.6）
def build_scarab(coll, loc):
    K = 6
    sub, root = frames_root(coll, 'enemy/scarab', loc, K, 24, 0.6, 0.55)
    leg = material('#22160d')
    for f in range(K):
        ph = 2 * math.pi * f / K
        n = Node(sub, 'f%d' % f, root)
        for i in (-1, 0, 1):                                   # 3対の脚（2D と同じ sin(t × 24 + i × 2.3)）
            sw = math.sin(ph + i * 2.3)
            lift = max(0, math.cos(ph + i * 2.3)) * 0.08
            for s in (-1, 1):
                limb(n, [(i * 0.22, s * 0.25, 0.25), (i * 0.26 + sw * 0.12, s * (0.52 + abs(sw) * 0.06), 0.4),
                         (i * 0.28 + sw * 0.18 - 0.05, s * 0.78, lift)], 0.03, leg, segs=3)
        sphere(n, (-0.1, 0, 0.28), 1, material('#2d1b0f'), scale=(0.6, 0.44, 0.2), segs=8, rings=5)       # 腹
        sphere(n, (-0.3, 0, 0.32), 1, material('#54361e'), scale=(0.36, 0.42, 0.2), segs=10, rings=6,
               keep=lambda x, y, z: z > -0.02)                                                        # 後ろの甲殻
        for s in (-1, 1):
            sphere(n, (0.07, s * 0.2, 0.33), 1, material('#6b4526'), scale=(0.19, 0.16, 0.12), segs=8, rings=5)
        sphere(n, (0.26, 0, 0.3), 1, material('#3e2413'), scale=(0.16, 0.3, 0.13), segs=8, rings=5)     # 前胸
        sphere(n, (0.44, 0, 0.27), 1, material('#26160b'), scale=(0.16, 0.21, 0.12), segs=8, rings=5)   # 頭
        op = 0.18 + math.sin(ph * 0.5) * 0.08                  # 大顎の開き（2D は t × 12）
        for s in (-1, 1):
            pts = [(0, 0), (0.22, s * 0.05), (0.35, -s * 0.06), (0.24, -s * 0.08), (0.18, -s * 0.03), (0.12, -s * 0.06), (0, -s * 0.04)]
            ca, sa = math.cos(s * op), math.sin(s * op)
            pts = [(0.52 + x * ca - y * sa, s * 0.12 + x * sa + y * ca) for x, y in pts]
            prism(n, pts, 0.2, 0.26, material('#1c1007'))
            sphere(n, (0.5, s * 0.12, 0.32), 0.045, material('#ff2818', glow=True), segs=4, rings=3)   # 複眼
        o = n.finish()
        if f:
            hide(o)
    return root


# ------------------------------------------------------------ アシッドスピッター（r 0.9）
def build_spitter(coll, loc):
    K = 6
    sub, root = frames_root(coll, 'enemy/spitter', loc, K, 8, 0.9, 1.25)
    leg, rib = material('#1e280c'), material('#182208')
    for f in range(K):
        ph = 2 * math.pi * f / K
        n = Node(sub, 'f%d' % f, root)
        for ax, s, phase in ((0.35, -1, 0), (0.35, 1, math.pi), (-0.1, -1, 1.8), (-0.1, 1, 1.8 + math.pi),
                             (-0.45, -1, 3.2), (-0.45, 1, 3.2 + math.pi)):
            sw = math.sin(ph + phase)
            lift = max(0, math.cos(ph + phase)) * 0.12
            limb(n, [(ax, s * 0.35, 0.55), (ax + sw * 0.12 + 0.1, s * (0.75 + abs(sw) * 0.1), 0.95),
                     (ax + sw * 0.18 + 0.2, s * 1.25, lift)], 0.045, leg, segs=3)
        hexa = [(0.5, 0), (0.3, 0.5), (-0.35, 0.55), (-0.6, 0), (-0.35, -0.55), (0.3, -0.5)]
        prism(n, hexa, 0.45, 0.7, material('#263311'))                                                   # 胴の外骨格
        sphere(n, (-0.05, 0, 0.45), 1, material('#182208'), scale=(0.5, 0.45, 0.15), segs=8, rings=5)
        for s in (-1, 1):                                                                                # タンクを抱える爪
            limb(n, [(-0.15, s * 0.45, 0.7), (-0.4, s * 0.56, 0.9), (-0.58, s * 0.25, 1.15)], 0.04, rib, segs=3)
        prism(n, [(0.1, -0.35), (0.45, -0.25), (0.45, 0.25), (0.1, 0.35)], 0.7, 0.76, material('#3d5218'))   # 前の甲殻
        prism(n, [(0.35, -0.18), (0.72, -0.1), (0.78, 0), (0.72, 0.1), (0.35, 0.18)], 0.5, 0.66, material('#1c260b'))  # ノズル
        sphere(n, (0.75, 0, 0.58), 0.09, material('#d5ff4f', glow=True), segs=6, rings=4)               # ノズル先の光
        sphere(n, (-0.35, 0, 0.88), 0.48, material('#a4f527', glow=True), scale=(1, 1, 0.8), segs=8, rings=5)   # 酸のタンク
        for ex, ey in ((0.45, -0.2), (0.45, 0.2), (0.52, -0.12), (0.52, 0.12)):
            sphere(n, (ex, ey, 0.75), 0.04, material('#ffcc00', glow=True), segs=4, rings=3)
        o = n.finish()
        if f:
            hide(o)
    return root


# ------------------------------------------------------------ ロックトロール（r 1.8）
def build_troll(coll, loc):
    K = 8
    sub, root = frames_root(coll, 'enemy/troll', loc, K, 2.8, 1.8, 2.9)
    stone, dark, light = material('#544f46'), material('#332f2a'), material('#736c60')
    knuckle, spike, magma = material('#47433c'), material('#2b2925'), material('#ff6e14', glow=True)
    for f in range(K):
        ph = 2 * math.pi * f / K
        sw = math.sin(ph) * 0.3                                  # 腕の振り（2D と同じ sin(t × 2.8) × 0.3）
        n = Node(sub, 'f%d' % f, root)
        for s in (-1, 1):                                        # 短い脚（交互に上げる）
            q = ph + (math.pi if s > 0 else 0)
            lift = max(0, math.sin(q)) * 0.18
            fx = math.cos(q) * 0.25
            rock(n, (-0.3 + fx, s * 0.8, 0.45 + lift), (0.5, 0.45, 0.5), dark, 11 + s)
        rock(n, (-0.1, 0, 0.95), (1.7, 1.65, 0.75), dark, 3)                                             # 下の岩盤
        rock(n, (0, 0, 1.55), (1.55, 1.45, 1.0), stone, 5, subdiv=2, jit=0.12)                           # 胴の岩塊
        for i, (x, y) in enumerate(((0.35, -0.45), (-0.65, -0.2), (-0.4, 0.65), (0.65, 0.5))):          # 上の明るい岩
            rock(n, (x, y, 2.35), (0.42, 0.38, 0.22), light, 20 + i)
        for x, y, a in ((-0.7, -0.6, 0.4), (-0.3, 0.9, -0.3)):                                           # 苔
            sphere(n, (x, y, 2.42), 1, material('#5f7832'), scale=(0.38, 0.25, 0.08), segs=8, rings=4)
        # 体のひび割れと炉心（溶岩の光）
        for a, b in (((0.9, 0), (0.3, -0.35)), ((0.3, -0.35), (-0.2, -0.05)), ((-0.2, -0.05), (-0.8, -0.2)),
                     ((0.3, -0.35), (0.1, 0.4)), ((0.1, 0.4), (-0.4, 0.55))):
            cyl(n, (a[0], a[1], 2.5), (b[0], b[1], 2.5), 0.06, magma, segs=4)
        sphere(n, (0.3, -0.1, 2.45), 0.3, material('#ffe664', glow=True), segs=8, rings=5)
        sphere(n, (-0.1, 0.2, 2.42), 0.24, material('#ffe664', glow=True), segs=8, rings=5)
        prism(n, [(0.9, -0.6), (1.5, -0.45), (1.6, 0.45), (0.9, 0.6)], 1.55, 2.15, material('#292622'))   # 頭の岩庇
        for s in (-1, 1):
            prism(n, [(1.45, s * 0.22), (1.62, s * 0.3), (1.58, s * 0.44)], 1.75, 1.92, material('#ffaa11', glow=True))  # 目
            ax = 0.5 + (-sw if s > 0 else sw)                    # 腕（拳）
            rock(n, (0.15, s * 1.3, 1.95), (0.5, 0.45, 0.45), stone, 30 + s)                            # 肩
            cyl(n, (0.15, s * 1.35, 1.8), (ax, s * 1.6, 0.85), 0.28, knuckle, segs=8)                   # 腕
            rock(n, (ax + 0.1, s * 1.6, 0.65), (0.65, 0.55, 0.55), knuckle, 40 + s)                      # 拳
            cyl(n, (ax + 0.6, s * 1.6, 0.6), (ax + 1.05, s * 1.6, 0.55), 0.16, spike, segs=6, r2=0.0)   # 拳の棘
            cyl(n, (ax - 0.15, s * 1.6, 1.15), (ax + 0.35, s * 1.65, 1.15), 0.05, magma, segs=4)       # 拳のひび
        o = n.finish()
        if f:
            hide(o)
    return root


# ------------------------------------------------------------ ボス：砂礫王グラヴォルム（r 4.5）
def build_gravorm(coll, loc):
    sub, root = part_root(coll, 'boss/gravorm', loc, None, height=3.2)
    n = Node(sub, 'head', root)
    sphere(n, (0, 0, 1.0), 1, material('#3a1f10'), scale=(4.4, 3.96, 0.9), segs=24, rings=10)      # 下の枠
    shell = [(2.6, 0), (1.8, 2.8), (-1.2, 3.4), (-3.4, 2.2), (-3.6, 0), (-3.4, -2.2), (-1.2, -3.4), (1.8, -2.8)]
    prism(n, shell, 1.0, 2.0, material('#6b3f23'))                                                  # 頭の甲殻
    prism(n, [(x * 0.85, y * 0.85) for x, y in shell], 2.0, 2.3, material('#6b3f23'))
    prism(n, [(2.8, 0), (1.2, 1.2), (-2.8, 1.0), (-3.2, 0), (-2.8, -1.0), (1.2, -1.2)], 2.3, 2.75, material('#85502e'))  # 背骨の隆起
    for s in (-1, 1):
        prism(n, [(0.5, s * 2.4), (2.4, s * 3.2), (1.2, s * 1.8)], 1.9, 2.5, material('#26140a'))     # 角
    n.finish()
    eyes = Node(sub, 'glow_eyes', root)                                                              # 目（状態で色が変わる）
    for s in (-1, 1):
        sphere(eyes, (2.75, s * 1.25, 1.75), 1, material('#ffffff', glow=True), scale=(0.42, 0.28, 0.25), segs=10, rings=6)
        for ox, oy, r in ((2.3, 1.7, 0.22), (1.8, 2.0, 0.18), (1.3, 2.2, 0.15)):
            sphere(eyes, (ox, s * oy, 2.0), r, material('#ffffff', glow=True), segs=8, rings=5)
    eyes.finish()
    p2 = Node(sub, 'glow_p2', root)                                                                  # 赤熱形態の光の筋
    cyl(p2, (-3.0, 0, 2.77), (2.4, 0, 2.77), 0.12, material('#ffffff', glow=True), segs=6)
    for s in (-1, 1):
        pts = [(-1.8, s * 2.4), (-0.6, s * 1.6), (0.6, s * 1.6), (1.8, s * 2.2)]
        limb(p2, [(x, y, 2.33) for x, y in pts], 0.1, material('#ffffff', glow=True))
    p2.finish()
    for s, sfx in ((-1, 'L'), (1, 'R')):                                                             # 大顎（ゲーム側で開閉）
        m = Node(sub, 'mand.' + sfx, root, loc=(3.5, s * 1.5, 1.1))
        blade = [(-0.2, -0.6), (1.5, -0.45), (2.8, 0.2), (3.6, 1.4), (3.2, 1.5), (2.0, 0.75), (1.0, 0.5), (0, 0.6)]
        prism(m, [(x, s * y) for x, y in blade], -0.3, 0.3, material('#211208'))
        for fx, fy, ln in ((1.0, 0.1, 0.45), (1.7, 0.3, 0.55), (2.4, 0.6, 0.65)):                    # 牙
            prism(m, [(fx, s * fy), (fx + 0.2, s * (fy + ln)), (fx + 0.35, s * fy)], -0.15, 0.15, material('#d49b6a'))
        prism(m, [(0.2, 0), (1.4, s * 0.5), (0.3, s * 0.7)], -0.45, -0.25, material('#180d06'))
        m.finish()
    return root


def build_gravorm_seg(coll, loc):
    """尾の体節（半径 1 で作る。ゲーム側で節ごとの大きさ 3.2 - i × 0.28 に拡大）"""
    sub, root = part_root(coll, 'boss/gravorm_seg', loc, None)
    n = Node(sub, 'seg', root)
    for s in (-1, 1):
        prism(n, [(0.3, s * 0.6), (-0.2, s * 1.65), (-0.7, s * 0.7)], 0.3, 0.45, material('#382012'))
    sphere(n, (0, 0, 0.42), 1, material('#5e3820'), scale=(0.95, 0.85, 0.42), segs=18, rings=8)
    sphere(n, (-0.1, 0, 0.66), 1, material('#7a4b2c'), scale=(0.6, 0.45, 0.22), segs=14, rings=6)
    n.finish()
    p2 = Node(sub, 'glow_p2', root)
    cyl(p2, (-0.5, 0, 0.86), (0.5, 0, 0.86), 0.04, material('#ffffff', glow=True), segs=6)
    arc = [(math.cos(a) * 0.65, math.sin(a) * 0.65) for a in (-0.9, -0.45, 0, 0.45, 0.9)]
    limb(p2, [(x, y, 0.42 + 0.42 * math.sqrt(max(0, 1 - (x / 0.95) ** 2 - (y / 0.85) ** 2)) + 0.02) for x, y in arc],
         0.04, material('#ffffff', glow=True))
    p2.finish()
    return root


# ------------------------------------------------------------ ボス：蒼晶蜘蛛ノクタラクネ（r 4）
SPIDER_SPIKES = ((-2.2, -0.9, 1.6, -2.3), (-3.0, 0.2, 1.9, 2.9), (-3.9, -0.5, 1.4, -2.7),
                 (-2.6, 0.9, 1.3, 2.1), (-4.4, 0.6, 1.1, 2.6), (-3.4, -1.2, 1.2, -1.9))   # enemy-art.js の結晶


def build_spider_boss(coll, loc):
    sub, root = part_root(coll, 'boss/spider', loc, None, height=4.6, bodyZ=2.0)
    n = Node(sub, 'body', root)
    sphere(n, (-3.1, 0, 2.5), 1, material('#1b1828'), scale=(3.0, 2.4, 1.5), segs=24, rings=12)     # 腹部
    sphere(n, (-3.0, 0, 2.75), 1, material('#272338'), scale=(2.4, 1.8, 1.32), segs=20, rings=10)
    sphere(n, (0.5, 0, 2.0), 1, material('#161322'), scale=(2.0, 1.7, 0.85), segs=20, rings=10)     # 頭胸部
    sphere(n, (0.35, 0, 2.2), 1, material('#2c283f'), scale=(1.5, 1.2, 0.75), segs=18, rings=8)
    cyl(n, (-0.8, 0, 2.1), (-1.5, 0, 2.3), 0.7, material('#161322'), segs=12)                         # くびれ
    for k in (-1.0, 0, 1.0):                                                                          # 腹の模様
        x = -3.0 + k * 0.9
        sphere(n, (x, 0, 3.9 - abs(k) * 0.25), 1, material('#35507a'), scale=(0.35, 1.2 - abs(k) * 0.3, 0.12), segs=10, rings=4)
    n.finish()
    crys = Node(sub, 'glow_crys', root)                                                             # 背の結晶
    for x, y, l, a in SPIDER_SPIKES:
        u, v = (x + 3.1) / 3.0, y / 2.4
        z = 2.5 + 1.5 * math.sqrt(max(0, 1 - u * u - v * v)) - 0.2
        tip = (x + math.cos(a) * l * 0.7, y + math.sin(a) * l * 0.7, z + l * 0.9)
        cyl(crys, (x, y, z), tip, 0.3, material('#ffffff', glow=True), segs=5, r2=0.0, smooth=False)
    crys.finish()
    eyes = Node(sub, 'glow_eyes', root)
    for x, y, r in ((1.9, -0.35, 0.22), (1.9, 0.35, 0.22), (1.6, -0.75, 0.16), (1.6, 0.75, 0.16),
                    (1.35, -0.3, 0.12), (1.35, 0.3, 0.12), (1.1, -0.95, 0.1), (1.1, 0.95, 0.1)):
        sphere(eyes, (x + 0.15, y, 2.55 - (2.0 - x) * 0.15), r, material('#ffffff', glow=True), segs=8, rings=5)
    eyes.finish()
    p2 = Node(sub, 'glow_p2', root)
    for a, b in (((-1.2, 0), (1.6, 0)), ((-0.6, -1.1), (0.8, -0.5)), ((-0.6, 1.1), (0.8, 0.5))):
        cyl(p2, (a[0], a[1], 2.92), (b[0], b[1], 2.92), 0.09, material('#ffffff', glow=True), segs=6)
    p2.finish()
    for s, sfx in ((-1, 'L'), (1, 'R')):                                                             # 鋏角（ゲーム側で開く）
        f = Node(sub, 'fang.' + sfx, root, loc=(2.3, s * 0.45, 1.6))
        fang = [(0, -0.25), (1.2, -0.1), (1.3, 0.55), (0.9, 0.35), (0.6, 0.15), (0, 0.25)]
        prism(f, [(x, s * y) for x, y in fang], -0.22, 0.22, material('#0f0d18'))
        f.finish()
    return root


def build_enemies():
    sc = get_scene()
    coll = clear_scene(sc, ENEMY_COLL)
    # 機体の見本の前（+x）に並べる
    build_scarab(coll, (6, -9, 0))
    build_spitter(coll, (6, -6, 0))
    build_troll(coll, (7, -1.5, 0))
    build_gravorm(coll, (14, -4, 0))
    for i in range(3):
        r = build_gravorm_seg(coll, (8.5 - i * 3.2, -10, 0))
        if i:   # 書き出すのは1つでよい（同じ形）。見本として大きさを変えて3つ並べる
            del r.obj['part']
        r.obj.scale = [2.5 - i * 0.3] * 3
    build_spider_boss(coll, (14, 8, 0))
    return sc


if __name__ == '__main__':
    sc = build_enemies()
    print('built', len(bpy.data.collections[ENEMY_COLL].all_objects), 'enemy objects')
