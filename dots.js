/* The two i-dots leave the name, become a line, then a lamp, and return at the end. */
if (document.documentElement.className === 'live') {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, cv = $('#dark'), cx = cv.getContext('2d');
const word = $('h1.word'), letters = $$('h1.word span'), home = $$('h1.word b'), back = $$('.home b'), last = $('.home .word');
const one = $('#one'), two = $('#two'), corner = $('.corner'), works = $$('.work>div');
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, st = (v, a, b) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (a, b, t) => a + (b - a) * t;
let W, H, full, dpr, docH = 0, maxS = 0, netW = 0, netH = 0, pts = [], links = [], P1, P2, lampX, small;

let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function layout() {
  const d = Math.min(dpr = devicePixelRatio || 1, 2);
  W = root.clientWidth; H = $('.hold').offsetHeight || innerHeight; small = W <= 760;
  full = Math.max(H, innerHeight);
  /* Feste Pixelmaße: So wird die Zeichenfläche nie gestreckt, egal wie sich das Fenster ändert */
  cv.width = Math.round(W * d); cv.height = Math.round(full * d); cv.style.width = W + 'px'; cv.style.height = full + 'px';
  cx.setTransform(cv.width / W, 0, 0, cv.height / full, 0, 0);
  P1 = small ? [40, H * .2] : [W * .2, H * .27];
  P2 = small ? [W - 40, H * .7] : [W * .7, H * .66];
  lampX = small ? 32 : W * .2;
  const put = (el, x, y, right) => { el.style.top = y + 'px'; el.style.left = right ? 'auto' : x + 'px'; el.style.right = right ? W - x + 'px' : 'auto'; el.style.textAlign = right ? 'right' : 'left'; };
  if (small) { put(one, P1[0] + 26, P1[1] - 44); put(two, P2[0] - 26, P2[1] + 2, true); }
  else { put(one, P1[0] - 6, P1[1] - 30 - one.offsetHeight); put(two, P2[0] + 6, P2[1] + 30, true); }
  /* Ein Netz, das man nur sieht, wo Licht hinfällt. Bei kleinen Höhenänderungen bleibt es, wie es ist */
  if (netW === W && Math.abs(netH - H) < 120) return;
  netW = W; netH = H;
  seed = 11; pts = []; links = [];
  const n = Math.round(W * H / 9500), span = H * 1.3;
  for (let i = 0; i < n; i++) pts.push([rnd() * W, rnd() * span, .6 + rnd() * 1.1, rnd() * 6.3]);
  for (let i = 0; i < n; i++) {
    const near = [];
    for (let j = 0; j < n; j++) if (j !== i) {
      let ddy = pts[j][1] - pts[i][1]; if (Math.abs(ddy) > span / 2) continue;
      const q = Math.hypot(pts[j][0] - pts[i][0], ddy); if (q < 170) near.push([q, j]);
    }
    near.sort((a, b) => a[0] - b[0]).slice(0, 2).forEach(([, j]) => { if (i < j || !links.some(l => l[0] === j && l[1] === i)) links.push([i, j]); });
  }
}

const ctr = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
const A = [0, 0, 0], B = [0, 0, 0];
let mx = -9999, my = -9999, mouse = 0, over = 0, th = 0, om = 0, ps = scrollY, t0 = 0, pt = 0, sat = 0, first = true;

function frame(now) {
  requestAnimationFrame(frame);
  if (root.clientWidth !== W || Math.max($('.hold').offsetHeight, innerHeight) !== full || devicePixelRatio !== dpr) layout();
  /* Wird die Seite länger oder kürzer, bleibt man an derselben Stelle der Geschichte, auch ganz unten */
  const dh = root.scrollHeight, mx1 = dh - innerHeight;
  if (docH && Math.abs(dh - docH) > 1 && maxS > 0 && ps > 0) { scrollTo(0, ps / maxS * mx1); ps = scrollY; }
  docH = dh; maxS = mx1;
  const dt = Math.min(.05, (now - pt) / 1000 || .016); pt = now;
  const time = (now - t0) / 1000, s = scrollY, t = s / H / .72;
  /* t zählt die Bühne: 0 Name, 1 dunkel, 2 zwei Punkte, 3 Gerade, 5 Lampe */
  const dusk = .3 * st(time, 1.2, 7), dark = Math.max(dusk, st(t, .06, .62));
  const e = st(s, maxS - H * .72, maxS - H * .12);                 /* Heimkehr */
  const g = Math.round(210 * (1 - dark)), ink = Math.round(255 * st(dark, .47, .53));
  root.style.backgroundColor = `rgb(${g},${g},${Math.round(g * .99)})`;
  word.style.color = corner.style.color = `rgb(${ink},${ink},${ink})`;
  letters.forEach((l, i) => l.style.opacity = 1 - st(t, .72 + [.1, .3, 0, .22, .4, .14][i], .98 + [.1, .3, 0, .22, .4, .14][i]));
  corner.style.opacity = 1 - st(t, .45, .8); corner.style.visibility = t > .85 ? 'hidden' : 'visible';
  const out = 1 - st(t, 3.75, 4.1);
  one.style.opacity = st(t, 1.75, 2.1) * out; two.style.opacity = st(t, 2.1, 2.45) * out;
  last.style.opacity = mix(.07, 1, st(e, .55, 1));

  /* Wohin die Punkte gehören */
  const h0 = ctr(home[0]), h1 = ctr(home[1]), b0 = ctr(back[0]), b1 = ctr(back[1]);
  const m1 = st(t, 1.2, 1.95), m2 = st(t, 1.4, 2.25), l = st(t, 3.95, 4.9), rl = small ? 6 : 8;
  const vs = (s - ps) / dt; ps = s;
  om += (-14 * Math.sin(th) - 1.1 * om - vs * .00045 * (lampX ? 1 : 0)) * dt; th = Math.max(-.5, Math.min(.5, th + om * dt));
  const ay = H * .1, L = H * .4, sw = (small ? .12 : 1) * (th + .012 * Math.sin(time * .9));
  const lx = lampX + Math.sin(sw) * L, ly = ay + Math.cos(sw) * L;
  const T = (h, m, p, q, b, r) => [
    mix(mix(mix(h[0], p[0], m), q[0], l), b[0], e), mix(mix(mix(h[1], p[1], m), q[1], l), b[1], e), mix(mix(mix(h[2], rl, m), r, l), b[2], e)];
  const ta = T(h0, m1, P1, [lampX, ay], b0, small ? 2.5 : 3), tb = T(h1, m2, P2, [lx, ly], b1, rl);
  const f = first ? 1 : 1 - Math.exp(-dt * 11); first = false;
  for (let i = 0; i < 3; i++) { A[i] += (ta[i] - A[i]) * f; B[i] += (tb[i] - B[i]) * f; }

  /* Ein Tropfen: der zweite Punkt fällt aus dem Namen und bildet sich neu */
  let drop = 0, da = 1; const idle = 1 - cl(t / .06);
  if (idle > 0 && time > 3) { const q = (time - 3) % 6.5; if (q < 1.15) drop = 760 * q * q * idle * H / 800; else if (q < 2.4) da = mix(1, st(q, 1.35, 2.4), idle); }

  const lamp = l * (1 - st(e, 0, .5));
  over += ((dark > .6 ? mouse : 0) - over) * (1 - Math.exp(-dt * 5));
  cx.clearRect(0, 0, W, full);
  const night = st(dark, .7, 1);

  /* Lichtschein der Lampe */
  if (lamp > .01) {
    const r = Math.max(W, H) * .5, gr = cx.createRadialGradient(B[0], B[1], 0, B[0], B[1], r);
    gr.addColorStop(0, `rgba(255,255,255,${.2 * lamp})`); gr.addColorStop(.12, `rgba(255,255,255,${.085 * lamp})`); gr.addColorStop(.45, `rgba(255,255,255,${.025 * lamp})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, W, full);
  }
  /* Netz */
  if (night > .01) {
    const span = netH * 1.3, X = [], Y = [], G = [], base = .05, bright = small ? .05 : .2, lr = small ? 200 : 300;
    for (const p of pts) {
      const x = p[0] + Math.sin(time * .17 + p[3]) * 7, y = ((p[1] - s * .22 + Math.cos(time * .15 + p[3]) * 7) % span + span) % span - H * .15;
      const q = Math.hypot(x - B[0], y - B[1]), c = Math.hypot(x - mx, y - my);
      X.push(x); Y.push(y); G.push(Math.min(1, base + bright * e * (small ? 1 : cl((x / W - .42) * 5)) + .75 * lamp * cl(1 - q / lr) ** 1.5 + over * cl(1 - c / 230) ** 1.3));
    }
    cx.lineWidth = 1; cx.strokeStyle = cx.fillStyle = '#fff';
    for (const [i, j] of links) {
      const a = Math.min(G[i], G[j]) * night * .5;
      if (a < .012 || Math.abs(Y[i] - Y[j]) > 260) continue;
      cx.globalAlpha = a; cx.beginPath(); cx.moveTo(X[i], Y[i]); cx.lineTo(X[j], Y[j]); cx.stroke();
    }
    pts.forEach((p, i) => { cx.globalAlpha = Math.min(1, G[i] * 1.5) * night; cx.beginPath(); cx.arc(X[i], Y[i], p[2], 0, 6.29); cx.fill(); });
    cx.globalAlpha = 1;
  }
  /* Gerade und Lampenschnur */
  const grow = st(t, 2.45, 2.95), la = grow * (1 - st(e, 0, .35));
  if (la > .005) {
    const dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1, far = W + H, ux = dx / n, uy = dy / n;
    const e1 = far * st(t, 2.8, 3.3), e2 = e1 * (1 - st(t, 4.05, 4.5));
    cx.globalAlpha = la * .6; cx.strokeStyle = '#fff'; cx.lineWidth = 1.2; cx.beginPath();
    cx.moveTo(A[0] - ux * e1, A[1] - uy * e1); cx.lineTo(A[0] + ux * (n * grow + e2), A[1] + uy * (n * grow + e2)); cx.stroke(); cx.globalAlpha = 1;
  }
  /* Die zwei Punkte */
  cx.fillStyle = `rgb(${ink},${ink},${ink})`;
  cx.beginPath(); cx.arc(A[0], A[1], A[2], 0, 6.29); cx.fill();
  cx.globalAlpha = da; cx.beginPath(); cx.arc(B[0], B[1] + drop, B[2], 0, 6.29); cx.fill(); cx.globalAlpha = 1;

  /* Projekte liegen im Dunkeln, bis die Lampe sie erreicht */
  for (const w of works) {
    const r = w.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) continue;
    const m = `radial-gradient(ellipse ${small ? W * 1.5 : W * .95}px ${H * (small ? .56 : .5)}px at ${B[0] - r.left}px ${H * .5 - r.top}px,rgba(0,0,0,${mix(.06, 1, l)}) ${small ? 58 : 50}%,rgba(0,0,0,.05) 100%)`;
    w.style.webkitMaskImage = w.style.maskImage = m;
  }
}

addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; mouse = 1; } });
root.addEventListener('pointerleave', () => mouse = 0);
const start = () => {
  layout(); t0 = pt = performance.now();
  requestAnimationFrame(frame);
};
Promise.race([Promise.all([document.fonts.load('700 40px "N Display"', 'Nesırı'), document.fonts.load('20px "N Text"')]), new Promise(r => setTimeout(r, 2500))]).then(start, start);
}
