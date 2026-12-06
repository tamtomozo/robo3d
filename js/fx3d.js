'use strict';
// =====================================================================
//  3D の効果：爆発・煙・土煙・火花・破片・衝撃波・斬撃（w.fx）を立体で描く（view3d.js が毎フレーム呼ぶ）
//   ・ゲームの動き（battle.js の updateFx）は今までどおり。ここでは見た目だけを作る
//     （高さ方向の動き・回転などは、効果のオブジェクトに _ で始まる名前で覚えておく）
//   ・数が多いので、種類ごとに同じ形をまとめて1回で描く（InstancedMesh）。色・濃さは1つずつ（aColor・aAlpha）
//   ・煙・土煙は光を受ける（太陽と空の明るさは view3d.js の光に合わせる）。炎・火花・衝撃波は光る（足し合わせ）
//   ・爆発のあとには、見た目だけの黒煙をここで出して立ち昇らせる（puffs。ゲームの w.fx には入れない）
//   ・大きい爆発は、まわりを一瞬照らす（点光源を2つだけ使い回す）
// =====================================================================

const Fx3D = {
  MAX_PUFFS: 400,
  CLEAR_R: 3.5,     // 機体からこの距離（m）より近い黒煙は薄くする
  sets: null,
  scene: null,
  puffs: [],        // 爆発のあとの黒煙（見た目だけ）
  lights: [],
  slashes: [],      // 斬撃の帯（数が少ないので1つずつのメッシュ）
  slashGeo: {},     // 振りの幅 → 形
  colors: {},       // 色の文字列 → [r, g, b]

  // ------------------------------------------------------------ 形と材質（最初に一度だけ）
  setup(scene) {
    this.scene = scene;
    this.uni = {
      uSky: { value: new THREE.Color(1, 1, 1) }, uGnd: { value: new THREE.Color(0.4, 0.3, 0.2) },
      uSun: { value: new THREE.Color(0.6, 0.6, 0.6) }, uSunDir: { value: new THREE.Vector3(-45, 80, -55).normalize() },
    };
    const lumpy = (r, detail, jit, seed) => {   // もこもこした球（煙・炎のかたまり）
      const g = new THREE.IcosahedronGeometry(r, detail);
      const p = g.attributes.position;
      let s = seed;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const memo = {};
      for (let i = 0; i < p.count; i++) {
        const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join();
        const k = memo[key] || (memo[key] = 1 + (rnd() - 0.5) * 2 * jit);   // 同じ頂点は同じだけずらす（割れ目を作らない）
        p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
      }
      // 向きは球の向きのままにする（面ごとの角を出さず、なめらかに見せる）
      const n = g.attributes.normal, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
      return g;
    };
    const puff = lumpy(1, 1, 0.13, 7);   // 三角形 80 個（数が多いので粗く。縁はぼかすので角は目立たない）
    const fire = lumpy(1, 1, 0.12, 31);
    const ball = new THREE.SphereGeometry(1, 7, 5);
    const chip = new THREE.BoxGeometry(1, 0.6, 0.8);
    const ring = new THREE.TorusGeometry(1, 0.05, 3, 28);
    ring.rotateX(Math.PI / 2);
    const smoke = this.mat({ lit: true, soft: 0.85 });
    const S = (geo, mat, shadow = false) => ({ base: geo, geo: null, mat, shadow, mesh: null, cap: 0 });
    this.sets = {
      smoke: S(puff, smoke),                                  // ミサイルの煙・爆発の黒煙
      dust: S(puff, smoke),                                   // 土煙
      fireGlow: S(ball, this.mat({ add: true, soft: 0.9 })),  // 炎のまわりの光
      fire: S(fire, this.mat({ soft: 0.45 })),                // 炎のかたまり（砂の上でも白飛びしないよう、足し合わせない）
      spark: S(ball, this.mat({ add: true, soft: 0 })),
      ring: S(ring, this.mat({ add: true, soft: 0 })),
      gib: S(chip, this.mat({ lit: true, soft: 0, solid: true }), true),
    };
    for (let i = 0; i < 2; i++) {
      const l = new THREE.PointLight(0xffa040, 0, 10, 1.6);
      scene.add(l);
      this.lights.push(l);
    }
  },

  // 1つずつ色と濃さを持てる材質。lit = 光を受ける、add = 足し合わせて光る、soft = 縁をぼかす幅（0 = ぼかさない）
  mat({ lit = false, add = false, soft = 0, solid = false }) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uSoft: { value: soft } }]), this.uni),   // 光は全部の材質で共有
      vertexShader: `
        attribute vec3 aColor;
        attribute float aAlpha;
        varying vec3 vN, vV, vC;
        varying float vA;
        #include <fog_pars_vertex>
        void main() {
          mat4 m = modelMatrix * instanceMatrix;
          vec4 wp = m * vec4(position, 1.0);
          vN = normalize(mat3(m) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          vC = aColor;
          vA = aAlpha;
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform vec3 uSky, uGnd, uSun, uSunDir;
        uniform float uSoft;
        varying vec3 vN, vV, vC;
        varying float vA;
        #include <fog_pars_fragment>
        void main() {
          vec3 n = normalize(vN);
          float e = abs(dot(n, normalize(vV)));   // 正面 = 1、縁 = 0
          float a = vA;
          if (uSoft > 0.0) a *= smoothstep(0.0, uSoft, e);
          vec3 c = vC;
          ${lit ? 'c *= mix(uGnd, uSky, 0.5 + 0.5 * n.y) + uSun * max(dot(n, uSunDir), 0.0);' : 'c *= 0.55 + 0.65 * e;'}
          gl_FragColor = vec4(c, a);
          ${add ? '' : '#include <fog_fragment>'}
        }`,
      fog: !add,
      transparent: !solid,
      depthWrite: solid,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
  },

  fit(I, need) {
    if (I.cap >= need) return;
    if (I.mesh) { this.scene.remove(I.mesh); I.mesh.dispose(); I.geo.dispose(); }
    I.cap = Math.max(64, I.cap * 2, need);
    const g = I.geo = I.base.clone();
    g.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(I.cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(new Float32Array(I.cap), 1).setUsage(THREE.DynamicDrawUsage));
    I.mesh = new THREE.InstancedMesh(g, I.mat, I.cap);
    I.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    I.mesh.castShadow = I.shadow;
    I.mesh.frustumCulled = false;
    I.mesh.renderOrder = 3;
    this.scene.add(I.mesh);
  },

  // view3d.js の光（空・照り返し・太陽）に、煙の明るさを合わせる
  setLight(hemi, sun) {
    const u = this.uni;
    u.uSky.value.copy(hemi.color).multiplyScalar(hemi.intensity * 1.25);
    u.uGnd.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity * 1.25);
    u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity);
  },

  rgb(s) {
    let c = this.colors[s];
    if (!c) { const t = new THREE.Color(s); c = this.colors[s] = [t.r, t.g, t.b]; }
    return c;
  },

  // 宙を飛ぶもの（火花・破片）の高さ：初めて描くときに上向きの速さを決め、落ちて地面で弾む
  fly(f, dt, h0, v0, v1, grav, bounce) {
    if (f._h == null) { f._h = h0; f._vz = v0 + Math.random() * (v1 - v0); f._spin = Math.random() * 6.3; }
    f._vz -= grav * dt;
    f._h += f._vz * dt;
    if (f._h < 0.05) { f._h = 0.05; f._vz = Math.abs(f._vz) * bounce; }
    return f._h;
  },

  // 爆発のあとの黒煙を出す（見た目だけ）
  smokeFrom(f) {
    const n = Math.round(Math.min(7, Math.max(2, f.size * 1.3)));
    for (let i = 0; i < n && this.puffs.length < this.MAX_PUFFS; i++) {
      const a = Math.random() * 6.283, d = Math.random() * f.size * 0.4;
      const life = 1.8 + Math.random() * 1.4;
      this.puffs.push({
        x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, h: f.size * (0.25 + Math.random() * 0.3),
        vx: Math.cos(a) * f.size * 0.25, vy: Math.sin(a) * f.size * 0.25, vh: (0.6 + Math.random() * 0.8) * (0.5 + f.size * 0.1),
        r0: f.size * 0.22, r1: f.size * (0.42 + Math.random() * 0.18), wait: 0.08 + Math.random() * 0.15,
        life, max: life, rot: Math.random() * 6.3, g: 0.24 + Math.random() * 0.1,
      });
    }
  },

  // ------------------------------------------------------------ 毎フレーム
  render(w, inView) {
    // 進んだ時間はゲームの時間で測る（一時停止中は止まり、倍速では速くなる）
    const dt = Math.min(0.1, Math.max(0, w.time - (this.t0 == null ? w.time : this.t0)));
    this.t0 = w.time;
    const L = {};   // 種類 → [[x, y, h, 向き, 大きさ(x,y,z), 色, 濃さ, 傾き], …]
    const put = (k, x, y, h, a, sx, sy, sz, c, al, tilt = 0) => (L[k] || (L[k] = [])).push([x, y, h, a, sx, sy, sz, c, al, tilt]);
    const booms = [];
    const slashes = [];
    for (const f of w.fx) {
      if (!inView(f.x, f.y, 12)) continue;
      const k = f.life / f.max, age = f.max - f.life;
      switch (f.type) {
        case 'boom': {
          if (!f._3d) { f._3d = 1; f._rot = Math.random() * 6.3; this.smokeFrom(f); }
          const r = f.size * (1.1 - k * 0.6);
          // 白っぽい黄色 → 橙 → 暗い赤。真ん中のかたまりと、まわりに盛り上がる4つのかたまり
          const t = 1 - k;
          const hot = [1, 0.95 - t * 0.75, 0.7 - t * 1.1].map(v => Math.max(0.05, v));
          const al = Math.min(1, k * 2);
          put('fire', f.x, f.y, r * 0.4 + age * 0.6, f._rot, r * 0.55, r * 0.5, r * 0.55, hot, al);
          for (let i = 0; i < 4; i++) {
            const a = f._rot + i * 1.571, d = r * (0.32 + 0.06 * i);
            const c = [hot[0] * 0.92, hot[1] * 0.7, hot[2] * 0.5];
            put('fire', f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, r * (0.25 + 0.12 * (i % 2)) + age * (0.4 + 0.3 * i),
              a * 2, r * 0.38, r * 0.34, r * 0.38, c, al * 0.9);
          }
          put('fireGlow', f.x, f.y, r * 0.42, 0, r * 1.15, r * 0.8, r * 1.15, [1, 0.5, 0.15], 0.4 * k * k);
          booms.push(f);
          break;
        }
        case 'smoke':   // ミサイルの煙（ミサイルの高さに出て、少し昇りながら広がる）
          put('smoke', f.x, f.y, 1.4 + age * 0.6, (f.x + f.y) * 3, f.size * (2 - k), f.size * (2 - k) * 0.85, f.size * (2 - k), [0.62, 0.6, 0.56], 0.5 * k);
          break;
        case 'dust': {   // 土煙（低く平たい）
          const r = f.size * (1.6 - k * 0.6);
          put('dust', f.x, f.y, r * 0.25, (f.x - f.y) * 2, r, r * 0.5, r, [0.78, 0.66, 0.49], 0.42 * k);
          break;
        }
        case 'spark': {
          const h = this.fly(f, dt, 0.9, 1.5, 5, 18, 0.3);
          const v = Math.hypot(f.vx || 0, f.vy || 0);
          const s = f.size * 0.7;
          put('spark', f.x, f.y, h, Math.atan2(f.vy || 0, f.vx || 0), s + v * 0.02, s * 0.6, s * 0.6, [1 * k + 0.2, 0.85 * k, 0.45 * k], 1);
          break;
        }
        case 'gib': {
          const h = this.fly(f, dt, f.size > 0.4 ? 1.4 : 0.6, 2, 7, 22, 0.35);
          const s = f.size * Math.min(1, k * 2.5);
          put('gib', f.x, f.y, h + s * 0.3, f._spin + age * 9, s, s, s, this.rgb(f.color), 1, f._spin * 1.7 + age * 7);
          break;
        }
        case 'ring': {   // 衝撃波（地面すれすれに広がる輪）
          const r = f.size * (1 - k * 0.85);
          put('ring', f.x, f.y, 0.2, 0, r, 1 + r * 0.15, r, [1, 0.88, 0.65], 0.8 * k);
          break;
        }
        case 'slash': slashes.push(f); break;
      }
    }

    // 爆発のあとの黒煙。機体（自機・対戦相手）の近くでは薄くして、機体が煙に隠れないようにする
    const mechs = [w.player, w.vs ? w.rival : null].filter(M => M && !M.dead);
    const CLEAR = this.CLEAR_R;
    for (const p of this.puffs) {
      p.life -= dt;
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt;
      p.vx *= 1 - 2 * dt; p.vy *= 1 - 2 * dt; p.vh *= 1 - 0.6 * dt;
      const k = p.life / p.max, r = p.r1 + (p.r0 - p.r1) * k * k;
      let al = 0.5 * Math.min(1, (1 - k) * 6) * Math.sqrt(k);
      for (const M of mechs) {
        const d = Math.hypot(p.x - M.x, p.y - M.y) - r * 0.5;
        if (d < CLEAR) al *= 0.25 + 0.75 * Math.max(0, d / CLEAR);
      }
      if (inView(p.x, p.y, 12)) put('smoke', p.x, p.y, p.h, p.rot, r, r * 0.85, r, [p.g, p.g * 0.95, p.g * 0.9], al);
    }
    this.puffs = this.puffs.filter(p => p.life > 0);

    this.draw(L);
    this.drawSlashes(slashes);
    this.flash(booms);
  },

  draw(L) {
    const m4 = this.m4 || (this.m4 = new THREE.Matrix4());
    const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(1, 0, 0);
    const p = new THREE.Vector3(), sc = new THREE.Vector3();
    for (const [k, I] of Object.entries(this.sets)) {
      const list = L[k] || [];
      if (list.length) this.fit(I, list.length);
      if (!I.mesh) continue;
      const col = I.geo.attributes.aColor, alp = I.geo.attributes.aAlpha;
      list.forEach(([x, y, h, a, sx, sy, sz, c, al, tilt], i) => {
        p.set(x, h, y);
        q.setFromAxisAngle(up, -a);
        if (tilt) q.multiply(q2.setFromAxisAngle(ax, tilt));
        sc.set(sx, sy, sz);
        m4.compose(p, q, sc);
        I.mesh.setMatrixAt(i, m4);
        col.setXYZ(i, c[0], c[1], c[2]);
        alp.setX(i, al);
      });
      I.mesh.count = list.length;
      I.mesh.visible = list.length > 0;
      if (list.length) {
        I.mesh.instanceMatrix.needsUpdate = true;
        col.needsUpdate = true;
        alp.needsUpdate = true;
      }
    }
  },

  // 斬撃：振った向きに沿って曲がる光の帯（上下の端はぼかす）
  drawSlashes(list) {
    while (this.slashes.length < list.length) {
      const m = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      }));
      m.renderOrder = 3;
      this.scene.add(m);
      this.slashes.push(m);
    }
    this.slashes.forEach((m, i) => {
      const f = list[i];
      m.visible = !!f;
      if (!f) return;
      const key = f.arc.toFixed(3);
      if (!this.slashGeo[key]) {
        // 円柱の側面の一部（game の向き 0 = +x を中心に、幅 arc）。高さ 1、色は中ほどが明るい
        const g = new THREE.CylinderGeometry(1, 1, 1, 16, 2, true, Math.PI / 2 - f.arc / 2, f.arc);
        const pos = g.attributes.position, c = [];
        for (let j = 0; j < pos.count; j++) {
          const v = Math.max(0, 1 - Math.abs(pos.getY(j)) * 2);
          c.push(1 * v, 0.6 * v, 0.25 * v);
        }
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
        this.slashGeo[key] = g;
      }
      m.geometry = this.slashGeo[key];
      const k = f.life / f.max, R = f.range * (0.8 + 0.2 * (1 - k));
      const big = f.range > 6;   // ボスの薙ぎ払いは高く太く
      m.position.set(f.x, big ? 1.6 : 1.15, f.y);
      m.rotation.y = -f.a;
      m.scale.set(R, big ? 1.8 : 0.9, R);
      m.material.opacity = k;
    });
  },

  // 大きい爆発は、まわりを一瞬照らす（新しくて大きいものから2つ）
  flash(booms) {
    booms.sort((a, b) => b.size * b.life / b.max - a.size * a.life / a.max);
    this.lights.forEach((l, i) => {
      const f = booms[i];
      if (!f || f.size < 1.2) { l.intensity = 0; return; }
      const k = f.life / f.max;
      l.position.set(f.x, f.size * 0.7, f.y);
      l.distance = f.size * 5;
      l.intensity = 2.2 * k * k * Math.min(1, f.size / 3);
    });
  },

  clear() {
    if (!this.sets) return;
    for (const I of Object.values(this.sets)) {
      if (I.mesh) { this.scene.remove(I.mesh); I.mesh.dispose(); I.geo.dispose(); I.mesh = null; I.geo = null; I.cap = 0; }
    }
    for (const m of this.slashes) m.visible = false;
    for (const l of this.lights) l.intensity = 0;
    this.puffs = [];
  },
};
