'use strict';
// =====================================================================
//  3D のエネミー：エネミーの 3D モデル（js/mech-models.js の 'enemy/…'・'boss/…'）を描く
//   ・3D 表示（view3d.js）で、エネミーの 2D の絵を貼った板の代わりに使う。モデルの無い種類は今までどおり板
//   ・座標は Three.js の向き（ゲームの x・y が Three.js の x・z、上が y）。向き e.a は y 軸まわりの -e.a
//
//  雑魚（Enemy3D）… 最大100体出るので、同じ種類・同じコマの形をまとめて1回で描く（InstancedMesh）
//    コマ：歩きの1周期を meta.frames コマに分けた形（tools/blender/build_enemies.py）。e.anim × meta.rate が位相
//    大きさ：モデルは meta.r の半径で作ってあるので e.r / meta.r 倍にする
//    被弾の白飛び（e.flash）の間は、白く光る材質のまとまりで描く。攻撃の踏み込み（e.lunge）は 2D と同じく前へ 0.3
//  ボス（Boss3D）… 1体なので部品ごとに動かす。動きは 2D（enemy-art.js の boss・spider）と同じ式
//    砂礫王：顎の開閉・6本の脚・尾の体節（e.segs）・地中への潜り（e.buried / emerge / dive は地面へ沈める）・
//            予備動作（突進前に頭を引く・弾の前に膨らむ・叩きつけ前に伸び上がる・暴走で震える）・赤熱形態の光
//    蒼晶蜘蛛：8本の脚・跳躍（View3D.liftOf の高さ）・しゃがみ・立ち上がり・鋏角・結晶の光・天井から垂れる糸
// =====================================================================

const Enemy3D = {
  kinds: {},   // 種類 → { meta, glowMat, frames: [{ body, flash, glow }] }
  scene: null,

  has(type) {
    return typeof MECH_MODELS !== 'undefined' && !!MECH_MODELS['enemy/' + type];
  },

  // 本当の影を落とすか。小さい種類（スカラベ）は数が多いので落とさず、丸い影を描く（view3d.js の drawMarks）
  //   影は形をもう一度描いて作るので、100体いると重い
  SHADOW_R: 0.8,
  castsShadow(type) {
    return MECH_MODELS['enemy/' + type].meta.r >= this.SHADOW_R;
  },

  // 最初に使うときに、種類ごと・コマごとのまとめ描きの形を作る
  kind(type) {
    let K = this.kinds[type];
    if (K) return K;
    const key = 'enemy/' + type, M = MECH_MODELS[key];
    if (!this.bodyMat) {
      this.bodyMat = new THREE.MeshLambertMaterial({ vertexColors: true });
      this.flashMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x6a6a6a });
    }
    K = { meta: M.meta, glowMat: new THREE.MeshBasicMaterial({ vertexColors: true }), frames: [] };
    const sh = this.castsShadow(type);
    M.nodes.forEach((nd, i) => {
      const G = Mech3D.geo(key, i);
      K.frames.push({
        body: G.g ? this.inst(G.g, this.bodyMat, sh) : null,
        flash: G.g ? this.inst(G.g, this.flashMat, sh) : null,
        glow: G.gl ? this.inst(G.gl, K.glowMat, false) : null,
      });
    });
    this.kinds[type] = K;
    return K;
  },

  inst(geo, mat, shadow) {
    return { geo, mat, shadow, mesh: null, cap: 0, n: 0 };
  },

  // まとめ描きの入れ物を、必要な数が入る大きさにする（足りなければ倍にして作り直す）
  fit(I, need) {
    if (I.cap >= need) return;
    if (I.mesh) { this.scene.remove(I.mesh); I.mesh.dispose(); }
    I.cap = Math.max(16, I.cap * 2, need);
    I.mesh = new THREE.InstancedMesh(I.geo, I.mat, I.cap);
    I.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    I.mesh.castShadow = I.shadow;
    I.mesh.frustumCulled = false;   // 入れ物の範囲は形1つ分なので、画面外と判定させない
    I.mesh.count = 0;
    this.scene.add(I.mesh);
  },

  // ------------------------------------------------------------ 毎フレーム：begin → add（1体ずつ） → end
  begin(scene) {
    this.scene = scene;
    this.list = [];
  },

  add(e, h) {
    this.list.push([e, h]);
  },

  end(w) {
    const m4 = this.m4 || (this.m4 = new THREE.Matrix4());
    const q = this.q || (this.q = new THREE.Quaternion());
    const up = this.up || (this.up = new THREE.Vector3(0, 1, 0));
    const p = new THREE.Vector3(), s = new THREE.Vector3();
    // 種類・コマ・白飛びごとに数える
    const groups = new Map();
    for (const [e, h] of this.list) {
      const K = this.kind(e.type), F = K.meta.frames;
      const fi = (((Math.floor((e.anim || 0) * K.meta.rate / (Math.PI * 2) * F) % F) + F) % F);
      const fr = K.frames[fi];
      const key = fr;
      if (!groups.has(key)) groups.set(key, { fr, list: [] });
      groups.get(key).list.push([e, h, K]);
    }
    for (const K of Object.values(this.kinds)) {
      K.glowMat.color.setScalar(0.75 + 0.25 * Math.sin(w.time * 4));   // 目・酸・溶岩の光の脈動
      for (const fr of K.frames) for (const I of [fr.body, fr.flash, fr.glow]) if (I) I.n = 0;
    }
    for (const { fr, list } of groups.values()) {
      let nb = 0, nf = 0;
      for (const [e] of list) { if (e.flash > 0) nf++; else nb++; }
      if (fr.body) { this.fit(fr.body, nb); this.fit(fr.flash, nf); }
      if (fr.glow) this.fit(fr.glow, list.length);
      for (const [e, h, K] of list) {
        const rot = enemyArtOf(e.type).rotate !== false;
        const a = rot ? e.a : 0, k = e.r / K.meta.r, lg = rot ? (e.lunge || 0) * 0.3 : 0;
        p.set(e.x + Math.cos(a) * lg, h, e.y + Math.sin(a) * lg);
        q.setFromAxisAngle(up, -a);
        s.set(k, k, k);
        m4.compose(p, q, s);
        if (fr.body) {
          const I = e.flash > 0 ? fr.flash : fr.body;
          I.mesh.setMatrixAt(I.n++, m4);
        }
        if (fr.glow) fr.glow.mesh.setMatrixAt(fr.glow.n++, m4);
      }
    }
    for (const K of Object.values(this.kinds)) {
      for (const fr of K.frames) {
        for (const I of [fr.body, fr.flash, fr.glow]) {
          if (!I || !I.mesh) continue;
          I.mesh.count = I.n;
          I.mesh.visible = I.n > 0;
          if (I.n) I.mesh.instanceMatrix.needsUpdate = true;
        }
      }
    }
  },

  // 3D 表示をやめるとき（戦闘画面を離れる）
  clear() {
    for (const K of Object.values(this.kinds)) {
      for (const fr of K.frames) {
        for (const I of [fr.body, fr.flash, fr.glow]) {
          if (I && I.mesh) { if (this.scene) this.scene.remove(I.mesh); I.mesh.dispose(); I.mesh = null; I.cap = 0; }
        }
      }
    }
  },

  // HP バーを出す高さ（モデルの背の高さ）
  barHeight(e) {
    const M = MECH_MODELS['enemy/' + e.type];
    return M.meta.height * e.r / M.meta.r + 0.25;
  },
};

// =====================================================================
//  ボス
// =====================================================================
const Boss3D = {
  has(type) {
    return typeof MECH_MODELS !== 'undefined' && !!this.make[type] && !!MECH_MODELS[type === 'boss' ? 'boss/gravorm' : 'boss/spider'];
  },

  // 被弾の光り方（体の明るさに足す量）。当たった直後が一番明るく、すぐ薄れる。
  // ボスは大きく、ガトリングだと当たり続けるので、雑魚より弱くする（強いと体じゅうが白く飛んで見える）
  flash(e) {
    return e.flash > 0 ? 0.2 * Math.min(1, e.flash / 0.08) : 0;
  },

  // 2点を結ぶ脚の骨（円柱）。形は x 方向に長さ 1 で作り、毎フレーム place で2点の間に置く
  bone(mat, r0, r1) {
    const g = new THREE.CylinderGeometry(r1, r0, 1, 6, 1);
    g.rotateZ(-Math.PI / 2);   // 円柱を +x 向きに
    g.translate(0.5, 0, 0);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    return m;
  },

  place(m, a, b) {
    const d = this.tmp || (this.tmp = new THREE.Vector3());
    d.subVectors(b, a);
    const L = d.length();
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(this.X || (this.X = new THREE.Vector3(1, 0, 0)), d.divideScalar(L || 1));
    m.scale.set(L, 1, 1);
  },

  // ゲームの (x 前, y 右, z 上) → Three.js の Vector3
  v(x, y, z) { return new THREE.Vector3(x, z, y); },

  make: {
    // ------------------------------------------------------------ 砂礫王グラヴォルム
    boss() {
      const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 18, specular: 0x222222 });
      const fx = [];
      const root = new THREE.Group();     // 沈む高さ
      const headPos = new THREE.Group();  // 頭の位置・向き
      const pose = new THREE.Group();     // 予備動作（引く・膨らむ・震える）
      root.add(headPos); headPos.add(pose);
      const head = Mech3D.part('boss/gravorm', mat, fx);
      pose.add(head.root);
      // 脚：付け根〜膝は暗い色、膝〜爪先は形態で色が変わる
      const legMat = new THREE.MeshLambertMaterial({ color: 0x2d180c });
      const shinMat = new THREE.MeshLambertMaterial({ color: 0x472714 });
      const clawMat = new THREE.MeshLambertMaterial({ color: 0x1a0d06 });
      const legs = [];
      for (let i = 0; i < 3; i++) {
        for (const s of [-1, 1]) {
          const L = { i, s, a: this.bone(legMat, 0.34, 0.3), b: this.bone(shinMat, 0.26, 0.12), c: this.bone(clawMat, 0.15, 0.05) };
          pose.add(L.a, L.b, L.c);
          legs.push(L);
        }
      }
      // 尾の体節（ワールドの位置に置くので root の直下）
      const segMat = [mat, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 18, specular: 0x222222, color: 0xc8c8c8 })];
      const segs = [];
      for (let i = 0; i < 6; i++) {
        const sp = Mech3D.part('boss/gravorm_seg', segMat[i % 2], fx);
        root.add(sp.root);
        segs.push(sp);
      }
      root.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = true; });
      return { type: 'boss', root, headPos, pose, head, legs, segs, mat, segMat, legMat, shinMat, clawMat, fx };
    },

    // ------------------------------------------------------------ 蒼晶蜘蛛ノクタラクネ
    spider() {
      const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: 0x333344 });
      const fx = [];
      const root = new THREE.Group();     // 位置・高さ・向き
      const pose = new THREE.Group();     // 震え・しゃがみ・立ち上がり
      root.add(pose);
      const body = Mech3D.part('boss/spider', mat, fx);
      pose.add(body.root);
      const legMat = new THREE.MeshPhongMaterial({ color: 0x2e2b44, shininess: 30 });
      const crysMat = new THREE.MeshBasicMaterial({ color: 0x6cc6ff });
      const legs = [];
      const spike = new THREE.ConeGeometry(0.22, 0.8, 5);
      for (let i = 0; i < 4; i++) {
        for (const s of [-1, 1]) {
          const L = { i, s, a: this.bone(legMat, 0.32, 0.26), b: this.bone(legMat, 0.24, 0.1), k: new THREE.Mesh(spike, crysMat) };
          root.add(L.a, L.b, L.k);
          legs.push(L);
        }
      }
      // 出現：天井から垂れる糸
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 60, 4), new THREE.MeshBasicMaterial({ color: 0xe6f0ff, transparent: true, opacity: 0.6 }));
      thread.position.y = 30;
      root.add(thread);
      root.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = true; });
      return { type: 'spider', root, pose, body, legs, mat, legMat, crysMat, thread, fx };
    },
  },

  update: {
    boss(B, e, w) {
      const t = e.anim, p = bossWind(e), st = e.state, p2 = e.phase2;
      const emerge = st === 'emerge' ? p : st === 'dive' ? 1 - p : 1;
      B.root.visible = !e.buried;
      if (e.buried) return;
      B.root.position.y = -(1 - emerge) * 3.6;   // 潜る・出てくる：地面へ沈める
      B.headPos.position.set(e.x, 0, e.y);
      B.headPos.rotation.y = -e.a;
      // 予備動作（2D と同じ）
      const jit = Math.sin(t * 70) * 0.12;
      const inhale = st === 'ring_wind' || st === 'spiral_wind';
      B.pose.position.set(0, 0, 0);
      B.pose.scale.setScalar(1);
      if (st === 'charge_wind') B.pose.position.set(-1.4 * p, 0, jit * p);
      else if (inhale) { B.pose.position.x = jit * p * 0.5; B.pose.scale.setScalar(1 + 0.14 * p); }
      else if (st === 'slam_wind') B.pose.scale.set(1 + 0.22 * p, 1 + 0.35 * p, 1 + 0.22 * p);
      else if (st === 'rage') B.pose.position.set(jit, 0, jit * 0.7);
      // 大顎
      const open = 0.32 + 0.22 * Math.sin(t * 3.2) + (st === 'charge' ? 0.35 : 0) +
        (st === 'charge_wind' ? 0.5 * p : st === 'rage' ? 0.45 : inhale ? 0.3 * p : 0);
      // 2D の rotate(s × open)（右 s = 1 が外へ開く）は、Three.js の y 軸まわりでは -s × open
      B.head.nodes['mand.L'].rotation.y = open;
      B.head.nodes['mand.R'].rotation.y = -open;
      // 脚（2D の付け根・膝・爪先に高さを付ける）
      for (const L of B.legs) {
        const sw = Math.sin(t * 6 + L.i * 2.1) * 0.55, s = L.s;
        const r = Boss3D.v(-1.2 + L.i * 1.6, s * 2.6, 1.3);
        const k = Boss3D.v(-1.8 + L.i * 1.6 + sw * s, s * 4.6, 2.6);
        const tp = Boss3D.v(-2.2 + L.i * 1.7 + sw * s * 1.3, s * 6.6, 0);
        Boss3D.place(L.a, r, k);
        Boss3D.place(L.b, k, tp);
        Boss3D.place(L.c, k, Boss3D.v(-1.8 + L.i * 1.6 + sw * s + 0.4, s * 5.2, 2.0));
      }
      B.shinMat.color.setHex(p2 ? 0xa83c16 : 0x472714);
      // 尾の体節：次の節（頭側）へ向ける。大きさは 2D と同じ 3.2 - i × 0.28
      e.segs.forEach((sg, i) => {
        const S = B.segs[i];
        if (!S) return;
        const nx = i > 0 ? e.segs[i - 1].x : e.x, ny = i > 0 ? e.segs[i - 1].y : e.y;
        const r = 3.2 - i * 0.28;
        S.root.position.set(sg.x, 0, sg.y);
        S.root.rotation.y = -Math.atan2(ny - sg.y, nx - sg.x);
        S.root.scale.setScalar(r);
      });
      // 光：目（突進の直前は白く明滅）、赤熱形態の筋
      const eye = st === 'charge_wind' && Math.sin(t * 40) > 0 ? 0xfff4d0 : p2 ? 0xff2200 : 0xffc020;
      B.head.glows.glow_eyes.color.setHex(eye);
      const pulse = 0.65 + 0.35 * Math.sin(t * 9);
      for (const part of [B.head, ...B.segs]) {
        part.nodes.glow_p2.visible = !!p2;
        part.glows.glow_p2.color.setRGB(pulse, 0.4 * pulse, 0.08 * pulse);
      }
      // 弾を吐く前は甲殻の内側から光が漏れる（体を明るくする）
      const hot = inhale ? 0.35 * p : 0;
      const fl = Boss3D.flash(e);
      B.mat.emissive.setRGB(fl + hot, fl + hot * 0.55, fl + hot * 0.15);
      B.segMat[1].emissive.copy(B.mat.emissive);
    },

    spider(B, e, w) {
      const t = e.anim, p = bossWind(e), st = e.state, p2 = e.phase2;
      const h = View3D.liftOf(e) * View3D.LIFT_M;
      const crouch = st === 'leap_wind' ? p : 0;
      const rear = st === 'fan_wind' || st === 'sweep_wind' || st === 'web_wind' ? p : st === 'rage' ? 0.6 : 0;
      const glow = st === 'fan_wind' ? p : st === 'rage' ? 0.7 + 0.3 * Math.sin(t * 30) : st === 'fan' ? 0.8 : 0;
      const jit = st === 'rage' || st === 'rain_wind' ? Math.sin(t * 70) * 0.12 : 0;
      B.root.position.set(e.x + jit, h, e.y + jit * 0.5);
      B.root.rotation.y = -e.a;
      // 体：しゃがむと下がり、立ち上がると後ろへ下がって前を持ち上げる
      B.pose.position.set(-0.9 * rear, -0.7 * crouch, 0);
      B.pose.rotation.z = 0.22 * rear;
      // 脚（2D と同じ式で膝・爪先の位置を求め、膝を高く上げる）
      const walk = e.walk || 0, base = [0.75, 0.25, -0.25, -0.7];
      const air = h > 0.3;
      for (const L of B.legs) {
        const s = L.s, i = L.i;
        let sw = Math.sin(walk * 1.3 + i * 1.7 + (s > 0 ? Math.PI : 0)) * 0.22;
        if (st === 'leap') sw = 0;
        let ang = base[i] + sw;
        let len = 1 - 0.25 * crouch + 0.1 * (h / View3D.LIFT_M);
        let kz = 3.6 - 0.8 * crouch;
        if (i === 0 && rear > 0) { ang += 0.6 * rear; len += 0.35 * rear; kz += 1.6 * rear; }
        const rx = 0.9 - i * 0.55 - 0.9 * rear, ry = s * 1.1;
        const ka = s * (Math.PI / 2) - s * ang;
        const kx = rx + Math.cos(ka) * 3.0 * len, ky = ry + Math.sin(ka) * 3.0 * len;
        const ta = ka - s * (0.55 + 0.3 * crouch);
        const tx = kx + Math.cos(ta) * 3.2 * len, ty = ky + Math.sin(ta) * 3.2 * len;
        const lift = Math.max(0, Math.cos(walk * 1.3 + i * 1.7 + (s > 0 ? Math.PI : 0))) * 0.5;
        const tz = air ? 1.2 : (i === 0 && rear > 0 ? 1.8 * rear : lift);
        const a = Boss3D.v(rx, ry, 2.0 - 0.7 * crouch), k = Boss3D.v(kx, ky, kz), tp = Boss3D.v(tx, ty, tz);
        Boss3D.place(L.a, a, k);
        Boss3D.place(L.b, k, tp);
        L.k.position.copy(k).y += 0.35;
      }
      // 鋏角
      const open = 0.2 + 0.5 * rear + 0.08 * Math.sin(t * 4);
      B.body.nodes['fang.L'].rotation.y = open;
      B.body.nodes['fang.R'].rotation.y = -open;
      // 光：結晶（扇射の前・暴走で強まる）、目、晶化暴走の筋
      const crys = new THREE.Color(p2 ? 0x9ff0ff : 0x6cc6ff);
      if (glow > 0.05) crys.lerp(new THREE.Color(0xffffff), Math.min(1, glow * 0.8));
      B.body.glows.glow_crys.color.copy(crys);
      B.crysMat.color.copy(crys);
      B.body.glows.glow_eyes.color.setHex(p2 ? 0xd6fbff : 0x7fe0ff);
      B.body.nodes.glow_p2.visible = !!p2;
      B.body.glows.glow_p2.color.setScalar(0.6 + 0.4 * Math.sin(t * 9)).multiply(new THREE.Color(0x96f0ff));
      B.thread.visible = st === 'emerge';
      B.mat.emissive.setScalar(Boss3D.flash(e));
      B.legMat.color.setHex(p2 ? 0x3d5a78 : 0x2e2b44);
    },
  },

  // e（ボス）ごとのモデル。View3D が持つ Map に入れる
  get(map, scene, e) {
    let B = map.get(e);
    if (!B) {
      B = this.make[e.type].call(this);
      scene.add(B.root);
      map.set(e, B);
    }
    return B;
  },

  dispose(scene, B) {
    scene.remove(B.root);
    B.root.traverse(o => {
      if (o.isMesh && o.geometry && o.geometry.type === 'CylinderGeometry') o.geometry.dispose();
    });
    for (const m of [B.mat, B.legMat, B.shinMat, B.clawMat, B.crysMat, ...(B.segMat || [])]) if (m) m.dispose();
    for (const f of B.fx) f.mat.dispose();
  },

  barHeight(e) {
    return MECH_MODELS[e.type === 'boss' ? 'boss/gravorm' : 'boss/spider'].meta.height;
  },
};
