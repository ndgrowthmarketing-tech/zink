// 3D forgó, tetovált alkar (Three.js) – húzható, görgetésre is forog
(function () {
  const canvas = document.getElementById('arm3d');
  if (!canvas) return;
  const wrap = canvas.parentElement;

  function fallback() {
    wrap.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#c9a36b;animation:spin 18s linear infinite">' +
      (window.ZINK_DESIGNS ? window.ZINK_DESIGNS.mandala : '') + '</div>';
    const s = wrap.querySelector('svg'); if (s) { s.style.width = '60%'; }
    window.ZinkArm = { setScroll() {} };
  }
  if (!window.THREE) return fallback();

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { return fallback(); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  // ---- Alkar forma (lathe profil) ----
  const pts = [];
  const N = 60;
  for (let i = 0; i <= N; i++) {
    const t = i / N;                  // 0 = csukló, 1 = könyök
    const y = -2.6 + t * 5.2;
    let r = 0.5 + 0.34 * Math.pow(t, 1.25) + 0.06 * Math.sin(t * Math.PI); // izom-ív
    if (t < 0.04) r *= Math.sqrt(t / 0.04) * 0.6 + 0.4;  // lekerekített végek
    if (t > 0.96) r *= Math.sqrt((1 - t) / 0.04) * 0.6 + 0.4;
    pts.push(new THREE.Vector2(Math.max(r, 0.001), y));
  }
  const geo = new THREE.LatheGeometry(pts, 128);

  // ---- Bőr textúra + tetoválások vászonra rajzolva ----
  const W = 2048, H = 1024;
  const tex = document.createElement('canvas'); tex.width = W; tex.height = H;
  const ctx = tex.getContext('2d');
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#c99d7a'); grd.addColorStop(.5, '#d6ab88'); grd.addColorStop(1, '#bf9170');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  // bőr pórusok / zaj
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = `rgba(${Math.random() < .5 ? '90,55,35' : '255,230,210'},${Math.random() * .05})`;
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }
  const texture = new THREE.CanvasTexture(tex);
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const D = window.ZINK_DESIGNS || {};
  // [design, x (0..1 a kerület mentén), y (0 = könyök, 1 = csukló), magasság px]
  const placements = [
    ['rose', .17, .63, 290],
    ['dagger', .5, .63, 300],
    ['moth', .83, .62, 280],
    ['eye', .0, .24, 200],
    ['mandala', .33, .24, 190],
    ['snake', .66, .24, 210]
  ];
  placements.forEach(([id, x, y, size]) => {
    if (!D[id]) return;
    const svg = D[id].replace(/currentColor/g, '#17110d').replace('stroke-width="2.4"', 'stroke-width="3.6"');
    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.globalAlpha = .9;
      ctx.globalCompositeOperation = 'multiply';
      // A vászon teteje = könyök. A kerület (~4.4 egység) 2048px, a hossz (5.2) 1024px,
      // ezért vízszintesen ~2.36x nyújtunk, hogy a minta a bőrön arányos maradjon.
      const sx = 2.36;
      ctx.translate(x * W, y * H);
      ctx.drawImage(img, -size * sx / 2, -size / 2, size * sx, size);
      // varrat-átfedés: ha a szélen lóg ki, a másik oldalon is rajzoljuk
      if (x * W - size * sx / 2 < 0) ctx.drawImage(img, W - size * sx / 2, -size / 2, size * sx, size);
      if (x * W + size * sx / 2 > W) ctx.drawImage(img, -W - size * sx / 2, -size / 2, size * sx, size);
      ctx.restore();
      texture.needsUpdate = true;
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });

  const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: .62, metalness: .02 });
  const arm = new THREE.Mesh(geo, mat);
  arm.scale.set(1, 1, .84); // ovális keresztmetszet – természetesebb alkar
  const group = new THREE.Group();
  group.add(arm);
  group.rotation.z = -0.38;
  group.rotation.x = 0.12;
  scene.add(group);

  // ---- Fények ----
  scene.add(new THREE.AmbientLight(0xffffff, .35));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.25); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9a36b, 1.6); rim.position.set(-6, 2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xb3262c, .6, 20); fill.position.set(-3, -4, 4); scene.add(fill);

  // ---- Interakció ----
  let rotY = 0, vel = 0.006, dragging = false, lastX = 0, scrollRot = 0, mx = 0, my = 0;
  const onDown = e => { dragging = true; lastX = (e.touches ? e.touches[0] : e).clientX; };
  const onMove = e => {
    const p = e.touches ? e.touches[0] : e;
    if (dragging) { const dx = p.clientX - lastX; vel = dx * 0.004; rotY += dx * 0.01; lastX = p.clientX; }
  };
  const onUp = () => { dragging = false; };
  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('touchstart', onDown, { passive: true });
  window.addEventListener('mousemove', e => {
    onMove(e);
    mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5);
  });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(wrap);

  let intro = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    if (!dragging) { vel += (0.006 - vel) * 0.03; rotY += vel; }
    intro += (1 - intro) * 0.035;
    arm.rotation.y = rotY + scrollRot;
    group.rotation.x += ((0.12 + my * 0.25) - group.rotation.x) * 0.05;
    group.rotation.z += ((-0.38 + mx * 0.2) - group.rotation.z) * 0.05;
    group.scale.setScalar(0.6 + intro * 0.4);
    group.position.y = (1 - intro) * -2;
    renderer.render(scene, camera);
  })();

  window.ZinkArm = { setScroll(p) { scrollRot = p * Math.PI * 2.2; group.position.x = p * 1.5; } };
})();
