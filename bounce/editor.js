import { Bouncer, DEFAULTS, FONTS, EFFECTS, CORNER_FX, PALETTES, parseParams, toParams, list, paletteOf, loadFont } from './engine.js';

const $ = s => document.querySelector(s);
const form = $('#form');

const PRESETS = {
  'Classic DVD': { t: 'DVD', f: 'Bungee', s: 120, fx: 'none', bc: 'cycle', pal: 'dvd', ce: 'confetti~shock~text', sp: 220 },
  'Neon sign': { t: 'OPEN', f: 'Monoton', s: 110, w: 400, fx: 'neon', c: '#ff3dc8', gl: 12, bc: 'cycle', pal: 'neon', ce: 'flash~shock~text', cm: 'JACKPOT' },
  'Arcade': { t: 'INSERT COIN', f: 'Press Start 2P', s: 48, w: 400, fx: 'retro', c: '#ffe600', bc: 'cycle', pal: 'dvd', bp: 1, ce: 'fireworks~freeze~text', cm: '1UP!', vol: 40 },
  'Party': { t: 'BRB', f: 'Bangers', s: 140, w: 400, fx: 'wave', bc: 'random', pal: 'dvd', bf: 'Bangers~Pacifico~Bungee~Luckiest Guy', be: 'wave~jelly~rainbow', bp: 1, ce: 'confetti~fireworks~flash~shake~spin~party~text', mg: 60 },
  'Boxed label': { t: 'Back soon', f: 'Fredoka', s: 64, fx: 'none', c: '#ffffff', bg: '#000000', bo: 75, pd: 18, rd: 10, ct: 'box', bc: 'cycle', pal: 'pastel', sq: 1, ce: 'confetti~text' },
  'Chaos': { t: 'chat is this real', f: 'Comic Neue', s: 72, fx: 'glitch', bc: 'random', pal: 'neon', bf: 'Comic Neue~Creepster~Permanent Marker~Impact~Lobster', be: 'glitch~shake~hue~jelly', bp: 1, sp: 600, ce: 'confetti~fireworks~flash~shock~shake~spin~party~text', cm: 'NO WAY', mg: 120, cc: 1 },
};

let o = parseParams(location.search);

// --- build option lists ---
for (const [name] of FONTS) $('#font').add(new Option(name, name));
for (const [k, v] of Object.entries(EFFECTS)) $('#effect').add(new Option(v, k));
for (const k of Object.keys(PALETTES)) $('#palette').add(new Option(k === 'dvd' ? 'DVD' : k[0].toUpperCase() + k.slice(1), k));
$('#palette').add(new Option('Custom', 'custom'));

function checks(el, key, entries) {
  el.innerHTML = '';
  for (const [value, label] of entries) {
    const l = document.createElement('label'); l.className = 'check';
    const i = document.createElement('input'); i.type = 'checkbox'; i.dataset.list = key; i.value = value;
    l.append(i, ' ' + label); el.append(l);
  }
}
checks($('#bf'), 'bf', FONTS.map(f => [f[0], f[0]]));
checks($('#be'), 'be', Object.entries(EFFECTS).filter(([k]) => k !== 'none'));
checks($('#ce'), 'ce', Object.entries(CORNER_FX));
for (const l of $('#bf').querySelectorAll('label')) {
  const name = l.querySelector('input').value;
  l.style.fontFamily = `"${name}", system-ui`;
}
$('#bf').closest('details').addEventListener('toggle', () => FONTS.forEach(f => loadFont(f[0])), { once: true });
FONTS.slice(0, 1).forEach(f => loadFont(f[0]));

const presets = $('#presets');
for (const name of Object.keys(PRESETS)) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = name;
  b.onclick = () => { o = { ...DEFAULTS, ...PRESETS[name] }; fill(); update(true); };
  presets.append(b);
}

// --- form <-> settings ---
function fill() {
  for (const el of form.querySelectorAll('[data-k]')) {
    const v = o[el.dataset.k];
    if (el.type === 'checkbox') el.checked = !!Number(v);
    else if (el.dataset.k === 't') el.value = String(v).replace(/\\n/g, '\n');
    else el.value = v;
  }
  for (const el of form.querySelectorAll('[data-list]')) el.checked = list(o[el.dataset.list]).includes(el.value);
  $('#hasBox').checked = !!o.bg;
  if (o.bg) $('#boxColor').value = o.bg;
  const custom = !PALETTES[o.pal];
  $('#palette').value = custom ? 'custom' : o.pal;
  $('#customPal').value = custom ? String(o.pal).split('-').join(' ') : '';
}

function read() {
  for (const el of form.querySelectorAll('[data-k]')) {
    const k = el.dataset.k;
    if (el.type === 'checkbox') o[k] = el.checked ? 1 : 0;
    else if (typeof DEFAULTS[k] === 'number') o[k] = Number(el.value) || 0;
    else o[k] = k === 't' ? el.value.replace(/\n/g, '\\n') : el.value;
  }
  for (const key of ['bf', 'be', 'ce'])
    o[key] = [...form.querySelectorAll(`[data-list="${key}"]:checked`)].map(i => i.value).join('~');
  o.bg = $('#hasBox').checked ? $('#boxColor').value : '';
  if ($('#palette').value === 'custom') {
    const hex = $('#customPal').value.split(/[\s,]+/).map(h => h.replace('#', '')).filter(h => /^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(h));
    o.pal = hex.length ? hex.join('-') : 'dvd';
  } else o.pal = $('#palette').value;
}

// --- preview ---
const stage = $('#stage'), frame = $('#frame');
let size = [1920, 1080];
function layout() {
  [size[0], size[1]] = $('#canvas').value.split('x').map(Number);
  $('#canvasText').textContent = `${size[0]} × ${size[1]}`;
  frame.style.aspectRatio = `${size[0]} / ${size[1]}`;
  frame.style.maxWidth = size[1] > size[0] ? '420px' : '';
  const scale = frame.clientWidth / size[0];
  Object.assign(stage.style, { width: size[0] + 'px', height: size[1] + 'px', transform: `scale(${scale})` });
}
new ResizeObserver(layout).observe(frame);
$('#canvas').onchange = layout;
$('#backdrop').onchange = () => { frame.dataset.bg = $('#backdrop').value; };
frame.dataset.bg = 'game';
layout();

let bouncer = new Bouncer(stage, o);

function update(fromPreset) {
  if (!fromPreset) read();
  bouncer.set({ ...o });
  const qs = toParams(o);
  const url = new URL('show.html' + (qs ? '?' + qs : ''), location.href).href;
  $('#url').value = url;
  $('#open').href = url;
  history.replaceState(null, '', qs ? '?' + qs : location.pathname);
  $('#spOut').textContent = o.sp;
  $('#mgOut').textContent = o.mg;
  $('#customWrap').hidden = $('#palette').value !== 'custom';
  const sw = $('#swatches'); sw.innerHTML = '';
  for (const c of paletteOf(o)) { const d = document.createElement('span'); d.style.background = c; d.title = c; sw.append(d); }
  const nf = list(o.bf).length, ne = list(o.be).length;
  $('#bfCount').textContent = nf ? `(${nf})` : '';
  $('#beCount').textContent = ne ? `(${ne})` : '';
}

form.addEventListener('input', () => update());
form.addEventListener('change', () => update());
form.addEventListener('submit', e => e.preventDefault());

$('#bounce').onclick = () => bouncer.testBounce();
$('#corner').onclick = () => bouncer.testCorner();
$('#aim').onclick = () => bouncer.aimCorner();
$('#restart').onclick = () => { bouncer.destroy(); bouncer = new Bouncer(stage, { ...o }); };
$('#copy').onclick = async () => {
  const b = $('#copy');
  try { await navigator.clipboard.writeText($('#url').value); } catch { $('#url').select(); document.execCommand('copy'); }
  b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1200);
};

setInterval(() => { $('#stats').textContent = `Bounces ${bouncer.bounces} · corners ${bouncer.corners}`; }, 250);

fill();
update();
