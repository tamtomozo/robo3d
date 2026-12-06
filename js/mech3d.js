'use strict';
// =====================================================================
//  3D の機体：パーツの 3D モデル（js/mech-models.js の MECH_MODELS）を組み立てて動かす
//   ・3D 表示（view3d.js）で、機体の 2D の絵を貼った板の代わりに使う
//   ・装備したパーツのモデルが1つでも無ければ使わない（has が false。その機体は今までどおり板で描く）
//   ・座標は Three.js の向き：x = 機体の正面、y = 上、z = 機体の右（ゲームの x・y が Three.js の x・z）
//
//  組み立て（パーツの原点の置き場所。tools/blender/build_mech_parts.py の説明と同じ）
//    根元（機体の位置・向き）
//     └ 弾む・浮く高さ（bob）
//         ├ 脚（機体中心の地面）
//         └ 胴（脚の meta.mount の高さ）
//             ├ 胴体
//             ├ 頭部B（JOINTS.headB・胴体の meta.top の高さ）／頭部A（JOINTS.headA）
//             └ 左右の肩（JOINTS.shoulder・胴体の meta.shoulder の高さ。左は左右反転）
//                 ├ 肩のキャップ（common/shoulder）
//                 └ 反動で下がる台 → 腕（meta.muzzle が砲口の前方距離）・発射炎
//
//  地底文明のマシン（P.skin）… 同じパーツの形を、そのマシンの装甲の色・発光の色で塗る（make の skin）
//
//  動き（動かす部品はモデルのノード名で探す。脚の動かし方は脚のモデルの meta.anim で選ぶ。legAnim）
//    二脚・逆関節（ik2）… 足の前後の位置は 2D（parts-art.js）と同じ式。腰・膝・足首の角度は legIK で求める。逆関節は弾む
//    キャタピラ（tank）… 履帯の突起を流す、ホバー（hover）… 浮いて揺れる、多脚（spider）… 6本の脚を振る
//    ガトリング … spin を回す
//    光る部品 … 名前が fx_pulse_<速さ> の部品は明滅する（ジェネレーター・リミッター解除の窓・種火・噴射口・赤熱の刃）
//    反動・発射炎・被弾の白飛びは 2D（robot.js の drawArm・drawRobot）と同じ値から
// =====================================================================

const Mech3D = {
  geoCache: {},   // 'パーツ/ノード番号' → { g, gl }（形はすべての機体で共有する）
  glowMat: null,
  flashGeo: null,

  // 装備したパーツのモデルがそろっているか
  has(parts) {
    if (typeof MECH_MODELS === 'undefined') return false;
    const need = ['headCpu', 'headReg', 'torso', 'legs'].map(c => c + '/' + parts[c].id);
    for (const k of ['armL', 'armR']) if (parts[k].type !== 'none') need.push('arm/' + parts[k].id);
    need.push('common/shoulder');
    return need.every(k => MECH_MODELS[k]);
  },

  key(parts, skin) {
    return ['headCpu', 'headReg', 'torso', 'armL', 'armR', 'legs'].map(k => parts[k].id).join(',') + (skin ? ',' + skin.style : '');
  },

  // ------------------------------------------------------------ 形
  // 書き出し（tools/blender/export_mech_models.py）で整数に詰めた形を戻す
  //   v：位置（mm・int16）、n：法線（×127・int8）、c：色（0〜255）、i：頂点の番号（uint16）
  bytes(s) {
    const t = atob(s), b = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    return b.buffer;
  },

  makeGeo(d) {
    const vi = new Int16Array(this.bytes(d.v)), v = new Float32Array(vi.length);
    for (let i = 0; i < vi.length; i++) v[i] = vi[i] / 1000;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(v, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.bytes(d.n)), 3, true));
    geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.bytes(d.c)), 3, true));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(this.bytes(d.i)), 1));
    geo.computeBoundingSphere();
    return geo;
  },

  geo(key, i) {
    const k = key + '/' + i;
    if (!this.geoCache[k]) {
      const nd = MECH_MODELS[key].nodes[i];
      this.geoCache[k] = { g: nd.g ? this.makeGeo(nd.g) : null, gl: nd.gl ? this.makeGeo(nd.gl) : null };
    }
    return this.geoCache[k];
  },

  // パーツ1つを作る。返す { root, nodes: 名前 → Object3D, meta }
  // 名前が fx_<動き>_<速さ> の部品は光り方を動かす（fx に { mat, kind, speed } を加える）。
  // 名前が glow_ で始まる部品は、その部品だけの光の材質にして glows（名前 → 材質）で返す（ボスの目など）
  part(key, mat, fx = []) {
    const M = MECH_MODELS[key];
    const root = new THREE.Group(), nodes = {}, list = [], glows = {};
    if (!this.glowMat) this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    M.nodes.forEach((nd, i) => {
      const o = new THREE.Group();
      const G = this.geo(key, i);
      if (G.g) {
        const m = new THREE.Mesh(G.g, mat);
        m.castShadow = true;
        o.add(m);
      }
      if (G.gl) {
        let gm = this.glowMat;
        const f = /^fx_([a-z]+)_([0-9.]+)$/.exec(nd.n);
        if (f) {
          gm = new THREE.MeshBasicMaterial({ vertexColors: true });
          fx.push({ mat: gm, kind: f[1], speed: +f[2] });
        } else if (/^glow_/.test(nd.n)) {   // 色・明るさを呼び出し側が変える光（ボスの目など）。glows に入れて返す
          gm = new THREE.MeshBasicMaterial({ vertexColors: true });
          glows[nd.n] = gm;
          fx.push({ mat: gm, kind: 'set' });
        }
        o.add(new THREE.Mesh(G.gl, gm));
      }
      o.position.fromArray(nd.t);
      o.quaternion.fromArray(nd.q);
      if (nd.s) o.scale.fromArray(nd.s);
      o.userData.yaw0 = 2 * Math.atan2(o.quaternion.y, o.quaternion.w);   // 多脚の脚の向き（上下の軸まわりの角度。90°を超えても読めるようクォータニオンから）
      (nd.p < 0 ? root : list[nd.p]).add(o);
      list.push(o);
      nodes[nd.n] = o;
    });
    return { root, nodes, glows, meta: M.meta || {} };
  },

  // ------------------------------------------------------------ 機体を組み立てる
  // skin（地底文明のマシン。abyss.js の ABYSS の skin）を渡すと、同じパーツの形を暗い装甲の色に塗り、
  // 光る部品をそのマシンの発光の色（skin.glow）にする
  make(parts, skin) {
    // 被弾の白飛びは機体ごとに変えるので、色の材質は機体ごとに持つ
    const mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 24, specular: 0x2a2a2a });
    const fx = [];
    const part = key => this.part(key, mat, fx);
    const root = new THREE.Group();
    const legs = part('legs/' + parts.legs.id);
    root.add(legs.root);
    const body = new THREE.Group();
    body.position.y = legs.meta.mount || 1;
    root.add(body);
    // 弾む・浮く動き（bob）は脚ごと持ち上げる。地面に着く足は脚の計算（ik2）で下げ戻す
    const lift = new THREE.Group();
    root.remove(legs.root); root.remove(body);
    lift.add(legs.root, body);
    root.add(lift);
    const torso = part('torso/' + parts.torso.id);
    body.add(torso.root);
    const top = torso.meta.top || 0.7, shY = torso.meta.shoulder || 0.45;
    const reg = part('headReg/' + parts.headReg.id);
    reg.root.position.set(JOINTS.headB.x, top, JOINTS.headB.y);
    const cpu = part('headCpu/' + parts.headCpu.id);
    cpu.root.position.set(JOINTS.headA.x, top, JOINTS.headA.y);
    body.add(reg.root, cpu.root);

    const arms = {};
    for (const [k, side] of [['armL', -1], ['armR', 1]]) {
      const sh = new THREE.Group();
      sh.position.set(JOINTS.shoulder.x, shY, side * JOINTS.shoulder.y);
      if (side < 0) sh.scale.z = -1;   // 左は左右反転
      body.add(sh);
      sh.add(part('common/shoulder').root);
      const A = parts[k];
      if (A.type === 'none') { arms[k] = null; continue; }
      const slide = new THREE.Group();   // 反動で後ろへ下がる
      sh.add(slide);
      const arm = part('arm/' + A.id);
      slide.add(arm.root);
      const muzzle = arm.meta.muzzle != null ? arm.meta.muzzle : artOf('arm', A.id).muzzle;
      const fl = this.flash(A.type === 'flame');
      fl.position.x = muzzle + (A.type === 'flame' ? 0.2 : 0.35);
      slide.add(fl);
      arms[k] = { slide, nodes: arm.nodes, flash: fl, type: A.type };
    }
    root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    let skinGlow = null, skinMat = null;
    if (skin) {
      // 頂点の色（明るい灰色が多い）に掛けるので、装甲の色を明るめにして掛ける
      mat.color.set(skin.plate2).lerp(new THREE.Color(skin.trim), 0.3).multiplyScalar(1.5);
      mat.shininess = 60;
      mat.specular.set(skin.trim).multiplyScalar(0.25);
      skinGlow = new THREE.Color(skin.glow[0] / 255, skin.glow[1] / 255, skin.glow[2] / 255);
      skinMat = new THREE.MeshBasicMaterial({ color: skinGlow });
      root.traverse(o => { if (o.isMesh && o.material === this.glowMat) o.material = skinMat; });
      for (const f of fx) { f.mat.vertexColors = false; f.mat.needsUpdate = true; }
    }
    return {
      skinGlow, skinMat,
      root, lift, mat, fx, body, arms, legs, anim: this.legAnim[legs.meta.anim],
      lastWalk: null, move: 0, bob: 0,
    };
  },

  // 発射炎（加算で光る円錐。火炎放射は丸い炎）
  flash(flame) {
    if (!this.flashGeo) {
      const cone = new THREE.ConeGeometry(0.22, 0.7, 6);
      cone.rotateZ(-Math.PI / 2);   // 先を前（+x）へ
      this.flashGeo = { cone, ball: new THREE.SphereGeometry(0.3, 8, 6) };
      this.flashMat = new THREE.MeshBasicMaterial({ color: 0xffe68c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      this.flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa3c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    }
    const m = new THREE.Mesh(flame ? this.flashGeo.ball : this.flashGeo.cone, flame ? this.flameMat : this.flashMat);
    m.visible = false;
    m.renderOrder = 2;
    return m;
  },

  dispose(m) {
    m.mat.dispose();   // 形と発射炎は共有なので捨てない
    for (const f of m.fx) f.mat.dispose();
    if (m.skinMat) m.skinMat.dispose();
  },

  // ------------------------------------------------------------ 毎フレーム
  // P：機体の状態（battle.js）、h：地面からの高さ（ジャンプ）、dt：前のフレームからの秒数
  update(m, P, w, h, dt) {
    m.root.position.set(P.x, h, P.y);
    m.root.rotation.y = -P.a;
    // 歩いているか（歩いた距離が増えているか）。止まると足を下ろす
    const dw = m.lastWalk == null ? 0 : P.walk - m.lastWalk;
    m.lastWalk = P.walk;
    m.move += ((dw > 1e-4 ? 1 : 0) - m.move) * Math.min(1, dt * 8);
    m.bob = 0;
    if (m.anim) m.anim.call(this, m, P, w);
    m.lift.position.y = m.bob;
    for (const f of m.fx) {   // 明滅（地底のマシンは発光の色で）
      if (f.kind !== 'pulse') continue;
      const k = 0.6 + 0.4 * Math.sin(w.time * f.speed);
      if (m.skinGlow) f.mat.color.copy(m.skinGlow).multiplyScalar(k); else f.mat.color.setScalar(k);
    }
    if (m.skinGlow) {   // 地底のマシン：体の発光がゆっくり脈打ち、大地の脈動（w.surge.k）で強まる
      const k = (0.5 + 0.5 * Math.sin(w.time * (2.4 + 5 * w.surge.k))) * (0.06 + 0.12 * w.surge.k);
      m.skinMat.color.copy(m.skinGlow).multiplyScalar(0.75 + 0.25 * Math.sin(w.time * 2.4));
      m.mat.emissive.copy(m.skinGlow).multiplyScalar(k);
    }

    for (const k of ['armL', 'armR']) {
      const a = m.arms[k];
      if (!a) continue;
      const st = P.arms[k === 'armL' ? 'L' : 'R'];
      a.slide.position.x = -(st.recoil || 0) * 0.3;
      if (a.nodes.spin) a.nodes.spin.rotation.x = w.time * 12;
      const on = st.flash > 0 && a.type !== 'melee';
      a.flash.visible = on;
      if (on) a.flash.scale.setScalar(0.8 + Math.random() * 0.5);
    }
    const hit = P.hit > 0 ? Math.min(1, P.hit * 5) * 0.6 : 0;
    if (hit > 0 || !m.skinGlow) m.mat.emissive.setScalar(hit);
  },

  // 腰から足首までの前方 dx・上下 dy（下が負）→ 腰の角度・膝の角度（足先を前へ振る向きが正）。knee = -1 は膝が後ろ（逆関節）
  // （tools/blender/build_mech_parts.py の leg_ik と同じ計算）
  legIK(dx, dy, L1, L2, knee = 1) {
    const d = Math.min(Math.hypot(dx, dy), (L1 + L2) * 0.999);
    const a = Math.atan2(dx, -dy);
    const b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const k = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
    return [a + knee * b, -knee * (Math.PI - k)];
  },

  // 脚の動かし方（脚のモデルの meta.anim で選ぶ）。m.bob に弾む・浮く高さを入れる
  legAnim: {
    // 腰・膝・足首の2本の骨の脚（二脚・逆関節）。足の前後は 2D（parts-art.js）と同じ sin(歩いた距離 × 1.6 × freq) × stride。
    // 前へ戻す間は足を上げる。hop があれば一歩ごとに弾む（地面の足は下げ戻す）
    ik2(m, P) {
      const L = m.legs.meta, N = m.legs.nodes, ph = P.walk * 1.6 * L.freq;
      m.bob = L.hop ? Math.abs(Math.cos(ph)) * L.hop * m.move : 0;
      for (const [sfx, k] of [['L', -1], ['R', 1]]) {
        const q = ph + (k > 0 ? Math.PI : 0);
        const off = Math.sin(q) * L.stride;
        const lift = Math.max(0, Math.cos(q)) * L.lift * m.move;
        const [th, kn] = this.legIK(off - L.hipX, L.ankle + lift - L.mount - m.bob, L.thigh, L.shin, L.knee);
        N['hip.' + sfx].rotation.set(0, 0, th);
        N['knee.' + sfx].rotation.set(0, 0, kn);
        N['ankle.' + sfx].rotation.set(0, 0, -(th + kn));
      }
    },
    // キャタピラ：履帯の突起を、歩いた距離だけ前へ流す（2D と同じく突起の間隔ごとに繰り返す）
    tank(m, P) {
      const sp = m.legs.meta.pitch, shift = ((P.walk % sp) + sp) % sp;
      m.legs.nodes['cleats.L'].position.x = m.legs.nodes['cleats.R'].position.x = shift;
    },
    // ホバー：ゆっくり上下に揺れて浮く
    hover(m, P, w) {
      m.bob = Math.sin(w.time * 3) * 0.05;
    },
    // 多脚：6本の脚を前後に振る（2D と同じ sin(歩いた距離 × 1.6 × 1.4 + 脚ごとのずれ) × 0.25）。前へ振る間は脚を上げる
    spider(m, P) {
      const N = m.legs.nodes, ph = P.walk * 1.6;
      for (const [sfx, k] of [['L', -1], ['R', 1]]) {
        for (let i = 0; i < 3; i++) {
          const leg = N['leg.' + sfx + i];
          if (!leg) continue;
          const q = ph * 1.4 + i * 2.1 + (k > 0 ? Math.PI : 0);
          leg.rotation.set(0, leg.userData.yaw0 - Math.sin(q) * 0.25, Math.max(0, Math.cos(q)) * 0.22 * m.move);
        }
      }
    },
  },
};
