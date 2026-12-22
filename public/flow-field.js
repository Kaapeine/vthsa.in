// The drifting-particle background from vthsa.in, without p5.js.
//
//   <canvas class="ff-backdrop" id="bg"></canvas>
//   <script src="https://vthsa.in/flow-field.js"></script>
//   <script>const flow = flowField(document.getElementById('bg'));</script>
//
// The canvas needs a size from CSS. flow.stop() pauses it, flow.start() resumes.
// options.count is the number of particles (default 500, for a full window).
window.flowField = function (canvas, options = {}) {
  const COUNT = options.count ?? 500;
  const NOISE_SCALE = 0.003, EPS = 0.01, NOISE_WEIGHT = 0.5, VORTEX_COUNT = 5;
  const ctx = canvas.getContext('2d');
  const rand = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, frame = 0, raf = 0, last = 0;

  // Smoothed random values over (x, y, t), in four layers of finer detail.
  const table = Float32Array.from({ length: 4096 }, Math.random);
  const at = (x, y, z) => table[(x + (y << 4) + (z << 8)) & 4095];
  const ease = (t) => 0.5 * (1 - Math.cos(t * Math.PI));
  const mix = (a, b, t) => a + (b - a) * t;
  function noise(x, y, z) {
    x = Math.abs(x); y = Math.abs(y);
    let sum = 0, amp = 0.5;
    for (let o = 0; o < 4; o++) {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const u = ease(x - xi), v = ease(y - yi), w = ease(z - zi);
      const layer = (k) => mix(mix(at(xi, yi, k), at(xi + 1, yi, k), u), mix(at(xi, yi + 1, k), at(xi + 1, yi + 1, k), u), v);
      sum += amp * mix(layer(zi), layer(zi + 1), w);
      amp /= 2; x *= 2; y *= 2; z *= 2;
    }
    return sum;
  }

  function newVortex(phase) {
    const maxLife = rand(900, 1800);
    return {
      x: rand(0, W), y: rand(0, H), vx: rand(-0.3, 0.3), vy: rand(-0.3, 0.3), r: rand(50, 110),
      spin: (Math.random() < 0.5 ? -1 : 1) * rand(1.5, 3), maxLife, life: maxLife * (1 - phase),
    };
  }
  function newParticle() {
    const x = rand(0, W), y = rand(0, H), life = rand(400, 800);
    return { x, y, speed: rand(1, 2.5), hue: rand(220, 240), life, maxLife: life };
  }

  // Direction at (x, y): the curl of the noise plus a few drifting whirlpools.
  function angleAt(x, y) {
    const nx = x * NOISE_SCALE, ny = y * NOISE_SCALE, t = frame * 0.004;
    let vx = ((noise(nx, ny + EPS, t) - noise(nx, ny - EPS, t)) / (2 * EPS)) * NOISE_WEIGHT;
    let vy = (-(noise(nx + EPS, ny, t) - noise(nx - EPS, ny, t)) / (2 * EPS)) * NOISE_WEIGHT;
    for (const v of vortices) {
      const dx = x - v.x, dy = y - v.y, d2 = dx * dx + dy * dy + 1;
      const strength = v.spin * Math.sin((v.life / v.maxLife) * Math.PI);
      const k = (strength * (1 - Math.exp(-d2 / (v.r * v.r))) * v.r) / d2;
      vx -= dy * k;
      vy += dx * k;
    }
    return Math.atan2(vy, vx);
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, W, H);
  }

  function draw(now) {
    raf = requestAnimationFrame(draw);
    if (now - last < 15) return; // about 60 frames a second, also on faster screens
    last = now;
    frame++;
    ctx.fillStyle = 'rgba(15, 15, 15, 0.02)';
    ctx.fillRect(0, 0, W, H);
    vortices.forEach((v, i) => {
      v.x += v.vx; v.y += v.vy;
      if (v.x < 0 || v.x > W) v.vx *= -1;
      if (v.y < 0 || v.y > H) v.vy *= -1;
      if (--v.life <= 0) vortices[i] = newVortex(0);
    });
    ctx.lineWidth = 1.2;
    particles.forEach((p, i) => {
      const a = angleAt(p.x, p.y), x = p.x + Math.cos(a) * p.speed, y = p.y + Math.sin(a) * p.speed;
      if (--p.life <= 0 || x < 0 || x > W || y < 0 || y > H) { particles[i] = newParticle(); return; }
      ctx.strokeStyle = `hsla(${p.hue}, 100%, 57%, ${p.life / p.maxLife})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
      p.x = x; p.y = y;
    });
  }

  resize();
  const vortices = Array.from({ length: VORTEX_COUNT }, () => newVortex(Math.random()));
  const particles = Array.from({ length: COUNT }, newParticle);
  new ResizeObserver(resize).observe(canvas);

  const api = {
    start() { if (!raf) raf = requestAnimationFrame(draw); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
  api.start();
  return api;
};
