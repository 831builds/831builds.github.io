/* Draws the 3D pad and runs the bubble. The projects themselves are in projects.js. */
{
const $ = s => document.querySelector(s);
const P = window.PROJECTS, COLS = 3;
const hero = $('#hero'), canvas = $('#pad'), card = $('#card'), shell = card.querySelector('.shell'), body = card.querySelector('.body');
const lead = $('#lead'), leadPath = lead.querySelector('path'), leadDot = lead.querySelector('circle');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tall = matchMedia('(max-aspect-ratio: 11/10)');
const svg = p => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" width="400" height="400">${p.icon.replaceAll('KEY', p.color)}</svg>`;

// very dark buttons need a lighter line to show up against the sky
const luma = c => { const n = parseInt(c.slice(1), 16); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
const lineColor = p => luma(p.color) < .25 ? '#9fb0d0' : p.color;

/* ---------- plain list and keyboard links ---------- */
P.forEach((p, i) => {
  const a = document.createElement(p.also ? 'div' : 'a'); // two places to go: the words are links, not the whole row
  a.className = 'row';
  if (!p.also) a.href = p.url;
  a.style.setProperty('--key', p.color);
  a.style.setProperty('--line', lineColor(p));
  a.innerHTML = `<span class="tile" aria-hidden="true">${svg(p)}</span><div><h3></h3><p></p><b></b></div>`;
  a.querySelector('h3').textContent = p.name;
  a.querySelector('p').textContent = p.text;
  a.querySelector('b').textContent = p.go;
  if (p.also) {
    const first = a.querySelector('b'), second = first.cloneNode();
    first.after(second);
    [[first, p], [second, p.also]].forEach(([b, o]) => { const l = document.createElement('a'); l.href = o.url; l.textContent = o.go; b.replaceChildren(l); });
  }
  $('#list').append(a);

  for (const o of p.also ? [p, p.also] : [p]) {
    const k = document.createElement('a');
    k.href = o.url;
    k.textContent = p.also ? `${p.name}: ${o.go}` : p.name;
    k.onfocus = () => { if (k.matches(':focus-visible')) open(i); };
    $('#keys').append(k);
  }
  if (p.img) new Image().src = p.img;
});
$('#keys').addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) close(); });

/* ---------- where each button sits ---------- */
const rows = Math.ceil(P.length / COLS);
const slots = P.map((p, i) => {
  const col = i % COLS, row = Math.floor(i / COLS), w = i === P.length - 1 ? COLS - col : 1;
  return { w, x: col + w / 2 - COLS / 2, z: row + .5 - rows / 2 };
});

/* ---------- 3D scene ---------- */
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { $('#hint').textContent = 'The 3D pad could not start here. Every project is in the list below.'; }

let open = () => {}, close = () => {};
if (renderer) start();

function start() {
  const T = THREE, V3 = T.Vector3;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60);
  cam.position.z = 13;

  /* a pretend photo studio: big soft lamps that show up as reflections */
  {
    const studio = new T.Scene();
    const add = (color, power, w, h, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
    };
    studio.add(new T.Mesh(new T.BoxGeometry(30, 30, 30), new T.MeshBasicMaterial({ color: '#161a26', side: T.BackSide })));
    add('#ffffff', 9, 9, 5, -5, 10, 7);
    add('#ffe2b8', 5, 3, 10, 12, 2, 5);
    add('#b9c8f2', 3.4, 12, 4, 0, -11, 6);
    add('#ffffff', 3, 6, 6, 3, 5, 13);
    const gen = new T.PMREMGenerator(renderer);
    scene.environment = gen.fromScene(studio, .035).texture;
    scene.environmentIntensity = .62;
  }
  const sun = new T.DirectionalLight('#fff4e4', 2.5);
  sun.position.set(-4.5, 7, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 2, far: 22 });
  sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .025;
  scene.add(sun);
  const rim = new T.DirectionalLight('#a9b6e6', .8);
  rim.position.set(6, -4, 2);
  scene.add(rim);

  /* tilt follows the mouse; rest is the pose the pad relaxes to */
  const tilt = new T.Group(), rest = new T.Group(), pad = new T.Group();
  scene.add(tilt); tilt.add(rest); rest.add(pad);

  /* outline of a rounded rectangle, always the same number of points */
  const outline = (hw, hd, r) => {
    const pts = [], C = 9, E = 6;
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, q]) => {
      const cx = sx * (hw - r), cz = sz * (hd - r);
      for (let i = 0; i <= C; i++) { const a = (q + i / C) * Math.PI / 2; pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
      const a = pts[pts.length - 1], end = (q + 1) * Math.PI / 2, nx = [[-1, 1], [-1, -1], [1, -1], [1, 1]][q];
      const b = [nx[0] * (hw - r) + r * Math.cos(end), nx[1] * (hd - r) + r * Math.sin(end)];
      for (let i = 1; i < E; i++) pts.push([a[0] + (b[0] - a[0]) * i / E, a[1] + (b[1] - a[1]) * i / E]);
    });
    return pts;
  };

  /* one keycap: tapered sides, soft top edge, dished top like a real key */
  const H = .56;
  const capGeometry = w => {
    const hw = w / 2 - .035, hd = .465, taper = .085, f = .075, dish = .045, lean = -.025;
    const pos = [], uv = [], col = [], idx = [];
    const tw = hw - taper - f, td = hd - taper - f;
    const ring = (inset, y, r, s = 1) => {
      const shade = .3 + .7 * Math.min(1, Math.max(0, y / (H * .75))) ** .8;
      for (const [x, z] of outline(hw - inset, hd - inset, r)) {
        const px = x * s, pz = z * s + lean * y / H;
        const dip = s < 1 ? dish * (1 - Math.abs(px / tw) ** (2 * w)) * (1 - (z * s / td) ** 2) : 0;
        pos.push(px, y - dip, pz); uv.push(px / (2 * hw) + .5, .5 - pz / (2 * hd)); col.push(shade, shade, shade);
      }
    };
    let n = 0;
    for (let i = 0; i <= 8; i++, n++) { const t = i / 8; ring(taper * t ** 1.2, t * (H - f), .1 + .06 * t); }
    for (let i = 1; i <= 8; i++, n++) { const a = i / 8 * Math.PI / 2; ring(taper + f * (1 - Math.cos(a)), H - f + f * Math.sin(a), .16 - .03 * i / 8); }
    for (let i = 1; i <= 24; i++, n++) ring(taper + f, H, .13, Math.max(1 - i / 24, .0001));
    const m = pos.length / 3 / n;
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < m; i++) {
      const a = j * m + i, b = j * m + (i + 1) % m, c = a + m, d = b + m;
      idx.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  };

  /* the inside of a keycap, only drawn while a button is off the pad: a hollow shell with the socket that grips the switch */
  const underParts = w => {
    const hw = w / 2 - .035, hd = .465, pos = [], col = [], idx = [], top = H - .12;
    const rings = [[0, 0, .1, 1, .8], [.05, 0, .09, 1, .8], [.05, .001, .09, 1, .6], [.135, top, .1, 1, .3], [.135, top, .1, .0001, .34]];
    for (const [inset, y, r, k, shade] of rings) for (const [x, z] of outline(hw - inset, hd - inset, r)) { pos.push(x * k, y, z * k); col.push(shade, shade, shade); }
    const m = pos.length / 3 / rings.length;
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
    const shell = new T.BufferGeometry();
    shell.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); shell.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    shell.setIndex(idx); shell.computeVertexNormals();
    const posts = (w < 2 ? [0] : [-(w / 2 - .35), 0, w / 2 - .35]).map(x => {
      const s = new T.Shape(), plus = new T.Path(), a = .024, b = .075; s.absarc(x, 0, .125, 0, Math.PI * 2);
      [[a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a], [-a, b], [a, b]].forEach(([p, q], i) => plus[i ? 'lineTo' : 'moveTo'](x + p, q));
      plus.closePath(); s.holes.push(plus); return s;
    });
    const post = new T.ExtrudeGeometry(posts, { depth: top - .03, bevelEnabled: false, curveSegments: 12 });
    post.rotateX(-Math.PI / 2); post.translate(0, .03, 0);
    post.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(post.attributes.position.count * 3).fill(.75), 3));
    return [shell, post];
  };

  /* case: a body, and a raised rim around the buttons */
  const round = (path, w, d, r) => {
    const x = w / 2, y = d / 2;
    path.moveTo(-x + r, -y); path.lineTo(x - r, -y); path.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    path.lineTo(x, y - r); path.absarc(x - r, y - r, r, 0, Math.PI / 2);
    path.lineTo(-x + r, y); path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    path.lineTo(-x, -y + r); path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return path;
  };
  const CW = COLS + .5, CD = rows + .5, caseMat = new T.MeshPhysicalMaterial({ color: '#2b2f3b', roughness: .42, metalness: .45, clearcoat: .35, clearcoatRoughness: .4 });
  const slab = (shape, depth, bevel, y, mat) => {
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 8, curveSegments: 20 });
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; pad.add(m); return m;
  };
  slab(round(new T.Shape(), CW, CD, .34), .3, .1, -.5, caseMat);
  const frame = round(new T.Shape(), CW, CD, .34);
  frame.holes.push(round(new T.Path(), COLS + .02, rows + .02, .16));
  slab(frame, .13, .045, -.045, caseMat);

  /* what you see before the buttons land: a metal plate full of mechanical switches.
     Every part of every switch is glued into just two shapes (solid parts and smoky plastic), so it costs almost nothing to draw. */
  {
    const bag = () => ({ p: [], n: [], c: [] }), all = bag(), allSmoky = bag(), one = bag(), oneSmoky = bag(), tint = new T.Color();
    let solid = one, smoky = oneSmoky;
    // adds a shape to one of the two; lower parts are shaded darker, and "top" narrows it toward the top.
    // Faces that point straight down can never be seen, so they are left out.
    const put = (bag, g, color, x, y, z, h = 1, top = 1, low = .55) => {
      if (g.index) g = g.toNonIndexed();
      const q = g.attributes.position;
      for (let i = 0; i < q.count; i++) { const s = 1 + (top - 1) * T.MathUtils.clamp(q.getY(i) / h, 0, 1); q.setX(i, q.getX(i) * s); q.setZ(i, q.getZ(i) * s); }
      g.computeVertexNormals(); tint.set(color);
      const n = g.attributes.normal;
      for (let i = 0; i < q.count; i++) {
        if (n.getY(i - i % 3) < -.3) continue;
        const k = 65535 * (low + (1 - low) * T.MathUtils.clamp(q.getY(i) / h, 0, 1));
        bag.p.push(q.getX(i) + x, q.getY(i) + y, q.getZ(i) + z); bag.c.push(tint.r * k, tint.g * k, tint.b * k);
        bag.n.push(n.getX(i) * 127, n.getY(i) * 127, n.getZ(i) * 127);
      }
      g.dispose();
    };
    // a block standing on y = 0 with softened edges, with an optional square hole through it
    const block = (w, d, h, r, soft, hole) => {
      const s = round(new T.Shape(), w, d, r);
      if (hole) s.holes.push(round(new T.Path(), hole, hole, .02));
      const g = new T.ExtrudeGeometry(s, { depth: h - 2 * soft, bevelEnabled: true, bevelThickness: soft, bevelSize: soft, bevelOffset: -soft, bevelSegments: 1, curveSegments: 3 });
      g.translate(0, 0, soft); g.rotateX(-Math.PI / 2); return g;
    };
    const box = (w, h, d) => { const g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
    const P0 = -.075, white = '#dedfdf';
    const cross = (x, z, y, h, size, arm) => { put(solid, box(size, h, arm), white, x, y, z, h, 1, .7); put(solid, box(arm, h, size), white, x, y, z, h, 1, .7); };

    // one switch, made once...
    put(solid, block(.8, .8, .05, .05, .012), '#1c1f29', 0, P0, 0, .05);            // the lip that sits on the plate
    put(solid, box(.5, .17, .46), '#0b0c11', 0, P0 + .05, 0, .17, .9);               // works inside, seen through the plastic
    put(solid, box(.1, .12, .012), '#d99a4a', -.1, P0 + .06, .275, .12);     // copper contacts
    put(solid, box(.1, .12, .012), '#d99a4a', .1, P0 + .06, .275, .12);
    put(smoky, block(.74, .74, .1, .05, .014), '#2f3644', 0, P0 + .045, 0, .1, .97);
    put(smoky, block(.66, .66, .15, .05, .02), '#434c5f', 0, P0 + .13, 0, .15, .86);
    for (const s of [-1, 1]) put(solid, box(.05, .11, .16), '#343a48', s * .345, P0 + .05, 0, .11); // side clips
    put(solid, box(.2, .012, .05), '#59647c', 0, P0 + .276, .23, .012);         // light window
    put(solid, block(.36, .36, .03, .04, .008), '#0d0f15', 0, P0 + .268, 0, .03);   // collar around the stem
    put(solid, block(.3, .3, .15, .045, .012, .24), white, 0, .19, 0, .15, 1, .45); // stem: a square sleeve with a cross in it
    cross(0, 0, .19, .135, .245, .07);
    // ...and stamped under every button
    const stamp = (from, to, x, z) => { for (let i = 0; i < from.p.length; i += 3) { to.p.push(from.p[i] + x, from.p[i + 1], from.p[i + 2] + z); for (const k of 'nc') to[k].push(from[k][i], from[k][i + 1], from[k][i + 2]); } };
    solid = all; smoky = allSmoky;
    const plate = new T.PlaneGeometry(COLS + .1, rows + .1); plate.rotateX(-Math.PI / 2);
    put(solid, plate, '#1a1d26', 0, P0, 0, 1, 1, 1);

    slots.forEach(({ x, z, w }) => {
      stamp(one, all, x, z); stamp(oneSmoky, allSmoky, x, z);
      if (w < 2) return;
      // a wide button gets a support at each end, joined by a steel wire, like a real space bar
      const far = w / 2 - .35;
      for (const s of [-1, 1]) {
        put(solid, block(.25, .56, .2, .05, .015), '#20242e', x + s * far, P0, z, .2, .92);
        put(solid, block(.17, .2, .16, .03, .01), '#0d0f15', x + s * far, .1, z - .05, .16);
        cross(x + s * far, z - .05, .24, .06, .13, .045);
        put(solid, box(.024, .024, .2), '#7f8695', x + s * far, P0 + .03, z + .32, .03);
      }
      put(solid, box(far * 2 + .024, .024, .024), '#7f8695', x, P0 + .03, z + .42, .03);
    });
    // small screws where four buttons meet
    for (let c = 1; c < COLS; c++) for (let r = 1; r < rows - 1; r++) {
      const sx = c - COLS / 2, sz = r - rows / 2, head = new T.Shape(); head.absarc(0, 0, .05, 0, Math.PI * 2);
      const g = new T.ExtrudeGeometry(head, { depth: .02, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-Math.PI / 2);
      put(solid, g, '#3b404d', sx, P0, sz, .02); put(solid, box(.06, .004, .014), '#15171e', sx, P0 + .02, sz, .004);
    }
    const Small = Object.getPrototypeOf(T.Float32BufferAttribute); // same thing, but it also takes smaller numbers, which use less memory
    const build = (bag, opts) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(bag.p, 3));
      g.setAttribute('normal', new Small(new Int8Array(bag.n), 3, true)); g.setAttribute('color', new Small(new Uint16Array(bag.c), 3, true));
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, ...opts })); m.receiveShadow = true; pad.add(m); return m;
    };
    build(solid, { roughness: .5, metalness: .1 }).castShadow = true;
    build(smoky, { roughness: .1, envMapIntensity: 2.6, transparent: true, opacity: .55, depthWrite: false });
  }

  /* curly cable floating off into space */
  const cable = new T.Group(); pad.add(cable);
  const addCable = () => { // phones never show it, so they never build it
    const back = -CD / 2, spine = new T.CatmullRomCurve3([[.9, -.22, back + .1], [.9, -.2, back - .55], [1.35, .1, back - 1.3], [2.7, .3, back - 1.75], [4.6, .1, back - 1.7], [7.5, .7, back - 2.6], [11, 1.2, back - 4]].map(a => new V3(...a)));
    class Coil extends T.Curve {
      getPoint(t, out = new V3()) {
        const c = spine.getPoint(t), d = spine.getTangent(t), up = new V3(0, 1, 0), s = new V3().crossVectors(d, up).normalize(), u = new V3().crossVectors(s, d);
        const amp = .17 * T.MathUtils.smoothstep(t, .16, .24), a = t * Math.PI * 2 * 46;
        return out.copy(c).addScaledVector(s, Math.cos(a) * amp).addScaledVector(u, Math.sin(a) * amp);
      }
    }
    const wire = new T.Mesh(new T.TubeGeometry(new Coil(), 1500, .05, 8), new T.MeshPhysicalMaterial({ color: '#ff9f2e', roughness: .45, clearcoat: .5, clearcoatRoughness: .3 }));
    wire.castShadow = true; cable.add(wire);
    const plug = new T.Mesh(new T.BoxGeometry(.34, .22, .34), new T.MeshPhysicalMaterial({ color: '#0d0f15', roughness: .5 }));
    plug.position.set(.9, -.22, back - .1); cable.add(plug);
  };

  /* buttons */
  const caps = {}, unders = {}; // buttons of the same width share one shape
  const maxAniso = renderer.capabilities.getMaxAnisotropy(), hits = [];
  const keys = P.map((p, i) => {
    const s = slots[i], g = new T.Group();
    g.position.set(s.x, 0, s.z); pad.add(g);
    const mat = new T.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: .44, clearcoat: .3, clearcoatRoughness: .35, emissive: '#ffffff', emissiveIntensity: 0 });
    const cap = new T.Mesh(caps[s.w] ??= capGeometry(s.w), mat);
    cap.castShadow = cap.receiveShadow = true; g.add(cap);
    // roomy invisible box for the mouse or finger, so there are no dead gaps between buttons
    const hit = new T.Mesh(new T.BoxGeometry(s.w, .6, 1), new T.MeshBasicMaterial());
    hit.position.set(s.x, .3, s.z); hit.visible = false; hit.userData.i = i; pad.add(hit); hits.push(hit);
    const under = new T.Group(), underMat = new T.MeshStandardMaterial({ color: p.color, vertexColors: true, roughness: .55 });
    for (const part of unders[s.w] ??= underParts(s.w)) under.add(new T.Mesh(part, underMat));
    under.visible = false; cap.add(under);
    return { g, cap, under, fly: null, mat, y: calm ? 0 : 3.4, v: 0, press: 0, glow: 0 };
  });

  /* print the symbols on the buttons */
  const printKeys = () => P.forEach((p, i) => {
    const U = 640, w = slots[i].w, c = document.createElement('canvas');
    c.width = Math.round((w - .07) / .93 * U); c.height = U;
    const x = c.getContext('2d'), im = new Image();
    im.onload = () => {
      x.fillStyle = p.color; x.fillRect(0, 0, c.width, U);
      const size = U * .56, cy = U * .475;
      if (p.label && w > 1) {
        x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
        x.font = `900 ${U * .47}px Archivo, system-ui, sans-serif`;
        const tw = x.measureText(p.label).width, gap = U * .13, left = (c.width - tw - gap - size) / 2;
        x.fillText(p.label, left, cy + U * .165);
        x.drawImage(im, left + tw + gap, cy - size / 2, size, size);
      } else x.drawImage(im, (c.width - size) / 2, cy - size / 2, size, size);
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAniso;
      keys[i].mat.map = keys[i].mat.emissiveMap = t; keys[i].mat.needsUpdate = true;
      wake();
    };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(p));
  });
  document.fonts.load('900 40px Archivo', '831').then(printKeys, printKeys);

  /* colored light that shines out from under the chosen button */
  const glow = new T.PointLight('#fff', 0, 2.6, 1.6);
  glow.position.y = .06; pad.add(glow);

  /* ---------- a strip of masking tape with a warning on it. It doesn't hold for long. ---------- */
  const TAPE_HOLDS = 1700, TL = 1.5, TW = .58;
  let tape = null;
  {
    let seed = 8; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, off = n => (rnd() - .5) * 2 * n; // always the same mess
    const c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = 900, h = c.height = 348;
    x.fillStyle = '#dfc88e'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { x.fillStyle = rnd() < .5 ? '#fff3cf30' : '#8a6a2c1c'; x.fillRect(rnd() * w, rnd() * h * .6 - 20, 1 + rnd() * 3, h * (.2 + rnd() * .8)); } // crinkles
    x.fillStyle = '#8a6a2c30'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5);
    // letters as marker strokes: [width, path], standing on y = 0
    const pen = {
      d: [62, 'M44-50C30-66 4-52 5-24C6 2 36 4 46-22M48-112C47-70 46-30 52 2'], o: [60, 'M34-58C10-60 2-34 7-14C14 8 48 4 50-24C51-48 38-60 24-56'],
      n: [62, 'M6-56C8-36 9-18 8 2M9-30C18-54 38-64 44-44C48-30 46-14 50 1'], "'": [20, 'M9-114C9-104 6-94 3-86'],
      t: [54, 'M24-98C22-60 20-30 24-10C27 2 38 2 44-6M2-62C18-66 32-66 46-70'], p: [62, 'M8-56C10-20 9 14 7 40M9-38C20-64 52-62 50-32C48-4 22 4 10-10'],
      u: [64, 'M6-58C4-30 4-2 22 0C38 0 46-24 47-56M47-56C47-30 48-14 54 1'], l: [28, 'M10-114C8-70 7-30 11 1'],
      b: [62, 'M8-112C9-70 8-30 9-2M9-28C20-62 54-56 51-26C48 4 20 6 9-8'], s: [52, 'M42-52C28-66 6-58 10-42C14-28 42-32 42-14C41 6 14 6 3-8'], ' ': [40, '']
    };
    x.strokeStyle = '#15141af0'; x.lineCap = x.lineJoin = 'round';
    [["don't pull", 112, 160, 1.1, -.03], ['on buttons', 84, 300, 1.12, .02]].forEach(([words, x0, y0, size, slope]) => {
      let at = 0;
      for (const ch of words) {
        const [wide, path] = pen[ch], k = size * (1 + off(.15)), p = new Path2D(path);
        x.save(); x.translate(x0 + at, y0 + at * slope + off(11)); x.rotate(off(.2)); x.transform(1, 0, off(.16), 1, 0, 0); x.scale(k * (1 + off(.12)), k);
        x.lineWidth = 14 + off(3); x.stroke(p); x.translate(3, 2 + off(2)); x.rotate(off(.03)); x.lineWidth = 10; x.stroke(p);
        x.restore(); at += (wide + 9 + off(4)) * size;
      }
    });
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = maxAniso;
    // the strip: torn ends, and the loose half sags over the edge of the case
    const NX = 16, NZ = 12, g = new T.PlaneGeometry(TL, TW, NX, NZ), q = g.attributes.position; g.rotateX(-Math.PI / 2);
    for (let i = 0; i < q.count; i++) {
      const col = i % (NX + 1), z = q.getZ(i), loose = Math.max(0, z + .06), u = col / NX;
      if (col === 0 || col === NX) q.setX(i, q.getX(i) + off(.028));
      q.setX(i, q.getX(i) + TL / 2);
      q.setY(i, -1.5 * loose * loose + .05 * Math.max(0, u - .82) / .18 + .006 * Math.sin(u * 19 + z * 9));
    }
    g.computeVertexNormals();
    g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(q.count * 3).fill(1), 3));
    const f = [...g.index.array]; g.setIndex(f.concat([...f].reverse())); // seen from both sides
    // same kind of material as the buttons, so there is nothing extra to prepare at startup
    const mat = new T.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .1, roughness: .85, clearcoat: .02, clearcoatRoughness: .8 });
    const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
    const at = new T.Group(); at.position.set(.27, .15, CD / 2 + .06); at.rotation.y = .06; at.add(m); pad.add(at);
    tape = { at, m, mat, map, g, t: 0, v: null };
  }
  const dropTape = dt => {
    const a = tape.at;
    if (clock * 1000 < TAPE_HOLDS) return; // counts time on screen, not time spent loading
    tape.t += dt;
    const gone = () => { a.removeFromParent(); tape.g.dispose(); tape.map.dispose(); tape.mat.dispose(); tape = null; };
    if (calm) return gone();
    if (!tape.v) { // one end lets go first and swings down...
      const k = Math.min(1, tape.t / .3), e = k * k;
      a.rotation.set(0, .06 - 1.05 * e, 0); a.position.y = .15 + .1 * Math.min(1, k * 2);
      if (k < 1) return;
      scene.attach(a); // ...then the rest of it does
      tape.m.position.x = -TL / 2; a.translateX(TL / 2); tape.v = new V3(.25, -1.6, .8); tape.t = 0;
    }
    tape.v.y -= 9 / Math.max(view.z, .6) * dt; a.position.addScaledVector(tape.v, dt); a.position.x += Math.cos(tape.t * 7) * .5 * dt;
    a.rotateY(-2.4 * dt); a.rotateX(Math.sin(tape.t * 6 + .6) * 3.4 * dt); a.rotateZ(1.3 * dt);
    if (a.position.y < -3 / view.z - 1.3) gone();
  };

  /* stars */
  const starMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, m: { value: new T.Vector2() }, px: { value: 1 }, hx: { value: 0 }, hy: { value: 0 }, hr: { value: 0 }, wide: { value: 1 } },
    vertexShader: `attribute vec3 s; uniform float t, px, hx, hy, hr, wide; uniform vec2 m; varying float a;
      void main(){ vec2 p = position.xy + m * s.x * .05, d = (p - vec2(hx, hy)) * vec2(wide, 1.); p += d / vec2(wide, 1.) * hr * hr * 3. / (dot(d, d) + hr * hr * .4); gl_Position = vec4(p, .999, 1.); gl_PointSize = (1.2 + 2.6 * s.x * s.x) * px; a = (.25 + .7 * s.x) * (.72 + .28 * sin(t * s.y + s.z)); }`,
    fragmentShader: `varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(.88, .92, 1., a * smoothstep(.5, .1, d)); }`
  });
  {
    const g = new T.BufferGeometry(), p = [], s = [];
    for (let i = 0; i < 240; i++) { p.push(Math.random() * 2.2 - 1.1, Math.random() * 2.2 - 1.1, 0); s.push(Math.random() ** 2.2, .4 + Math.random() * 1.4, Math.random() * 6.3); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 3));
    const stars = new T.Points(g, starMat); stars.frustumCulled = false; stars.renderOrder = -1; scene.add(stars);
  }

  /* ---------- the black hole that opens in space while a button is off the pad ----------
     One flat picture drawn by the graphics card far behind the pad: a dark ball, a tilted ring of hot gas,
     and the light from the back of the ring bent over the top of the ball. */
  const hole = { x: 0, y: 0, r: 1, open: 0, flash: 0, want: false, ready: false };
  const holeMat = new T.ShaderMaterial({
    transparent: true, premultipliedAlpha: true, depthWrite: false,
    uniforms: { t: { value: 0 }, open: { value: 0 }, flash: { value: 0 }, cx: { value: 0 }, cy: { value: 0 }, rx: { value: 0 }, ry: { value: 0 } },
    vertexShader: `uniform float cx, cy, rx, ry; varying vec2 p;
      void main(){ p = position.xy * vec2(5.6, 3.7); vec2 q = mat2(.966, -.259, .259, .966) * p; gl_Position = vec4(cx + q.x * rx, cy + q.y * ry, .9999, 1.); }`,
    fragmentShader: `uniform float t, open, flash; varying vec2 p;
      float h(vec2 i){ return fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453); }
      float noise(vec2 x, float n){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); float a = mod(i.y, n), b = mod(i.y + 1., n);
        return mix(mix(h(vec2(i.x, a)), h(vec2(i.x + 1., a)), f.x), mix(h(vec2(i.x, b)), h(vec2(i.x + 1., b)), f.x), f.y); }
      vec3 gas(float r, float a){
        float band = smoothstep(1.5, 1.95, r) * smoothstep(5., 2.7, r), y = a / 6.28319 + .5;
        float s = .5 * noise(vec2(r * 4., fract(y + r * .14 + t * .13) * 9.), 9.) + .5 * noise(vec2(r * 12., fract(y + t * .2) * 14.), 14.);
        float heat = smoothstep(4.7, 1.6, r);
        vec3 c = mix(vec3(.62, .1, .03), vec3(1., .55, .16), heat); c = mix(c, vec3(1., .93, .8), heat * heat * heat);
        return c * band * (.16 + 2.1 * s * s) * (.45 + heat);
      }
      void main(){
        float r = length(p), up = p.y / max(r, .001), a = atan(p.y, p.x);
        vec2 d = vec2(p.x, p.y / .2); float rd = length(d);
        float hidden = p.y > 0. ? smoothstep(.98, 1.06, r) : 1.;
        vec3 c = gas(rd, atan(d.y, d.x)) * hidden * 1.15;
        float out_ = smoothstep(1., 1.05, r);
        c += gas(1.55 + (r - 1.04) * 2.7, a) * out_ * smoothstep(-.25, .55, up) * .95;
        c += gas(1.6 + (r - 1.04) * 7., a) * out_ * smoothstep(.1, -.6, up) * .7;
        c += vec3(1., .86, .66) * exp(-pow((r - 1.035) / .03, 2.)) * (.8 + 2.5 * flash);
        c *= 1. - .42 * p.x / (r + .6); // the side turning toward you is brighter
        c += vec3(1., .5, .2) * (.1 + .5 * flash) * exp(-r * .85) * out_;
        float edge = smoothstep(5.6, 4.2, abs(p.x)) * smoothstep(3.7, 2.5, abs(p.y));
        c = (1. - exp(-c * 1.5)) * edge;
        float solid = max(smoothstep(1.04, .985, r), clamp(max(c.r, max(c.g, c.b)), 0., 1.) * .8 * edge);
        gl_FragColor = vec4(c, solid) * open;
      }`
  });
  const holeMesh = new T.Mesh(new T.PlaneGeometry(2, 2), holeMat);
  holeMesh.frustumCulled = false; holeMesh.renderOrder = -.5; holeMesh.visible = false; scene.add(holeMesh);
  const placeHole = () => { // phones: in the sky above the pad. Computers: in the open space to the lower left, tucked behind the pad
    if (tall.matches) {
      if (active >= 0) return;
      const top = $('#sub').getBoundingClientRect().bottom - hero.getBoundingClientRect().top, gap = Math.max(60, Hh / 2 + aim.y - box.t * aim.z * Hh / 2 - top);
      hole.x = W / 2; hole.y = top + gap * .55; hole.r = Math.min(gap * .27, W * .088);
    } else { hole.x = W * .4; hole.y = Hh * .725; hole.r = Math.min(Hh * .078, W * .045); }
  };
  const drawHole = dt => {
    const want = keys.some(k => k.fly && k.fly.mode !== 'free' && k.fly.mode !== 'back');
    if (want !== hole.want) { hole.want = want; if (tall.matches) retarget(); }
    if (!hole.ready && clock > .1) { hole.ready = -1; renderer.compileAsync(holeMesh, cam, scene).then(() => { hole.ready = 1; }, () => {}); } // prepared in the background
    hole.open = T.MathUtils.clamp(hole.open + (want ? dt / .55 : -dt / .5), 0, 1);
    if (hole.ready === 1) { hole.ready = 2; holeMesh.visible = true; } // one invisible warm-up frame, so the first pull doesn't stutter
    else holeMesh.visible = hole.open > 0;
    if (!holeMesh.visible && !starMat.uniforms.hr.value) return;
    hole.flash *= Math.exp(-dt * 5);
    const o = 1 - (1 - hole.open) ** 3, r = hole.r * o * (1 + .12 * hole.flash), u = holeMat.uniforms, x = hole.x / W * 2 - 1, y = 1 - hole.y / Hh * 2;
    u.t.value = calm ? 0 : clock; u.open.value = Math.min(1, hole.open * 2.5); u.flash.value = hole.flash;
    u.cx.value = x; u.cy.value = y; u.rx.value = r / W * 2; u.ry.value = r / Hh * 2;
    const st = starMat.uniforms; st.hx.value = x; st.hy.value = y; st.hr.value = r / Hh * 2; st.wide.value = W / Hh;
  };

  /* ---------- fit the pad into the free part of the screen ---------- */
  let W = 1, Hh = 1, box = null, aim = null;
  const view = { z: 1, x: 0, y: 0 }, vel = { z: 0, x: 0, y: 0 };
  const measure = () => { // size of the resting pad as the camera sees it
    tilt.rotation.set(0, 0, 0); tilt.position.set(0, 0, 0);
    cam.clearViewOffset(); cam.zoom = 1; cam.aspect = 1; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    const b = { l: 9, r: -9, t: -9, b: 9 }, v = new V3();
    for (const x of [-CW / 2, CW / 2]) for (const z of [-CD / 2, CD / 2]) for (const y of [-.6, .3]) {
      v.set(x, y, z); pad.localToWorld(v).project(cam);
      b.l = Math.min(b.l, v.x); b.r = Math.max(b.r, v.x); b.t = Math.max(b.t, v.y); b.b = Math.min(b.b, v.y);
    }
    return b;
  };
  const retarget = snap => {
    const at = el => { const r = el.getBoundingClientRect(), h = hero.getBoundingClientRect(); return { top: r.top - h.top, bottom: r.bottom - h.top }; };
    let r;
    if (tall.matches) {
      const isOpen = active >= 0;
      const top = isOpen ? at($('h1')).bottom + 12 : at($('#sub')).bottom + 18;
      const bottom = isOpen ? Hh - (Hh - at(card).top) - 26 : at($('#hint')).top - 18, sky = !isOpen && hole.want ? Hh * .09 : 0; // room for the black hole
      r = { x: 20, y: top + sky, w: W - 40, h: Math.max(120, bottom - top - sky) };
    } else r = { x: W * .53, y: Hh * .1, w: W * .415, h: Hh * .77 };
    const k = Hh / 2, z = Math.min(r.w / ((box.r - box.l) * k), r.h / ((box.t - box.b) * k));
    aim = { z, x: r.x + r.w / 2 - W / 2 - (box.l + box.r) / 2 * z * k, y: r.y + r.h / 2 - Hh / 2 + (box.t + box.b) / 2 * z * k };
    placeHole();
    if (snap || calm) { Object.assign(view, aim); vel.z = vel.x = vel.y = 0; }
    wake();
  };
  const layout = () => {
    W = hero.clientWidth; Hh = hero.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, Hh, false);
    starMat.uniforms.px.value = dpr;
    if (tall.matches) { rest.rotation.set(1.13, 0, 0); pad.rotation.y = .1; } else { rest.rotation.set(1.0, 0, 0); pad.rotation.y = .27; }
    cable.visible = !tall.matches; if (cable.visible && !cable.children.length) addCable();
    box = measure();
    cam.aspect = W / Hh;
    retarget(true);
  };

  /* ---------- open and close the bubble ---------- */
  let active = -1, run = 0, anims = [];
  const v = new V3();
  const toScreen = (x, y, z) => { v.set(x, y, z); pad.localToWorld(v).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * Hh }; };
  const lift = i => keys[i].fly ? 0 : keys[i].cap.position.y;
  const keyPoint = i => toScreen(slots[i].x, H + lift(i), slots[i].z);
  const keySize = () => .7 * view.z * Hh / 2 / (Math.tan(cam.fov * Math.PI / 360) * 13);
  const place = () => ({ x: card.offsetLeft, y: card.offsetTop, w: card.offsetWidth, h: card.offsetHeight });
  const fromKey = i => { const k = keyPoint(i), r = place(), s = keySize(); return `translate(${k.x - r.x - r.w / 2}px, ${k.y - r.y - r.h / 2}px) scale(${s / r.w}, ${s / r.h})`; };
  const stop = () => { anims.forEach(a => a.cancel()); anims = []; };

  /* The bubble never waits for its picture. Until the picture is ready its spot shows a tiny pad
     with a wave running over the keys, then the keys pop off and the picture is underneath. */
  const pic = body.querySelector('.pic'), art = document.createElement('div'), mini = document.createElement('div');
  art.className = 'art'; mini.className = 'mini'; pic.append(art, mini);
  let picAnims = [];
  const loadPic = (p, me) => {
    picAnims.forEach(a => a.cancel()); picAnims = [];
    const cols = tall.matches ? 4 : 6, tiles = [];
    mini.style.setProperty('--cols', cols);
    for (let n = 0; n < cols * 4; n++) { const t = document.createElement('i'), d = n % cols + Math.floor(n / cols); t.style.setProperty('--d', d); tiles.push([t, d]); }
    mini.replaceChildren(...tiles.map(t => t[0]));
    mini.hidden = calm; art.style.opacity = calm ? 1 : 0; pic.classList.toggle('loading', !calm);
    let ready;
    if (p.img) {
      const im = new Image(); im.alt = ''; im.src = p.img; im.style.objectPosition = p.focus || 'center';
      art.replaceChildren(im);
      ready = im.decode().catch(() => { if (me === run && !im.naturalWidth) art.innerHTML = svg(p); }); // no picture: show the symbol
    } else { art.innerHTML = svg(p); ready = Promise.resolve(); }
    if (calm) return;
    Promise.all([ready, new Promise(r => setTimeout(r, 240))]).then(() => {
      if (me !== run) return;
      pic.classList.remove('loading'); art.style.opacity = 1;
      picAnims.push(art.animate([{ opacity: 0, transform: 'scale(1.1)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }));
      const off = tiles.map(([t, d]) => t.animate([{ transform: 'scale(1.12)', opacity: 1, offset: .3 }, { transform: 'translateY(45%) scale(.2)', opacity: 0 }], { duration: 280, delay: d * 26, easing: 'ease-in', fill: 'forwards' }));
      picAnims.push(...off);
      off[off.length - 1].onfinish = () => { if (me === run) mini.hidden = true; };
    });
  };

  open = i => {
    if (i === active) return;
    const p = P[i], me = ++run;
    active = i; stop();
    card.style.setProperty('--key', p.color);
    hero.style.setProperty('--line', lineColor(p));
    body.querySelector('h2').textContent = p.name;
    body.querySelector('p').textContent = p.text;
    body.querySelector('.go').href = p.url;
    body.querySelector('.go span').textContent = p.go;
    const also = $('#also'); also.hidden = !p.also; also.parentNode.classList.toggle('two', !!p.also);
    if (p.also) { also.href = p.also.url; also.textContent = p.also.go; }
    card.hidden = false; hero.classList.add('open');
    glow.color.set(p.color); glow.position.x = slots[i].x; glow.position.z = slots[i].z;
    lead.classList.remove('on');
    if (!calm) {
      // the button's color snaps out into the bubble and the words come with it, all in the first blink
      anims.push(shell.animate([{ transform: fromKey(i) }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.15,.9,.25,1)' }));
      for (const el of [body, card.querySelector('.x')]) anims.push(el.animate(
        [{ opacity: 0, transform: 'translateY(10px) scale(.97)' }, { opacity: 1, transform: 'none' }],
        { duration: 130, delay: 25, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    }
    loadPic(p, me);
    retarget();
    lead.getBoundingClientRect(); // lets the line start over from the new button
    lead.classList.add('on');
  };
  close = () => {
    if (active < 0) return;
    const i = active, me = ++run;
    active = -1; hero.classList.remove('open'); lead.classList.remove('on');
    const done = () => { if (me === run) { stop(); card.hidden = true; } };
    if (calm) done(); else {
      stop();
      anims.push(body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }));
      anims.push(card.querySelector('.x').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }));
      const a = shell.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .7 }, { transform: fromKey(i), opacity: 0 }], { duration: 270, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
      a.onfinish = done; anims.push(a);
    }
    retarget();
  };
  card.querySelector('.x').onclick = () => close();
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* ---------- mouse and touch ---------- */
  const ray = new T.Raycaster(), ptr = new T.Vector2();
  const pick = (x, y) => { ptr.set(x / W * 2 - 1, 1 - y / Hh * 2); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(hits)[0], i = h ? h.object.userData.i : -1; return i >= 0 && keys[i].fly ? -1 : i; };
  const mouse = { on: false, x: 0, y: 0, closing: -1e4, overCard: false, overPad: false, moved: 0 };
  const want = { x: 0, y: 0 }, lean = { x: 0, y: 0, vx: 0, vy: 0 };
  let held = -1, drag = null, lastType = 'mouse', cand = -1, candAt = 0, awayAt = 0;
  const local = e => { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  /* ---------- pulling a button off ----------
     Hold a button (or drag it with the mouse) and it comes off in your hand. Let go anywhere and the black hole swallows it,
     then it drops from above onto its switch. With animations turned off it just falls and comes back. */
  const HOLD = 320, AWAY = 2, REACH = 2.6;
  const ease = k => k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2;
  const turn = new T.Group(), axis = new V3(), home = turn.quaternion.clone();
  let grab = null, press = null, skipClick = false, quiet = 0;
  // the point under the mouse or finger, on an upright sheet of glass a little in front of the pad
  const reach = (x, y, out) => { out.set(x / W * 2 - 1, 1 - y / Hh * 2, .5).unproject(cam).sub(cam.position); return out.multiplyScalar((REACH - cam.position.z) / out.z).add(cam.position); };
  const toScreenWorld = (p, out) => { out.copy(p).project(cam); return out.set((out.x + 1) / 2 * W, (1 - out.y) / 2 * Hh, 0); };
  const pull = (i, id, x, y, touch) => {
    const k = keys[i]; k.cap.scale.setScalar(1); k.cap.castShadow = true;
    k.fly = { mode: 'held', t: 0, to: new V3(), was: null, v: new V3(), spin: new V3() };
    scene.attach(k.cap); k.under.visible = k.cap.visible = true;
    grab = { i, id, x, y, up: touch ? .36 : 0 };
    held = -1; press = null; drag = null; skipClick = !touch; cand = -1;
    if (touch) want.x = want.y = 0;
    try { canvas.setPointerCapture(id); } catch (e) {}
    canvas.classList.add('grab'); close(); wake();
  };
  const letGo = tossed => {
    const f = keys[grab.i].fly, v = f.v;
    if (!tossed) v.set(0, 0, 0);
    if (v.length() > 26) v.setLength(26);
    f.spin.set(-v.y * .55 + 1.5 * Math.random(), v.x * .45, -v.x * .5 + Math.random() - .5);
    v.z = Math.min(2.2, v.length() * .12); f.mode = 'free'; f.t = 0;
    // dropped or thrown, from anywhere: the black hole gets it
    const px = view.z / (2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z - REACH)), sp = Math.hypot(v.x, v.y);
    toScreenWorld(keys[grab.i].cap.position, axis);
    const sx = (axis.x - hole.x) / Hh, sy = (axis.y - hole.y) / Hh;
    if (!calm) {
      const cap = Math.min(1, 1.05 / (sp * px + .001));
      Object.assign(f, { mode: 'sink', x: sx, y: sy, vx: v.x * px * cap, vy: -v.y * px * cap }); f.way = Math.sign(sx * f.vy - sy * f.vx) || 1;
      keys[grab.i].cap.castShadow = false;
    }
    grab = null; quiet = performance.now() + 600; canvas.classList.remove('grab'); wake();
  };
  // a flying button can be caught again
  const caught = (x, y) => { ptr.set(x / W * 2 - 1, 1 - y / Hh * 2); ray.setFromCamera(ptr, cam); const out = keys.filter(k => k.fly && (k.fly.mode === 'free' || k.fly.mode === 'sink' && k.fly.t < .4)).map(k => k.cap), h = out.length && ray.intersectObjects(out, false)[0]; return h ? keys.findIndex(k => k.cap === h.object) : -1; };
  const UP = new V3(0, 1, 0);
  const comeBack = k => { const f = k.fly, c = k.cap; f.mode = 'back'; f.t = 0; k.g.attach(c); c.visible = true; f.from = c.position.clone(); f.turn = c.quaternion.clone(); };
  const fly = (k, dt) => {
    const f = k.fly, c = k.cap; f.t += dt;
    if (f.mode === 'held') {
      reach(grab.x, grab.y, f.to); f.to.y += grab.up / view.z;
      if (f.was) f.v.lerp(axis.copy(f.to).sub(f.was).divideScalar(dt), 1 - Math.exp(-dt * 28)); else f.was = new V3();
      f.was.copy(f.to);
      c.position.lerp(f.to, 1 - Math.exp(-dt * 20));
      turn.rotation.set(T.MathUtils.clamp(.75 - f.v.y * .07, -.5, 1.6), pad.rotation.y + T.MathUtils.clamp(f.v.x * .05, -.7, .7), T.MathUtils.clamp(-f.v.x * .06, -.8, .8));
      c.quaternion.slerp(turn.quaternion, 1 - Math.exp(-dt * 11));
    } else if (f.mode === 'free') {
      const hh = 3 / view.z + 1.6, hw = hh * W / Hh + 1.6;
      if (c.visible) {
        f.v.y -= 17 / Math.max(view.z, .6) * dt; c.position.addScaledVector(f.v, dt); c.position.z = Math.min(c.position.z, 5);
        const s = f.spin.length(); if (s > .01 && !calm) c.rotateOnWorldAxis(axis.copy(f.spin).divideScalar(s), s * dt);
        // out of sight: wait just past the edge of the screen
        if (c.position.y < -hh || Math.abs(c.position.x) > hw || c.position.y > hh * 2.5) { c.position.x = T.MathUtils.clamp(c.position.x, -hw, hw); c.position.y = T.MathUtils.clamp(c.position.y, -hh, hh); c.visible = false; }
      }
      if (f.t > AWAY) comeBack(k);
    } else if (f.mode === 'sink') {
      // shrinks into the distance while the black hole bends its path into a spiral, stretches it, and swallows it.
      // Positions here are measured from the black hole, in screen heights.
      const R = hole.r / Hh, L = Math.hypot(f.x, f.y) || .001, ux = -f.x / L, uy = -f.y / L, grip = T.MathUtils.smoothstep(f.t, 0, .6), swirl = 1.7 * (1 - T.MathUtils.smoothstep(f.t, .8, 1.5)) * f.way;
      f.vx += (ux * 3 + uy * swirl) * grip * dt; f.vy += (uy * 3 - ux * swirl) * grip * dt;
      const drag = Math.exp(-dt * 2.4), hug = Math.exp(-dt * 4.4 * T.MathUtils.smoothstep(f.t, .3, 1.3));
      f.vx *= drag; f.vy *= drag; f.x = (f.x + f.vx * dt) * hug; f.y = (f.y + f.vy * dt) * hug;
      const wall = (at, lo, hi) => at + (T.MathUtils.clamp(at, lo, hi) - at) * Math.min(1, dt * 14); // stays in sight
      f.x = wall(f.x, .06 - hole.x / Hh, (W - hole.x) / Hh - .06); f.y = wall(f.y, .07 - hole.y / Hh, 1 - hole.y / Hh - .06);
      const now = Math.hypot(f.x, f.y), far = 1 / (1 + 2.7 * T.MathUtils.smoothstep(f.t, 0, 1.2)), soon = T.MathUtils.smoothstep(f.t, 0, .65), size = far * T.MathUtils.lerp(1, T.MathUtils.clamp((now / R - .4) / 1.1, 0, 1), soon), long = soon * (1 - T.MathUtils.smoothstep(now, R * 1.2, R * 4.5));
      reach(hole.x + f.x * Hh, hole.y + f.y * Hh, c.position);
      const s = f.spin.length(); if (s > .01) c.rotateOnWorldAxis(axis.copy(f.spin).divideScalar(s), Math.min(s, 9) * dt);
      if (long > 0) c.quaternion.slerp(turn.quaternion.setFromUnitVectors(UP, axis.set(-f.x / (now + .001), f.y / (now + .001), .25).normalize()), long * .3);
      c.scale.set(size * (1 - .45 * long), size * (1 + 1.5 * long), size * (1 - .45 * long));
      if (now < R * .6 && f.t > .6 || f.t > 3) { c.visible = false; f.mode = 'gone'; f.t = 0; hole.flash = 1; }
    } else if (f.mode === 'gone') {
      if (f.t > .4) { // and out it comes, high above the keyboard
        const q = toScreen(k.g.position.x, H, k.g.position.z); reach(q.x, -Hh * .3, c.position);
        c.scale.setScalar(1); c.castShadow = true; turn.rotation.set(rest.rotation.x + .5, .5, .35); c.quaternion.copy(turn.quaternion); comeBack(k); f.drop = true;
      }
    } else {
      const a = calm ? 1 : Math.min(1, f.t / .5), b = f.drop ? a * a : ease(a);
      c.position.lerpVectors(f.from, axis.set(0, .95, 0), b); c.quaternion.copy(f.turn).slerp(home, Math.min(1, b * 1.15));
      if (a === 1) { c.quaternion.copy(home); c.position.set(0, 0, 0); c.scale.setScalar(1); k.under.visible = false; k.fly = null; k.y = calm ? 0 : .95; k.v = calm ? 0 : -11; if (!calm) lean.vy += .9; }
    }
  };
  canvas.addEventListener('touchmove', e => { if (grab && e.cancelable) e.preventDefault(); }, { passive: false }); // no page scrolling while a button is in hand
  canvas.addEventListener('contextmenu', e => { if (grab || lastType === 'touch') e.preventDefault(); });

  hero.addEventListener('pointermove', e => {
    const q = local(e);
    if (grab && e.pointerId === grab.id) { grab.x = q.x; grab.y = q.y; }
    else if (press && e.pointerType !== 'touch' && e.pointerId === press.id && Math.hypot(q.x - press.x, q.y - press.y) > 14) pull(press.i, press.id, q.x, q.y, false);
    if (e.pointerType === 'touch') {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = q.x - drag.x, dy = q.y - drag.y;
      if (!drag.far && Math.hypot(dx, dy) > 9) { drag.far = true; held = -1; press = null; }
      if (drag.far) { want.x = T.MathUtils.clamp(dx / W * 2.2, -1.5, 1.5); want.y = T.MathUtils.clamp(dy / W * 2, -1.3, 1.3); }
      return wake();
    }
    if (active >= 0) { // is this move mostly toward the bubble?
      const r = place(), gap = m => Math.hypot(Math.max(r.x - m.x, 0, m.x - r.x - r.w), Math.max(r.y - m.y, 0, m.y - r.y - r.h));
      const step = Math.hypot(q.x - mouse.x, q.y - mouse.y);
      if (step > .5) mouse.closing = gap(mouse) - gap(q) > step * .6 ? performance.now() : Math.min(mouse.closing, performance.now() - 140);
    }
    mouse.x = q.x; mouse.y = q.y; mouse.on = true; mouse.moved = performance.now();
    mouse.overCard = card.contains(e.target); mouse.overPad = e.target === canvas;
    const cx = W / 2 + view.x, cy = Hh / 2 + view.y;
    want.x = T.MathUtils.clamp((q.x - cx) / (W * .5), -1, 1); want.y = T.MathUtils.clamp((q.y - cy) / (Hh * .5), -1, 1);
    wake();
  });
  hero.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { mouse.on = mouse.overCard = mouse.overPad = false; want.x = want.y = 0; wake(); } });

  canvas.addEventListener('pointerdown', e => {
    lastType = e.pointerType; const q = local(e);
    if (e.button > 0) return;
    skipClick = false;
    if (grab) return;
    const again = caught(q.x, q.y);
    if (again >= 0) return pull(again, e.pointerId, q.x, q.y, e.pointerType === 'touch');
    held = pick(q.x, q.y);
    press = held >= 0 ? { i: held, id: e.pointerId, x: q.x, y: q.y, at: performance.now(), touch: e.pointerType === 'touch' } : null;
    if (e.pointerType === 'touch') drag = { id: e.pointerId, x: q.x, y: q.y, far: false };
    wake();
  });
  const release = e => {
    if (grab) { if (e.pointerId === grab.id) letGo(e.type === 'pointerup'); return; }
    press = null;
    if (drag && drag.id === e.pointerId) {
      if (e.type === 'pointerup' && !drag.far) { const i = held; if (i >= 0) { keys[i].v = -5; open(i); } else close(); }
      drag = null; want.x = want.y = 0;
    }
    held = -1; wake();
  };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);

  // with a mouse, clicking the 3D button itself also opens the project. Touch only opens the bubble.
  canvas.addEventListener('click', e => {
    if (lastType === 'touch') return;
    if (skipClick) { skipClick = false; return; }
    const q = local(e), i = pick(q.x, q.y);
    if (i < 0) return close();
    keys[i].v = -6; open(i);
    if (P[i].also) return; // two places to go: the bubble asks which
    if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(P[i].url, '_blank', 'noopener');
    else setTimeout(() => { location.href = P[i].url; }, calm ? 0 : 170);
  });
  canvas.addEventListener('auxclick', e => { const q = local(e), i = pick(q.x, q.y); if (e.button === 1 && i >= 0 && !P[i].also) window.open(P[i].url, '_blank', 'noopener'); });

  /* Moving the mouse from a button to its bubble crosses other buttons.
     While the mouse is heading for the bubble, those are ignored. */
  const hover = now => {
    if (lastType === 'touch' && !mouse.on || now < quiet || keys.some(k => k.fly && k.fly.mode === 'sink')) return;
    const i = mouse.on && mouse.overPad ? pick(mouse.x, mouse.y) : -1;
    canvas.classList.toggle('hit', i >= 0);
    if (i >= 0) {
      awayAt = 0;
      if (i === active) { cand = -1; return; }
      if (active < 0) return open(i);
      if (cand !== i) { cand = i; candAt = now; }
      if (now - mouse.closing > 160 && now - candAt > 20) { cand = -1; open(i); }
    } else {
      cand = -1;
      if (active < 0 || mouse.overCard || $('#keys').contains(document.activeElement) || !mouse.moved) { awayAt = 0; return; }
      if (!awayAt) awayAt = now; else if (now - awayAt > 1300) { awayAt = 0; close(); }
    }
  };

  /* ---------- every frame ---------- */
  const springTo = (o, k, vk, to, stiff, damp, dt) => { o[vk] += ((to - o[k]) * stiff - o[vk] * damp) * dt; o[k] += o[vk] * dt; };
  let visible = true, ticking = false, last = 0, t0 = 0, clock = 0;
  const frame_ = now => {
    ticking = false;
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000 || .016, .033); last = now; if (!t0) t0 = now;
    clock += dt;
    const half = dt / 2;
    for (let s = 0; s < 2; s++) {
      springTo(lean, 'x', 'vx', want.x, 60, 10, half); springTo(lean, 'y', 'vy', want.y, 60, 10, half);
      for (const a of ['z', 'x', 'y']) { vel[a] += ((aim[a] - view[a]) * 90 - vel[a] * 17) * half; view[a] += vel[a] * half; }
      keys.forEach((k, i) => {
        if (k.fly) return;
        const ready = calm || now - t0 > 250 + i * 85;
        const to = held === i ? -.13 : active === i ? .1 : 0;
        if (ready) springTo(k, 'y', 'v', to, 260, 20, half);
      });
    }
    const idle = calm ? 0 : 1, amount = calm ? .35 : 1;
    tilt.rotation.x = lean.y * .3 * amount + Math.sin(clock * .7) * .025 * idle;
    tilt.rotation.y = lean.x * .42 * amount + Math.sin(clock * .53 + 1) * .035 * idle;
    tilt.rotation.z = Math.sin(clock * .41) * .012 * idle;
    tilt.position.y = Math.sin(clock * .9) * .05 * idle;
    keys.forEach((k, i) => {
      if (!k.fly) { k.cap.position.y = Math.max(-.14, k.y); k.cap.visible = k.y < 3.39; }
      k.glow += ((active === i ? 1 : 0) - k.glow) * Math.min(1, dt * 12);
      k.mat.emissiveIntensity = k.glow * .16;
    });
    glow.intensity += ((active >= 0 ? 9 : 0) - glow.intensity) * Math.min(1, dt * 12);
    starMat.uniforms.t.value = clock * idle; starMat.uniforms.m.value.set(-lean.x, lean.y);

    cam.zoom = view.z;
    cam.setViewOffset(W, Hh, -view.x, -view.y, W, Hh);
    scene.updateMatrixWorld();
    if (press && now - press.at > HOLD) pull(press.i, press.id, press.x, press.y, press.touch);
    keys.forEach(k => k.fly && fly(k, dt));
    if (!drag && !grab) hover(now);
    if (tape) dropTape(dt);
    drawHole(dt);
    if (active >= 0) {
      // the line runs through the gap in front of the button, so it never covers a symbol, then drops to the bubble
      const s = slots[active], r = place(), side = tall.matches && s.x > .1 ? 1 : -1;
      const a = toScreen(s.x, .3 + lift(active), s.z + .46), b = toScreen(side * (CW / 2 + .1), .12, s.z + .5);
      const len = Math.hypot(b.x - a.x, b.y - a.y), out = tall.matches ? 22 : 60;
      const cx = b.x + (b.x - a.x) / len * out, cy = b.y + (b.y - a.y) / len * out;
      const low = cy > r.y - 30 && b.x > r.x + r.w; // level with the bubble: join its side instead of its top
      const ex = low ? r.x + r.w - 3 : T.MathUtils.clamp(cx, r.x + 30, r.x + r.w - 30), ey = low ? T.MathUtils.clamp(cy + 10, r.y + 60, r.y + r.h - 40) : r.y + 3;
      const bend = low ? `${ex + 30} ${ey}` : `${ex} ${ey - Math.min(70, Math.abs(ey - b.y) * .6)}`;
      leadPath.setAttribute('d', `M${a.x} ${a.y}L${b.x} ${b.y}C${low ? (b.x + cx) / 2 : cx} ${low ? (b.y + cy) / 2 : cy} ${bend} ${ex} ${ey}`);
      leadDot.setAttribute('cx', a.x); leadDot.setAttribute('cy', a.y);
    }
    renderer.render(scene, cam);
    if (!calm || busy()) wake();
  };
  const busy = () => mouse.on || tape || hole.open > 0 || press || keys.some(k => k.fly) || active >= 0 || Math.abs(lean.vx) + Math.abs(lean.vy) > .001 || clock < 2 || glow.intensity > .02;
  function wake() { if (!ticking) { ticking = true; requestAnimationFrame(frame_); } }

  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = performance.now(); wake(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  addEventListener('pageshow', e => { if (e.persisted) { held = -1; press = null; if (grab) letGo(false); close(); wake(); } });
  layout();
  new ResizeObserver(layout).observe(hero);
  document.fonts.ready.then(() => retarget(true));
}
}
