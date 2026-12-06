# =====================================================================
#  機体パーツの 3D モデルを js/mech-models.js に書き出す
#   ・build_mech_parts.py で作ったシーン「Robo3D_Mech」から、カスタムプロパティ part を持つ根元ごとに、
#     その下の部品（ノード）を根元を原点として書き出す
#   ・.glb ではなく JS にするのは、index.html をファイルとして直接開いたときにも読めるようにするため
#     （ブラウザは file:// からの .glb の読み込みを止める）
#   ・向きは Three.js に合わせる：Blender (x, y, z) → (x, z, -y)。ゲームの (前, 右, 上) が Three.js の (x, z, y) になる
#   ・マテリアルの色（M_rrggbb）は頂点の色にする。光るもの（GLOW_rrggbb）は別の形（gl）にまとめる
#   ・位置・法線・色・頂点の番号は整数に詰めて base64 にする（js/mech3d.js の makeGeo で戻す）
#  実行：Blender の Python から exec(open(このファイル).read())。OUT に書き出し先を入れておくと、そこへ書く
# =====================================================================
import bpy, json, os, base64, struct

SCENE_NAME = 'Robo3D_Mech'
OUT = globals().get('OUT') or os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__ if '__file__' in globals() else '.')))),
    'js', 'mech-models.js')


def r3(v):
    return round(v, 3)


def conv_vec(v):
    return [r3(v[0]), r3(v[2]), r3(-v[1])]


def b64(fmt, vals):
    return base64.b64encode(struct.pack('<%d%s' % (len(vals), fmt), *vals)).decode('ascii')


def geometry(obj):
    """オブジェクトの形を、普通の色の形（g）と光る形（gl）に分けて返す。
    数は小さく詰めて base64 にする：v = 位置（mm・int16）、n = 法線（×127・int8）、c = 色（0〜255）、i = 頂点の番号（uint16）"""
    me = obj.data
    me.calc_loop_triangles()
    normals = me.corner_normals
    out = {False: {}, True: {}}
    for tri in me.loop_triangles:
        mat = me.materials[tri.material_index] if me.materials else None
        hexs = mat.get('hex', '#888888') if mat else '#888888'
        glow = bool(mat.get('glow', False)) if mat else False
        col = [int(hexs[i:i + 2], 16) for i in (1, 3, 5)]
        g = out[glow].setdefault('_', {'v': [], 'n': [], 'c': [], 'i': [], 'key': {}})
        for li in tri.loops:
            vi = me.loops[li].vertex_index
            co = me.vertices[vi].co
            p = [round(co[0] * 1000), round(co[2] * 1000), round(-co[1] * 1000)]
            n = normals[li].vector
            n = [round(n[0] * 127), round(n[2] * 127), round(-n[1] * 127)]
            key = (tuple(p), tuple(n), tuple(col))
            idx = g['key'].get(key)
            if idx is None:
                idx = len(g['v']) // 3
                g['key'][key] = idx
                g['v'] += p
                g['n'] += n
                g['c'] += col
            g['i'].append(idx)
    res = {}
    for glow, d in out.items():
        g = d.get('_')
        if g and g['i']:
            assert len(g['v']) // 3 < 65536
            # 三角形の頂点の順：Blender と Three.js はどちらも反時計回りが表なのでそのまま
            res['gl' if glow else 'g'] = {
                'v': b64('h', g['v']), 'n': b64('b', g['n']), 'c': b64('B', g['c']), 'i': b64('H', g['i']),
                'tris': len(g['i']) // 3,
            }
    return res


def export_part(root):
    nodes = []
    index = {}

    def walk(o, parent_idx):
        if o.get('node') is None:
            return
        # 親からの位置・向き。隠したオブジェクトは matrix_world が更新されないことがあるので、matrix_basis から求める
        local = o.matrix_parent_inverse @ o.matrix_basis
        t, q, s = local.decompose()
        nd = {
            'n': o['node'], 'p': parent_idx,
            't': conv_vec(t),
            'q': [round(q.x, 4), round(q.z, 4), round(-q.y, 4), round(q.w, 4)],
        }
        sc = [r3(s.x), r3(s.z), r3(s.y)]
        if sc != [1, 1, 1]:
            nd['s'] = sc
        if o.type == 'MESH':
            nd.update(geometry(o))
        idx = len(nodes)
        nodes.append(nd)
        index[o.name] = idx
        for c in sorted(o.children, key=lambda c: c.name):
            if c.get('part') is None:   # 別のパーツ（頭・腕など）はたどらない
                walk(c, idx)

    for c in sorted(root.children, key=lambda c: c.name):
        if c.get('part') is None:
            walk(c, -1)
    meta = {k: root[k] for k in root.keys() if k not in ('part', 'node') and isinstance(root[k], (int, float, str))}
    return {'meta': meta, 'nodes': nodes}


def export_all():
    sc = bpy.data.scenes[SCENE_NAME]
    parts = {}
    for o in sc.objects:
        p = o.get('part')
        if p and p not in parts:   # 左右の肩・腕は同じパーツが2つある。どちらか1つでよい（反転していない右を選ぶ）
            parts[p] = o
        elif p and o.matrix_world.determinant() > 0:
            parts[p] = o
    data = {k: export_part(v) for k, v in sorted(parts.items())}
    body = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
    txt = ("'use strict';\n"
           "// 自動生成：tools/blender/export_mech_models.py（Blender のシーン Robo3D_Mech から）。手で書き換えない\n"
           "// 機体パーツの 3D モデル。キーは 'カテゴリ/id'。使い方は js/mech3d.js\n"
           "const MECH_MODELS = " + body + ";\n")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(txt)
    tris = sum(nd.get('g', {}).get('tris', 0) + nd.get('gl', {}).get('tris', 0)
               for d in data.values() for nd in d['nodes'])
    return OUT, list(data.keys()), len(txt), tris


res = export_all()
print('wrote', res[0], res[1], res[2], 'bytes', res[3], 'tris')
