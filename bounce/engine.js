// Bouncing text engine, shared by the overlay (show.html) and the editor preview.
// Everything is configured by a flat settings object that maps 1:1 to URL params.

export const FONTS = [
  // [name, google family spec or null for local]
  ['Bungee', 'Bungee'],
  ['Bangers', 'Bangers'],
  ['Press Start 2P', 'Press+Start+2P'],
  ['Monoton', 'Monoton'],
  ['Pacifico', 'Pacifico'],
  ['Permanent Marker', 'Permanent+Marker'],
  ['Righteous', 'Righteous'],
  ['Lobster', 'Lobster'],
  ['Orbitron', 'Orbitron:wght@400;700;900'],
  ['Rubik Mono One', 'Rubik+Mono+One'],
  ['Russo One', 'Russo+One'],
  ['Audiowide', 'Audiowide'],
  ['Black Ops One', 'Black+Ops+One'],
  ['Creepster', 'Creepster'],
  ['Fredoka', 'Fredoka:wght@400;700'],
  ['Luckiest Guy', 'Luckiest+Guy'],
  ['Silkscreen', 'Silkscreen:wght@400;700'],
  ['VT323', 'VT323'],
  ['Share Tech Mono', 'Share+Tech+Mono'],
  ['Anton', 'Anton'],
  ['Oswald', 'Oswald:wght@400;700'],
  ['Comic Neue', 'Comic+Neue:wght@400;700'],
  ['Caveat', 'Caveat:wght@400;700'],
  ['Cinzel', 'Cinzel:wght@400;900'],
  ['Impact', null],
  ['Georgia', null],
  ['Courier New', null],
  ['system-ui', null],
];

export const EFFECTS = {
  none: 'None',
  rainbow: 'Rainbow fill',
  chrome: 'Chrome',
  neon: 'Neon flicker',
  pulse: 'Glow pulse',
  wave: 'Letter wave',
  jelly: 'Jelly',
  shake: 'Shake',
  glitch: 'Glitch',
  hue: 'Hue drift',
  outline: 'Outline only',
  retro: '3D retro',
};

export const CORNER_FX = {
  confetti: 'Confetti',
  fireworks: 'Fireworks',
  flash: 'Screen flash',
  shock: 'Shockwave',
  text: 'Pop-up message',
  spin: 'Spin and grow',
  party: 'Rainbow party (5 s)',
  shake: 'Screen shake',
  freeze: 'Freeze frame',
};

export const PALETTES = {
  dvd: ['#ff2a2a', '#ff9a00', '#ffe600', '#2aff5a', '#00e5ff', '#3d5cff', '#c13dff', '#ff3dc8'],
  pastel: ['#ffb3ba', '#ffdfba', '#ffffba', '#baffc9', '#bae1ff', '#e3c6ff'],
  neon: ['#39ff14', '#ff073a', '#00f0ff', '#fe53bb', '#f5d300', '#bc13fe'],
  fire: ['#ff3d00', '#ff6d00', '#ff9100', '#ffc400', '#ffea00'],
  ice: ['#e0f7ff', '#9be7ff', '#4fc3f7', '#00b0ff', '#80d8ff'],
  mono: ['#ffffff', '#bdbdbd', '#757575'],
};

// Defaults. Keys are the URL parameter names.
export const DEFAULTS = {
  t: 'DVD',          // text (\n for a new line)
  f: 'Bungee',       // font
  s: 96,             // size px
  w: 700,            // weight
  i: 0,              // italic
  c: '#ffffff',      // colour
  ls: 0,             // letter spacing px
  sw: 0,             // outline width px
  sc: '#000000',     // outline colour
  gl: 0,             // glow px
  ds: 0,             // drop shadow
  bg: '',            // box background colour ('' = none)
  bo: 100,           // box opacity %
  pd: 16,            // box padding px
  rd: 8,             // box radius px
  bb: 0,             // box border in text colour (px)
  fx: 'none',        // text effect
  sp: 220,           // speed px/s
  bc: 'cycle',       // on bounce colour: off | cycle | random
  pal: 'dvd',        // palette name or custom list "ff0000-00ff00"
  ct: 'text',        // colour target: text | box | both
  bf: '',            // fonts to cycle on bounce, "Bungee~Pacifico"
  be: '',            // effects to cycle on bounce, "rainbow~wave"
  sq: 1,             // squash on bounce
  bp: 0,             // sparks on bounce
  ce: 'confetti~shock~text', // corner effects
  cm: 'CORNER!',     // corner message
  mg: 0,             // corner magnet px (0 = honest physics)
  cc: 0,             // show corner counter
  vol: 0,            // corner sound volume %
};

const NUM = new Set(Object.keys(DEFAULTS).filter(k => typeof DEFAULTS[k] === 'number'));

export function parseParams(search) {
  const p = new URLSearchParams(search);
  const o = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) {
    if (!p.has(k)) continue;
    const v = p.get(k);
    o[k] = NUM.has(k) ? (Number(v) || 0) : v;
  }
  for (const k of ['c', 'sc', 'bg']) if (o[k] && !o[k].startsWith('#')) o[k] = '#' + o[k];
  return o;
}

export function toParams(o) {
  const p = new URLSearchParams();
  for (const k of Object.keys(DEFAULTS)) {
    let v = o[k];
    if (v === DEFAULTS[k] || (NUM.has(k) && Number(v) === DEFAULTS[k])) continue;
    if (typeof v === 'string' && v.startsWith('#')) v = v.slice(1);
    p.set(k, v);
  }
  return p.toString().replace(/%7E/g, '~');
}

export function list(v) { return v ? String(v).split('~').filter(Boolean) : []; }

export function paletteOf(o) {
  if (PALETTES[o.pal]) return PALETTES[o.pal];
  const custom = list(String(o.pal).replace(/-/g, '~')).map(h => '#' + h.replace('#', ''));
  return custom.length ? custom : PALETTES.dvd;
}

const loaded = new Set();
export function loadFont(name) {
  const entry = FONTS.find(f => f[0] === name);
  if (!entry || !entry[1] || loaded.has(name)) return Promise.resolve();
  loaded.add(name);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${entry[1]}&display=block`;
  document.head.appendChild(link);
  return new Promise(res => {
    link.onload = () => document.fonts.load(`700 40px "${name}"`).then(res, res);
    link.onerror = res;
    setTimeout(res, 3000);
  });
}

function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (h, a) => { const [r, g, b] = hexToRgb(h); return `rgba(${r},${g},${b},${a})`; };
const rand = (a, b) => a + Math.random() * (b - a);
const vivid = () => `hsl(${Math.floor(rand(0, 360))} 100% 60%)`;

const STYLE = `
.bx-root{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.bx-root.bx-shake{animation:bx-shake .5s linear}
.bx-box{position:absolute;left:0;top:0;will-change:transform;white-space:pre;line-height:1.05;text-align:center}
.bx-inner{display:inline-block;transform-origin:50% 50%}
.bx-text{display:inline-block}
.bx-canvas{position:absolute;inset:0;width:100%;height:100%}
.bx-flash{position:absolute;inset:0;background:#fff;opacity:0}
.bx-pop{position:absolute;left:50%;top:50%;line-height:1;transform:translate(-50%,-50%) scale(0);font-weight:900;white-space:nowrap;
color:#fff;-webkit-text-stroke:4px #000;paint-order:stroke fill}
.bx-count{position:absolute;right:24px;bottom:16px;font:700 28px/1 system-ui,sans-serif;color:#fff;
  text-shadow:0 2px 4px #000;font-variant-numeric:tabular-nums}
.fx-rainbow .bx-text{background:linear-gradient(90deg,#ff2a2a,#ff9a00,#ffe600,#2aff5a,#00e5ff,#3d5cff,#c13dff,#ff2a2a);
  background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:bx-slide 2s linear infinite}
.fx-chrome .bx-text{background:linear-gradient(180deg,#fff 0%,#e8e8e8 30%,#7a7a7a 50%,#2b2b2b 52%,#9a9a9a 75%,#fff 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent!important}
.fx-neon .bx-text{animation:bx-neon 3s infinite}
.fx-pulse .bx-text{animation:bx-pulse 1.4s ease-in-out infinite}
.fx-wave .bx-ch{display:inline-block;animation:bx-wave 1.2s ease-in-out infinite}
.fx-jelly .bx-inner{animation:bx-jelly 1.6s ease-in-out infinite}
.fx-shake .bx-inner{animation:bx-shake 0.3s linear infinite}
.fx-glitch .bx-text{animation:bx-glitch 1.8s steps(1) infinite}
.fx-hue .bx-inner{animation:bx-hue 4s linear infinite}
.fx-outline .bx-text{color:transparent!important;-webkit-text-stroke:max(2px,var(--sw)) var(--col)!important}
@keyframes bx-slide{to{background-position:-200% 0}}
@keyframes bx-neon{0%,18%,22%,25%,53%,57%,100%{opacity:1;text-shadow:0 0 6px var(--col),0 0 18px var(--col),0 0 42px var(--col)}
  20%,24%,55%{opacity:.35;text-shadow:none}}
@keyframes bx-pulse{50%{text-shadow:0 0 10px var(--col),0 0 30px var(--col),0 0 60px var(--col)}}
@keyframes bx-wave{0%,100%{transform:translateY(0)}50%{transform:translateY(-.18em)}}
@keyframes bx-jelly{0%,100%{transform:scale(1,1)}25%{transform:scale(1.12,.88)}50%{transform:scale(.9,1.1)}75%{transform:scale(1.04,.96)}}
@keyframes bx-shake{0%{transform:translate(0,0)}25%{transform:translate(3px,-2px)}50%{transform:translate(-3px,2px)}75%{transform:translate(2px,3px)}100%{transform:translate(0,0)}}
@keyframes bx-glitch{0%{text-shadow:3px 0 #f0f,-3px 0 #0ff;transform:none}10%{text-shadow:-4px 0 #f0f,4px 0 #0ff;transform:skewX(8deg)}
  12%{text-shadow:none;transform:none}50%{text-shadow:2px 2px #f0f,-2px -2px #0ff}52%{transform:translateX(-6px)}54%{transform:none}}
@keyframes bx-hue{to{filter:hue-rotate(360deg)}}
.fx-retro .bx-text{text-shadow:1px 1px 0 #000,2px 2px 0 var(--c2),3px 3px 0 var(--c2),4px 4px 0 var(--c2),5px 5px 0 var(--c2),6px 6px 0 #000}
`;

export class Bouncer {
  constructor(root, opts) {
    this.root = root;
    if (!document.getElementById('bx-style')) {
      const st = document.createElement('style'); st.id = 'bx-style'; st.textContent = STYLE;
      document.head.appendChild(st);
    }
    root.classList.add('bx-root');
    root.innerHTML = `<canvas class="bx-canvas"></canvas><div class="bx-box"><div class="bx-inner"><span class="bx-text"></span></div></div>
      <div class="bx-flash"></div><div class="bx-pop"></div><div class="bx-count" hidden></div>`;
    this.canvas = root.querySelector('.bx-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.box = root.querySelector('.bx-box');
    this.inner = root.querySelector('.bx-inner');
    this.text = root.querySelector('.bx-text');
    this.flash = root.querySelector('.bx-flash');
    this.pop = root.querySelector('.bx-pop');
    this.count = root.querySelector('.bx-count');
    this.particles = [];
    this.corners = 0;
    this.bounces = 0;
    this.x = 0; this.y = 0;
    const ang = rand(0.5, 1.07); // ~30-60 degrees, never axis-aligned
    this.dx = Math.random() < 0.5 ? -1 : 1;
    this.dy = Math.random() < 0.5 ? -1 : 1;
    this.ax = Math.cos(ang); this.ay = Math.sin(ang);
    this.placed = false;
    this.party = 0;
    this.frozen = 0;
    this.spin = 0;
    this.squash = { t: 1, axis: 'x' };
    this.set(opts);
    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(this.box);
    this.ro.observe(root);
    this.last = performance.now();
    this.raf = requestAnimationFrame(t => this.frame(t));
  }

  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.root.innerHTML = ''; }

  set(opts) {
    const prev = this.o || {};
    this.o = { ...opts };
    this.pal = paletteOf(this.o);
    this.fonts = list(this.o.bf);
    this.effects = list(this.o.be);
    this.cornerFx = new Set(list(this.o.ce));
    if (prev.c !== this.o.c || prev.pal !== this.o.pal || prev.bc !== this.o.bc) this.color = this.o.c;
    if (prev.bg !== this.o.bg || prev.bc !== this.o.bc) this.boxColor = this.o.bg;
    if (prev.f !== this.o.f || prev.bf !== this.o.bf) this.font = this.o.f;
    if (prev.fx !== this.o.fx || prev.be !== this.o.be) this.effect = this.o.fx;
    this.count.hidden = !this.o.cc;
    this.count.textContent = this.corners;
    this.render();
  }

  render() {
    const o = this.o;
    loadFont(this.font).then(() => this.measure());
    const t = this.text, b = this.box;
    const str = String(o.t).replace(/\\n/g, '\n');
    if (this.effect === 'wave') {
      t.innerHTML = '';
      [...str].forEach((ch, n) => {
        if (ch === '\n') { t.appendChild(document.createElement('br')); return; }
        const s = document.createElement('span'); s.className = 'bx-ch'; s.textContent = ch;
        s.style.animationDelay = `${-n * 0.08}s`; t.appendChild(s);
      });
    } else t.textContent = str;

    const col = o.ct === 'box' ? o.c : this.color;
    const fam = /\s/.test(this.font) ? `"${this.font}"` : this.font;
    Object.assign(t.style, {
      fontFamily: `${fam}, system-ui, sans-serif`,
      fontSize: o.s + 'px',
      fontWeight: o.w,
      fontStyle: o.i ? 'italic' : 'normal',
      letterSpacing: o.ls + 'px',
      color: col,
      webkitTextStroke: o.sw ? `${o.sw}px ${o.sc}` : '',
      paintOrder: 'stroke fill',
    });
    const shadows = [];
    if (o.gl) shadows.push(`0 0 ${o.gl}px ${col}`, `0 0 ${o.gl * 2}px ${col}`);
    if (o.ds) shadows.push(`4px 6px 0 rgba(0,0,0,.55)`);
    t.style.textShadow = shadows.join(',');
    b.style.setProperty('--col', col);
    b.style.setProperty('--sw', o.sw + 'px');
    b.style.setProperty('--c2', this.pal[(this.pal.indexOf(col) + 3) % this.pal.length] || '#ff3dc8');

    const bcol = o.bg ? (o.ct === 'text' ? o.bg : this.color) : '';
    if (bcol) {
      b.style.background = rgba(bcol, o.bo / 100);
      b.style.padding = `${o.pd}px ${Math.round(o.pd * 1.4)}px`;
      b.style.borderRadius = o.rd + 'px';
    } else { b.style.background = ''; b.style.padding = `${Math.round(o.pd / 2)}px`; b.style.borderRadius = ''; }
    b.style.border = o.bb ? `${o.bb}px solid ${col}` : '';
    b.className = 'bx-box fx-' + this.effect;
  }

  measure() {
    const r = this.root.getBoundingClientRect();
    this.W = this.root.clientWidth; this.H = this.root.clientHeight;
    this.bw = this.box.offsetWidth; this.bh = this.box.offsetHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = r.width / this.W || 1; // editor preview is scaled with a CSS transform
    if (this.canvas.width !== Math.round(this.W * dpr * scale)) {
      this.canvas.width = Math.round(this.W * dpr * scale); this.canvas.height = Math.round(this.H * dpr * scale);
      this.ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    }
    if (!this.placed && this.W && this.bw) {
      this.x = rand(0, Math.max(0, this.W - this.bw)); this.y = rand(0, Math.max(0, this.H - this.bh));
      this.placed = true;
    }
    this.x = Math.min(Math.max(0, this.x), Math.max(0, this.W - this.bw));
    this.y = Math.min(Math.max(0, this.y), Math.max(0, this.H - this.bh));
  }

  // Aim at a corner from the current spot (editor button).
  aimCorner() {
    const cx = this.dx > 0 ? this.W - this.bw : 0, cy = this.dy > 0 ? this.H - this.bh : 0;
    const ex = Math.abs(cx - this.x), ey = Math.abs(cy - this.y);
    const len = Math.hypot(ex, ey) || 1;
    this.ax = Math.max(0.05, ex / len); this.ay = Math.max(0.05, ey / len);
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.raf = requestAnimationFrame(t => this.frame(t));
    if (!this.W || !this.bw) { this.measure(); return; }
    const o = this.o;
    if (this.frozen > 0) { this.frozen -= dt; this.draw(dt); return; }

    const sp = o.sp;
    const vx = this.ax * sp * this.dx, vy = this.ay * sp * this.dy;
    const maxX = Math.max(0, this.W - this.bw), maxY = Math.max(0, this.H - this.bh);

    // Corner magnet: if both walls will be reached at nearly the same moment, bend the path to make it exact.
    if (o.mg > 0) {
      const tx = (this.dx > 0 ? maxX - this.x : this.x) / Math.abs(vx || 1e-6);
      const ty = (this.dy > 0 ? maxY - this.y : this.y) / Math.abs(vy || 1e-6);
      const miss = Math.abs(tx - ty) * Math.abs(tx < ty ? vy : vx);
      const tmin = Math.min(tx, ty);
      if (miss > 0.5 && miss < o.mg && tmin > 0.05) {
        // nudge the lagging axis so the remaining distances line up by impact time
        const k = Math.min(1, dt / tmin);
        if (tx < ty) this.y += (this.dy > 0 ? 1 : -1) * (ty - tx) * Math.abs(vy) * k;
        else this.x += (this.dx > 0 ? 1 : -1) * (tx - ty) * Math.abs(vx) * k;
      }
    }

    this.x += vx * dt; this.y += vy * dt;
    let hitX = false, hitY = false;
    if (this.x <= 0) { this.x = 0; this.dx = 1; hitX = true; }
    else if (this.x >= maxX) { this.x = maxX; this.dx = -1; hitX = true; }
    if (this.y <= 0) { this.y = 0; this.dy = 1; hitY = true; }
    else if (this.y >= maxY) { this.y = maxY; this.dy = -1; hitY = true; }

    // Count a near miss as a corner too: the other wall within 2 px.
    if (hitX && !hitY && (this.y < 2 || this.y > maxY - 2)) { hitY = true; this.dy = this.y < 2 ? 1 : -1; }
    if (hitY && !hitX && (this.x < 2 || this.x > maxX - 2)) { hitX = true; this.dx = this.x < 2 ? 1 : -1; }

    if (hitX || hitY) this.onBounce(hitX, hitY);
    this.draw(dt);
  }

  onBounce(hitX, hitY) {
    const o = this.o;
    this.bounces++;
    if (o.bc !== 'off') {
      if (o.bc === 'random') {
        let c; do { c = this.pal[Math.floor(Math.random() * this.pal.length)]; } while (this.pal.length > 1 && c === this.color);
        this.color = c;
      } else {
        const i = this.pal.indexOf(this.color);
        this.color = this.pal[(i + 1) % this.pal.length];
      }
    }
    if (this.fonts.length) this.font = this.fonts[(this.fonts.indexOf(this.font) + 1) % this.fonts.length];
    if (this.effects.length) this.effect = this.effects[(this.effects.indexOf(this.effect) + 1) % this.effects.length];
    if (o.bc !== 'off' || this.fonts.length || this.effects.length) this.render();
    if (o.sq) this.squash = { t: 0, axis: hitX && !hitY ? 'x' : hitY && !hitX ? 'y' : 'xy' };

    const px = this.x + (hitX ? (this.dx > 0 ? 0 : this.bw) : this.bw / 2);
    const py = this.y + (hitY ? (this.dy > 0 ? 0 : this.bh) : this.bh / 2);
    if (o.bp) this.sparks(px, py, 18);
    if (hitX && hitY) this.corner(px, py);
  }

  corner(px, py) {
    const o = this.o, fx = this.cornerFx;
    this.corners++;
    this.count.textContent = this.corners;
    if (fx.has('confetti')) this.confetti(px, py);
    if (fx.has('fireworks')) for (let n = 0; n < 5; n++) setTimeout(() => this.firework(rand(0.15, 0.85) * this.W, rand(0.15, 0.6) * this.H), n * 260);
    if (fx.has('shock')) for (let n = 0; n < 3; n++) this.particles.push({ ring: 1, x: px, y: py, r: 0, life: 1, delay: n * 0.12, col: this.color });
    if (fx.has('flash')) this.flash.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' });
    if (fx.has('text')) {
      this.pop.textContent = o.cm || 'CORNER!';
      this.pop.style.fontFamily = this.text.style.fontFamily;
      this.pop.style.color = this.color;
      this.pop.style.fontSize = Math.round(Math.min(this.W * 0.1, this.H * 0.18)) + 'px';
      this.pop.animate([
        { transform: 'translate(-50%,-50%) scale(0) rotate(-12deg)', opacity: 1 },
        { transform: 'translate(-50%,-50%) scale(1.15) rotate(4deg)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: 0.75 },
        { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 },
      ], { duration: 2200, easing: 'ease-out' });
    }
    if (fx.has('spin')) this.spin = 1;
    if (fx.has('party')) this.party = 5;
    if (fx.has('shake')) { this.root.classList.remove('bx-shake'); void this.root.offsetWidth; this.root.classList.add('bx-shake'); }
    if (fx.has('freeze')) { this.frozen = 0.6; }
    if (o.vol > 0) this.fanfare(o.vol / 100);
  }

  fanfare(vol) {
    try {
      const ac = this.ac || (this.ac = new AudioContext());
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, n) => {
        const osc = ac.createOscillator(), g = ac.createGain();
        osc.type = 'square'; osc.frequency.value = f;
        const t0 = ac.currentTime + n * 0.11;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.15 * vol, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + (n === 3 ? 0.6 : 0.12));
        osc.connect(g).connect(ac.destination); osc.start(t0); osc.stop(t0 + 0.7);
      });
    } catch { /* no audio */ }
  }

  sparks(x, y, n) {
    for (let k = 0; k < n; k++) {
      const a = rand(0, Math.PI * 2), v = rand(80, 320);
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, life: rand(0.3, 0.7), max: 0.7, size: rand(2, 4), col: this.color, kind: 'dot' });
    }
  }

  confetti(x, y) {
    const cols = PALETTES.dvd;
    const toX = x < this.W / 2 ? 1 : -1, toY = y < this.H / 2 ? 1 : -1;
    for (let k = 0; k < 160; k++) {
      const a = Math.atan2(toY, toX) + rand(-0.7, 0.7), v = rand(300, 1100);
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 600, drag: 1.6, life: rand(2, 3.5), max: 3.5,
        w: rand(8, 16), h: rand(4, 8), rot: rand(0, 6), vr: rand(-12, 12), col: cols[k % cols.length], kind: 'paper' });
    }
  }

  firework(x, y) {
    const hue = rand(0, 360);
    for (let k = 0; k < 70; k++) {
      const a = (k / 70) * Math.PI * 2, v = rand(150, 380);
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 140, drag: 1.2, life: rand(1, 1.6), max: 1.6,
        size: rand(2, 3.5), col: `hsl(${hue + rand(-20, 20)} 100% 65%)`, kind: 'dot', trail: 1 });
    }
  }

  draw(dt) {
    // party mode: hue spin on the whole box
    if (this.party > 0) {
      this.party -= dt;
      this.inner.style.filter = this.party > 0 ? `hue-rotate(${(performance.now() / 3) % 360}deg) saturate(2)` : '';
    }
    let sx = 1, sy = 1, rot = 0;
    if (this.squash.t < 1) {
      this.squash.t = Math.min(1, this.squash.t + dt * 4);
      const k = Math.sin(this.squash.t * Math.PI) * 0.22 * (1 - this.squash.t * 0.5);
      if (this.squash.axis.includes('x')) { sx -= k; sy += k * 0.6; }
      if (this.squash.axis.includes('y')) { sy -= k; sx += k * 0.6; }
    }
    let grow = 1;
    if (this.spin > 0) {
      this.spin = Math.max(0, this.spin - dt / 1.2);
      const p = 1 - this.spin;
      rot = p * 720; grow = 1 + Math.sin(p * Math.PI) * 0.6;
    }
    this.box.style.transform = `translate3d(${this.x}px,${this.y}px,0)`;
    this.inner.style.transform = `scale(${sx * grow},${sy * grow}) rotate(${rot}deg)`;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    const keep = [];
    for (const p of this.particles) {
      if (p.delay > 0) { p.delay -= dt; keep.push(p); continue; }
      p.life -= dt;
      if (p.life <= 0) continue;
      keep.push(p);
      if (p.ring) {
        p.r += dt * Math.max(this.W, this.H) * 0.9;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.strokeStyle = p.col; ctx.lineWidth = 6 * p.life;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, p.life / (p.max * 0.4));
      ctx.fillStyle = p.col;
      if (p.kind === 'paper') {
        p.rot += p.vr * dt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.rot * 1.7)), p.w, p.h * Math.abs(Math.cos(p.rot * 1.7)) + 1);
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        if (p.trail) { ctx.globalAlpha *= 0.4; ctx.beginPath(); ctx.arc(p.x - p.vx * 0.03, p.y - p.vy * 0.03, p.size * 0.7, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.globalAlpha = 1;
    this.particles = keep;
  }

  // Editor helpers
  testCorner() { this.onBounce(true, true); }
  testBounce() { this.onBounce(true, false); }
}
