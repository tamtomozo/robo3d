'use strict';
// =====================================================================
//  3D の弾：機体の弾（w.pshots）とエネミーの弾（w.eshots）を立体で描く（view3d.js が毎フレーム呼ぶ）
//   ・弾は数が多いので、種類ごとに同じ形をまとめて1回で描く（InstancedMesh）
//   ・爆発・煙・火花などの効果は今までどおり 2D の絵を、地面と平行な透明な板（view3d.js の弾の層）に描く
//   ・高さ：撃った高さ（機体は砲口、エネミーは口）から、飛ぶにつれて狙う高さへ近づける（HEIGHT）
//   ・見た目は 2D（battle.js の drawPShot・enemy-art.js の ENEMY_SHOT_ART）に合わせる
//   ・対戦（w.vs）では相手の弾も機体の弾として描く（2D と同じ）
// =====================================================================

const Shot3D = {
  // 種類 → [撃った高さ, 狙う高さ, 近づく速さ（m）]
  HEIGHT: {
    gun: [1.5, 0.7, 5], shell: [1.5, 0.7, 6], missile: [1.5, 1.4, 4], flame: [1.4, 0.6, 3],
    acid: [0.6, 1.1, 6], rock: [2.0, 1.1, 6], shard: [2.6, 1.1, 6], web: [3.0, 0.6, 5],
  },
  sets: null,
  scene: null,

  // ------------------------------------------------------------ 形と材質（最初に一度だけ）
  setup(scene) {
    this.scene = scene;
    const add = THREE.AdditiveBlending;
    const glow = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: add, depthWrite: false });
    const lit = c => new THREE.MeshLambertMaterial({ color: c });
    const box = new THREE.BoxGeometry(1, 0.09, 0.09);   // 曳光弾（x 方向に長さ 1）
    box.translate(-0.5, 0, 0);                            // 先が弾の位置
    const ball = new THREE.SphereGeometry(1, 7, 5);
    const ico = new THREE.IcosahedronGeometry(1, 0);
    const oct = new THREE.OctahedronGeometry(1, 0);
    oct.scale(1.6, 0.55, 0.55);                           // 細長い結晶
    const tube = new THREE.CylinderGeometry(0.1, 0.1, 0.7, 6);
    tube.rotateZ(-Math.PI / 2);
    const tip = new THREE.ConeGeometry(0.1, 0.2, 6);
    tip.rotateZ(-Math.PI / 2);
    tip.translate(0.45, 0, 0);
    const S = (geo, mat, shadow = false) => ({ geo, mat, shadow, mesh: null, cap: 0, n: 0, color: false });
    this.sets = {
      tracer: S(box, glow(0xffe680)),
      shellCore: S(ball, lit(0x3a3630), true),
      shellGlow: S(ball, glow(0xffaa3c, 0.45)),
      missileBody: S(tube, lit(0xe8e4da), true),
      missileTip: S(tip, lit(0xc94a3a)),
      missileJet: S(ball, glow(0xffb450, 0.9)),
      flame: Object.assign(S(ball, glow(0xffffff, 1)), { color: true }),   // 色は1つずつ（明るさで透け具合を表す）
      acidGlow: S(ball, glow(0x78ff1e, 0.35)),
      acidCore: S(ball, new THREE.MeshBasicMaterial({ color: 0xc8ff60 })),
      rock: S(ico, lit(0x5a4a3b), true),
      rockGlow: S(ball, glow(0xff6e1e, 0.35)),
      shard: S(oct, new THREE.MeshBasicMaterial({ color: 0x9fe4ff })),
      shardGlow: S(ball, glow(0x6ec8ff, 0.3)),
      web: S(ball, new THREE.MeshLambertMaterial({ color: 0xf0f4ff, emissive: 0x404858 })),
    };
  },

  fit(I, need) {
    if (I.cap >= need) return;
    if (I.mesh) { this.scene.remove(I.mesh); I.mesh.dispose(); }
    I.cap = Math.max(32, I.cap * 2, need);
    I.mesh = new THREE.InstancedMesh(I.geo, I.mat, I.cap);
    I.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (I.color) I.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(I.cap * 3), 3);
    I.mesh.castShadow = I.shadow;
    I.mesh.frustumCulled = false;
    I.mesh.renderOrder = 2;
    this.scene.add(I.mesh);
  },

  // 弾の高さ：撃った所からの距離で、撃った高さから狙う高さへ近づける
  height(s, kind) {
    if (s._o3 == null) s._o3 = [s.x, s.y];   // 初めて描くときの位置を撃った所とする
    const [h0, h1, k] = this.HEIGHT[kind] || [1, 1, 5];
    const d = Math.hypot(s.x - s._o3[0], s.y - s._o3[1]);
    return h1 + (h0 - h1) * Math.exp(-d / k);
  },

  // ------------------------------------------------------------ 毎フレーム
  render(w, inView) {
    const L = {};   // 種類 → [[x, y, h, 向き, 大きさ(x,y,z), 色], …]
    const put = (k, x, y, h, a, sx, sy = sx, sz = sy, c = null) => (L[k] || (L[k] = [])).push([x, y, h, a, sx, sy, sz, c]);
    const pshot = s => {
      const h = this.height(s, s.kind), a = Math.atan2(s.vy, s.vx);
      switch (s.kind) {
        case 'gun': put('tracer', s.x, s.y, h, a, Math.hypot(s.vx, s.vy) * 0.025, 1, 1); break;
        case 'shell': put('shellCore', s.x, s.y, h, a, 0.3); put('shellGlow', s.x, s.y, h, a, 0.55); break;
        case 'missile': {
          const ma = s.ang != null ? s.ang : a;
          put('missileBody', s.x, s.y, h, ma, 1);
          put('missileTip', s.x, s.y, h, ma, 1);
          put('missileJet', s.x - Math.cos(ma) * 0.45, s.y - Math.sin(ma) * 0.45, h, ma, 0.18 + Math.random() * 0.06);
          break;
        }
        case 'flame': {
          const k = s.life / s.max;
          const c = k > 0.6 ? [1, 0.86, 0.47].map(v => v * 0.5 * k) : [0.9, 0.35, 0.12].map(v => v * (0.55 * k + 0.1));
          put('flame', s.x, s.y, h, 0, s.r, s.r * 0.8, s.r, c);
          break;
        }
      }
    };
    for (const s of w.pshots) pshot(s);
    for (const s of w.eshots) {
      if (!inView(s.x, s.y)) continue;
      if (w.vs) { pshot(s); continue; }
      const h = this.height(s, s.kind), a = Math.atan2(s.vy, s.vx);
      switch (s.kind) {
        case 'acid': put('acidGlow', s.x, s.y, h, a, s.r * 1.9, s.r * 1.3, s.r * 1.3); put('acidCore', s.x, s.y, h, a, s.r * 0.75); break;
        case 'rock': put('rock', s.x, s.y, h, (s.x + s.y) * 2.5, s.r * 1.1); put('rockGlow', s.x, s.y, h, a, s.r * 1.7); break;
        case 'shard': put('shard', s.x, s.y, h, a, s.r * 1.1); put('shardGlow', s.x, s.y, h, a, s.r * 2, s.r, s.r); break;
        case 'web': put('web', s.x, s.y, h, a, s.r); break;
        default: put('acidCore', s.x, s.y, h, a, s.r);
      }
    }
    const m4 = this.m4 || (this.m4 = new THREE.Matrix4());
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const col = new THREE.Color();
    for (const [k, I] of Object.entries(this.sets)) {
      const list = L[k] || [];
      if (list.length) this.fit(I, list.length);
      if (!I.mesh) continue;
      list.forEach(([x, y, h, a, sx, sy, sz, c], i) => {
        p.set(x, h, y);
        q.setFromAxisAngle(up, -a);
        sc.set(sx, sy, sz);
        m4.compose(p, q, sc);
        I.mesh.setMatrixAt(i, m4);
        if (c) I.mesh.setColorAt(i, col.setRGB(c[0], c[1], c[2]));
      });
      I.mesh.count = list.length;
      I.mesh.visible = list.length > 0;
      if (list.length) {
        I.mesh.instanceMatrix.needsUpdate = true;
        if (I.mesh.instanceColor) I.mesh.instanceColor.needsUpdate = true;
      }
    }
  },

  clear() {
    if (!this.sets) return;
    for (const I of Object.values(this.sets)) {
      if (I.mesh) { this.scene.remove(I.mesh); I.mesh.dispose(); I.mesh = null; I.cap = 0; }
    }
  },
};
