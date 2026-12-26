{
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const RAD = Math.PI / 180;
const LIB = SEGS.filter(s => Object.values(PIECES).some(p => p.g === s.k));   // segment ที่มีชิ้นส่วนในคลัง
/* ลำดับและชื่อโจทย์: เลขเริ่มที่ 1 ใหม่ในแต่ละระดับ */
const levelOf = c => c.lv || 'Advanced';
const QUESTS = LEVELS.flatMap(lv => CASES.map((c, i) => ({ c, id: i + 1 })).filter(q => !q.c.off && levelOf(q.c) === lv).sort((a, b) => (a.c.ord || a.id) - (b.c.ord || b.id)).map((q, n) => ({ id: q.id, lv, n: n + 1 })));
const questName = id => { const q = QUESTS.find(q => q.id === id); return `${q.lv} Quest ${q.n}`; };
const scored = c => SEGS.filter(s => !(c.free || []).includes(s.k));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('ihq:' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('ihq:' + k, JSON.stringify(v)); } catch {} },
};
const FONT = 'Mali, "Comic Sans MS", Thonburi, Tahoma, sans-serif';

/* ---------- รูปชิ้นส่วน ---------- */
async function loadPieces() {
  await Promise.all(Object.entries(PIECES).map(async ([id, p]) => {
    p.k = p.k || 1;
    const i = new Image(); i.src = p.src = ASSETS[id]; await i.decode(); p.img = i; p.w = i.naturalWidth; p.h = i.naturalHeight;
    const c = el('canvas'); c.width = p.w; c.height = p.h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(p.img, 0, 0);
    const d = g.getImageData(0, 0, p.w, p.h).data, a = p.alpha = new Uint8Array(p.w * p.h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  }));
}

/* ---------- เรขาคณิต: item = {id,x,y,s,r} โดย x,y = กึ่งกลางชิ้น, r = เรเดียน ---------- */
const rot = (x, y, r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const toWorld = (it, px, py) => { const p = PIECES[it.id], [a, b] = rot((px - p.w / 2) * it.s, (py - p.h / 2) * it.s, it.r); return [it.x + a, it.y + b]; };
const toLocal = (it, x, y) => { const p = PIECES[it.id], [a, b] = rot(x - it.x, y - it.y, -it.r); return [a / it.s + p.w / 2, b / it.s + p.h / 2]; };
const corners = it => { const p = PIECES[it.id]; return [[0, 0], [p.w, 0], [p.w, p.h], [0, p.h]].map(c => toWorld(it, ...c)); };
function place(id, [x, y, deg = 0, s = 1]) {
  const p = PIECES[id], it = { id, x: 0, y: 0, s: p.k * s, r: deg * RAD };
  const [a, b] = toWorld(it, ...(p.pin || [p.w / 2, p.h / 2]));
  it.x = x - a; it.y = y - b; return it;
}
const rank = id => { const i = ORDER.indexOf(id); return i < 0 ? 999 : i; };
function tilt(L, c) {                         // ห้องหัวใจหมุนทั้งก้อน ส่วนเส้นเลือดใหญ่ตั้งตรง แต่เลื่อนตามจุดที่ต่อกับหัวใจ
  const th = (TILT[c.s?.pos] || 0) * RAD, CX = 900, CY = 650; if (!th) return;
  const turn = (x, y) => { const [a, b] = rot(x - CX, y - CY, th); return [CX + a, CY + b]; };
  const joint = i => ({ '25':[725, 360], '26':[1075, 360], '27':[i.x, 360], '28':[i.x, 360], '29':[592, 560], '30':[612, 560], '31':[1188, 560] })[i.id];
  for (const i of L) {
    const p = PIECES[i.id], heart = ['atr', 'ven', 'sh'].includes(p.g) || i.id === '44' || i.id === '45';
    if (heart) { [i.x, i.y] = turn(i.x, i.y); i.r += th; continue; }
    const j = p.pin && +i.id < 38 ? toWorld(i, ...p.pin) : (c.still || []).includes(i.id) ? null : joint(i);
    if (j) { const [x, y] = turn(...j); i.x += x - j[0]; i.y += y - j[1]; }
  }
}
function solution(c) {
  const mid = { '07':[900, 1268, 0, .85] };     // situs ambiguous: กระเพาะอยู่ตรงกลาง
  const L = [...c.use, ...(c.show || [])].map(id => place(id, (c.at && c.at[id]) || (c.show && mid[id]) || AT[id] || [W / 2, H / 2]));
  tilt(L, c);
  const asc = L.find(i => ['35','36','37'].includes(i.id));
  if (asc) {                                  // ต่อ desc. aorta กับปลาย arch และวาง PDA ใต้ arch
    const right = asc.id === '36', [x, y] = toWorld(asc, ...(right ? [9, 114] : [143, 113])), d = right ? -1 : 1;
    L.forEach((i, n) => {
      if (+i.id >= 38 && +i.id <= 43) L[n] = place(i.id, [x, y, c.da ?? -8 * d]);
      if (i.id === '50' || i.id === '51') L[n] = place(i.id, [x + 50 * d, y + 56, -75 * d]);
    });
  }
  return L.sort((a, b) => rank(a.id) - rank(b.id));
}

/* ---------- วาด ---------- */
function noise(size, amp, alpha) {
  const c = el('canvas'); c.width = c.height = size; const g = c.getContext('2d'), d = g.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) { const v = 120 + (Math.random() - .5) * amp; d.data[i] = v + 12; d.data[i + 1] = v; d.data[i + 2] = v - 18; d.data[i + 3] = Math.random() * alpha; }
  g.putImageData(d, 0, 0); return c;
}
const GRAIN = noise(220, 200, 26);
function paper(g, w, h, k) {
  g.fillStyle = '#fbf4e4'; g.fillRect(0, 0, w, h);
  g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h);
}
function drawItem(g, it, k) {                 // k = พิกเซลจริงต่อหน่วยถาด
  const p = PIECES[it.id];
  g.save();
  g.shadowColor = 'rgba(58,32,12,.5)'; g.shadowBlur = 9 * k; g.shadowOffsetX = 4 * k; g.shadowOffsetY = 5 * k;
  g.translate(it.x * k, it.y * k); g.rotate(it.r); g.scale(it.s * k, it.s * k);
  g.imageSmoothingQuality = 'high'; g.drawImage(p.img, -p.w / 2, -p.h / 2, p.w, p.h);
  g.restore();
}
function drawTray(g, w, list) { const k = w / W; paper(g, w, H * k, k); for (const it of list) drawItem(g, it, k); }

/* ---------- สถานะ ---------- */
let mode = 'create', items = [], sel = [], notes = {}, undo = [], redo = [], multi = false, checked = false;
const key = () => mode === 'create' ? 'create' : 'q2-' + mode;
const snap = () => JSON.stringify(items);
const persist = () => store.set(key(), { items, notes });
function remember(before = snap()) { undo.push(before); if (undo.length > 80) undo.shift(); redo = []; }
function changed() { persist(); clearMarks(); refresh(); }
function travel(from, to) { if (!from.length) return; to.push(snap()); items = JSON.parse(from.pop()); sel = []; changed(); }

/* ---------- ถาด ---------- */
const cv = $('cv'), cx = cv.getContext('2d');
let K = 1, dpr = 1, queued = false;           // K = CSS px ต่อหน่วยถาด
function fit() {
  if ($('work').hidden) return;
  const s = $('stage'), cs = getComputedStyle(s);
  const aw = s.clientWidth - parseFloat(cs.paddingLeft) * 2, ah = s.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  K = Math.max(.1, Math.min(aw / W, ah / H)); dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.style.width = W * K + 'px'; cv.style.height = H * K + 'px';
  const w = Math.round(W * K * dpr), h = Math.round(H * K * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  paint();                                    // วาดทันที ไม่ปล่อยให้ถาดว่างหลังเปลี่ยนขนาด
}
function draw() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } }
function box() {                              // กรอบเลือก {x,y,hw,hh,r}
  if (!sel.length) return null;
  const pad = 9 / K, min = 24 / K;
  if (sel.length === 1) { const i = sel[0], p = PIECES[i.id]; return { x: i.x, y: i.y, hw: Math.max(min, p.w * i.s / 2 + pad), hh: Math.max(min, p.h * i.s / 2 + pad), r: i.r }; }
  const c = sel.flatMap(corners), xs = c.map(p => p[0]), ys = c.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, hw: (x1 - x0) / 2 + pad, hh: (y1 - y0) / 2 + pad, r: 0 };
}
function handles(b) {
  const at = (x, y) => { const [a, c] = rot(x, y, b.r), m = 13 / K; return [Math.max(m, Math.min(W - m, b.x + a)), Math.max(m, Math.min(H - m, b.y + c))]; };
  return { s: [at(-b.hw, -b.hh), at(b.hw, -b.hh), at(b.hw, b.hh), at(-b.hw, b.hh)], r: at(0, -b.hh - 34 / K), t: at(0, -b.hh) };
}
function paint() {
  drawTray(cx, cv.width, items);
  const b = box(); if (!b) return;
  const u = K * dpr;
  cx.save(); cx.lineWidth = 2 * dpr; cx.strokeStyle = '#2f3f6e'; cx.setLineDash([7 * dpr, 5 * dpr]);
  cx.translate(b.x * u, b.y * u); cx.rotate(b.r); cx.strokeRect(-b.hw * u, -b.hh * u, b.hw * 2 * u, b.hh * 2 * u); cx.restore();
  if (sel.length > 1) for (const it of sel) { cx.save(); cx.lineWidth = dpr; cx.strokeStyle = 'rgba(47,63,110,.55)'; cx.beginPath(); corners(it).forEach(([x, y], i) => cx[i ? 'lineTo' : 'moveTo'](x * u, y * u)); cx.closePath(); cx.stroke(); cx.restore(); }
  const h = handles(b);
  cx.save(); cx.lineWidth = 2.5 * dpr; cx.strokeStyle = '#2f3f6e';
  cx.beginPath(); cx.moveTo(h.t[0] * u, h.t[1] * u); cx.lineTo(h.r[0] * u, h.r[1] * u); cx.stroke();
  cx.fillStyle = '#fff';
  for (const [x, y] of h.s) { cx.beginPath(); cx.rect(x * u - 7 * dpr, y * u - 7 * dpr, 14 * dpr, 14 * dpr); cx.fill(); cx.stroke(); }
  cx.fillStyle = '#f6bd45'; cx.beginPath(); cx.arc(h.r[0] * u, h.r[1] * u, 11 * dpr, 0, 7); cx.fill(); cx.stroke();
  cx.lineWidth = 2 * dpr; cx.beginPath(); cx.arc(h.r[0] * u, h.r[1] * u, 5 * dpr, -2.4, 1.8); cx.stroke();
  cx.restore();
}
function hit(x, y, tol) {
  const solid = (it, wx, wy) => { const p = PIECES[it.id], [a, b] = toLocal(it, wx, wy); const i = Math.floor(a), j = Math.floor(b); return i >= 0 && j >= 0 && i < p.w && j < p.h && p.alpha[j * p.w + i] > 40; };
  for (let i = items.length - 1; i >= 0; i--) if (solid(items[i], x, y)) return items[i];
  for (let i = items.length - 1; i >= 0; i--) for (let a = 0; a < 8; a++) if (solid(items[i], x + tol * Math.cos(a * Math.PI / 4), y + tol * Math.sin(a * Math.PI / 4))) return items[i];
  return null;
}

/* ---------- ลาก / ย่อขยาย / หมุน (เมาส์ + นิ้ว) ---------- */
const ptr = new Map(); let ges = null;
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / K, (e.clientY - r.top) / K]; };
const span = () => { const [a, b] = [...ptr.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
function begin(type, extra) { const before = ges ? ges.before : snap(); ges = { type, before, from: sel.map(i => ({ ...i })), moved: ges ? ges.moved : false, ...extra }; }
function apply(px, py, s, r, dx, dy) {
  for (const f of ges.from) s = Math.max(.15 / f.s, Math.min(5 / f.s, s));
  sel.forEach((it, i) => {
    const f = ges.from[i], [a, b] = rot((f.x - px) * s, (f.y - py) * s, r);
    it.x = Math.max(0, Math.min(W, px + a + dx)); it.y = Math.max(0, Math.min(H, py + b + dy)); it.s = f.s * s; it.r = f.r + r;
  });
  ges.moved = true; draw();
}
cv.addEventListener('pointerdown', e => {
  if (e.button) return;
  try { cv.setPointerCapture(e.pointerId); } catch {}
  cv.focus({ preventScroll: true });
  const p = pos(e); ptr.set(e.pointerId, p);
  if (ptr.size === 2 && sel.length) { begin('pinch', { at: span() }); return; }
  if (ptr.size > 1) return;
  const b = box(), tol = (e.pointerType === 'touch' ? 22 : 13) / K;
  if (b) {
    const h = handles(b), near = q => Math.hypot(q[0] - p[0], q[1] - p[1]) < tol;
    if (near(h.r)) return begin('rot', { cx: b.x, cy: b.y, a: Math.atan2(p[1] - b.y, p[0] - b.x) });
    if (h.s.some(near)) return begin('scale', { cx: b.x, cy: b.y, d: Math.hypot(p[0] - b.x, p[1] - b.y) || 1 });
  }
  const it = hit(p[0], p[1], (e.pointerType === 'touch' ? 14 : 5) / K);
  if (multi || e.shiftKey) { if (it) sel = sel.includes(it) ? sel.filter(i => i !== it) : [...sel, it]; }
  else if (!it) sel = []; else if (!sel.includes(it)) sel = [it];
  if (it && sel.includes(it)) begin('move', { p });
  refresh();
});
cv.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse') cv.style.cursor = cursor(pos(e)); return; }
  const p = pos(e); ptr.set(e.pointerId, p); if (!ges) return;
  if (ges.type === 'move') { const dx = p[0] - ges.p[0], dy = p[1] - ges.p[1]; if (ges.moved || Math.hypot(dx, dy) * K > 3) apply(0, 0, 1, 0, dx, dy); }
  else if (ges.type === 'scale') apply(ges.cx, ges.cy, Math.hypot(p[0] - ges.cx, p[1] - ges.cy) / ges.d, 0, 0, 0);
  else if (ges.type === 'rot') {
    let r = Math.atan2(p[1] - ges.cy, p[0] - ges.cx) - ges.a;
    if (sel.length === 1) { const t = ges.from[0].r + r, q = Math.round(t / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(t - q) < 3 * RAD) r = q - ges.from[0].r; }
    apply(ges.cx, ges.cy, 1, r, 0, 0);
  } else if (ges.type === 'pinch' && ptr.size >= 2) { const n = span(), o = ges.at; apply(o.x, o.y, n.d / o.d, n.a - o.a, n.x - o.x, n.y - o.y); }
});
function release(e) {
  if (!ptr.delete(e.pointerId) || !ges) return;
  if (ges.type === 'pinch' && ptr.size === 1) return begin('move', { p: [...ptr.values()][0] });
  if (ptr.size) return;
  const g = ges; ges = null;
  if (g.moved) { remember(g.before); changed(); }
}
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
function cursor(p) {
  const b = box();
  if (b) { const h = handles(b), near = q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 13 / K; if (near(h.r)) return 'grab'; const i = h.s.findIndex(near); if (i >= 0) return i % 2 ? 'nesw-resize' : 'nwse-resize'; }
  return hit(p[0], p[1], 5 / K) ? 'move' : 'default';
}

/* ---------- คำสั่ง ---------- */
function addPiece(id, x, y) {
  remember(); const n = items.length % 6;
  const it = { id, x: x ?? W / 2 + (n - 2.5) * 34, y: y ?? H / 2 + (n - 2.5) * 34, s: PIECES[id].k, r: 0 };
  items.push(it); sel = [it]; changed();
}
function layer(how) {
  if (!sel.length) return; remember();
  const S = new Set(sel);
  if (how === 'front') items = [...items.filter(i => !S.has(i)), ...items.filter(i => S.has(i))];
  if (how === 'back') items = [...items.filter(i => S.has(i)), ...items.filter(i => !S.has(i))];
  if (how === 'up') for (let i = items.length - 2; i >= 0; i--) if (S.has(items[i]) && !S.has(items[i + 1])) [items[i], items[i + 1]] = [items[i + 1], items[i]];
  if (how === 'down') for (let i = 1; i < items.length; i++) if (S.has(items[i]) && !S.has(items[i - 1])) [items[i], items[i - 1]] = [items[i - 1], items[i]];
  changed();
}
function remove() { if (!sel.length) return; remember(); items = items.filter(i => !sel.includes(i)); sel = []; changed(); }
function copy() { if (!sel.length) return; remember(); sel = sel.map(i => ({ ...i, x: Math.min(W, i.x + 40), y: Math.min(H, i.y + 40) })); items.push(...sel); changed(); }
const TOOLS = [
  ['front', 'To front', 'Bring to front', '<path d="M4 14h7M4 14V5h9v4"/><rect class="f" x="10" y="10" width="11" height="11"/>', () => layer('front'), 1],
  ['back', 'To back', 'Send to back', '<rect class="f" x="3" y="3" width="11" height="11"/><rect x="10" y="10" width="11" height="11" style="fill:var(--paper)"/>', () => layer('back'), 1],
  ['up', 'Up 1', 'Bring forward', '<path d="M12 20V5M6 11l6-6 6 6"/>', () => layer('up'), 1],
  ['down', 'Down 1', 'Send backward', '<path d="M12 4v15M6 13l6 6 6-6"/>', () => layer('down'), 1],
  ['copy', 'Copy', 'Duplicate', '<rect x="4" y="4" width="12" height="12"/><path d="M20 9v11H9M12.500 7.500v5M10 10h5"/>', copy, 1],
  ['del', 'Delete', 'Delete', '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', remove, 1],
  ['multi', 'Multi', 'Multi-select', '<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M8 12l3 3 5-6"/>', () => { multi = !multi; refresh(); }],
  ['all', 'All', 'Select all', '<rect x="3" y="3" width="18" height="18" stroke-dasharray="4 3"/><rect class="f" x="8" y="8" width="8" height="8"/>', () => { sel = [...items]; refresh(); }],
  ['undo', 'Undo', 'Undo', '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 010 11h-3"/>', () => travel(undo, redo)],
  ['redo', 'Redo', 'Redo', '<path d="M16 5l5 5-5 5M21 10H10a6 6 0 000 11h3"/>', () => travel(redo, undo)],
  ['clear', 'Clear', 'Clear tray', '<path d="M5 12a7 7 0 107-7H8M11 1L7 5l4 4"/>', () => items.length && $('clearDlg').showModal()],
];
for (const [id, th, en, svg, fn] of TOOLS) {
  const b = el('button'); b.id = 't-' + id; b.type = 'button'; b.title = en; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>`; b.append(el('span', '', th)); b.onclick = fn; $('tools').append(b);
}
$('clearGo').onclick = () => { remember(); items = []; sel = []; $('clearDlg').close(); changed(); };
document.addEventListener('keydown', e => {
  if ($('work').hidden || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), d = e.shiftKey ? 20 : 4;
  const mv = { arrowleft: [-d, 0], arrowright: [d, 0], arrowup: [0, -d], arrowdown: [0, d] }[k];
  if (c && k === 'z') travel(...(e.shiftKey ? [redo, undo] : [undo, redo]));
  else if (c && k === 'y') travel(redo, undo);
  else if (c && k === 'd') copy();
  else if (c && k === 'a') { sel = [...items]; refresh(); }
  else if (c) return;
  else if (k === 'delete' || k === 'backspace') remove();
  else if (k === 'escape') { sel = []; refresh(); }
  else if (k === ']') layer('front'); else if (k === '[') layer('back');
  else if (mv && sel.length && !e.target.closest('.lib')) { remember(); for (const i of sel) { i.x += mv[0]; i.y += mv[1]; } changed(); }
  else return;
  e.preventDefault();
});

/* ---------- คลังชิ้นส่วน ---------- */
function buildLibrary() {
  let skipClick = false;
  LIB.forEach((s, n) => {
    const h = el('h2'), b = el('button', 'cat'), t = el('div', 'tiles'); b.type = 'button';
    b.append(el('span', '', s.t), s.count = el('i')); t.id = 'lib-' + s.k; b.setAttribute('aria-controls', t.id);
    s.open = o => { t.hidden = !o; b.setAttribute('aria-expanded', o); };
    b.onclick = () => { const o = t.hidden; LIB.forEach(q => q.open(false)); s.open(o); if (o) b.scrollIntoView({ block: 'nearest' }); };
    const ids = Object.keys(PIECES).filter(id => PIECES[id].g === s.k).sort((a, b) => a - b);
    s.total = ids.length;
    for (const id of ids) {
      const p = PIECES[id], q = el('button', 'tile'), im = el('img'); q.type = 'button'; q.dataset.id = id; q.title = `${id} ${p.n}`;
      im.src = p.src; im.alt = ''; im.draggable = false; q.append(im, el('span', '', p.n));
      let st = null, gh = null;
      const end = e => { if (gh) { gh.remove(); gh = null; skipClick = true; setTimeout(() => skipClick = false, 50);
          const r = cv.getBoundingClientRect(); if (e.type === 'pointerup' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) addPiece(id, ...pos(e)); } st = null; };
      q.addEventListener('pointerdown', e => { if (!e.button) st = [e.clientX, e.clientY]; });
      q.addEventListener('pointermove', e => {
        if (!st) return;
        if (!gh && Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 8) { try { q.setPointerCapture(e.pointerId); } catch {} gh = el('img', 'ghost'); gh.src = p.src; const f = p.k * K; gh.style.cssText = `width:${p.w * f}px;max-width:none;max-height:none`; document.body.append(gh); }
        if (gh) { gh.style.left = e.clientX + 'px'; gh.style.top = e.clientY + 'px'; }
      });
      q.addEventListener('pointerup', end); q.addEventListener('pointercancel', end);
      q.onclick = () => { if (!skipClick) addPiece(id); };
      t.append(q);
    }
    h.append(b); $('lib').append(h, t); s.open(n === 0);
  });
}
function refresh() {
  for (const [id, , , , , need] of TOOLS) if (need) $('t-' + id).disabled = !sel.length;
  $('t-undo').disabled = !undo.length; $('t-redo').disabled = !redo.length; $('t-all').disabled = $('t-clear').disabled = !items.length;
  $('t-multi').setAttribute('aria-pressed', multi);
  for (const s of LIB) { const n = items.filter(i => PIECES[i.id].g === s.k).length; s.count.textContent = n || ''; s.count.className = n ? 'on' : ''; s.count.title = n ? `${n} on the tray` : ''; }
  $('empty').hidden = items.length > 0; draw();
}

/* ---------- ตรวจคำตอบ ---------- */
function chamberAt(list, x, y) {              // ห้องล่างที่ใกล้จุดนี้ที่สุด
  let best = null, bd = 70;
  for (const it of list) {
    const p = PIECES[it.id]; if (p.g !== 'ven') continue;
    const [u, v] = toLocal(it, x, y);
    const zones = { '21':[['RV',0,.24],['LV',.24,1]], '22':[['LV',0,.76],['RV',.76,1]], '23':[['RV',0,.48],['LV',.48,1]], '24':[['RV',0,1]] }[it.id]
      || [[['13','14','15','16'].includes(it.id) ? 'RV' : 'LV', 0, 1]];
    for (const [c, a, b] of zones) {
      const ox = Math.max(a * p.w - u, 0, u - b * p.w), oy = Math.max(-v - 40, 0, v - p.h), d = Math.hypot(ox, oy) * it.s;
      if (d < bd) { bd = d; best = c; }
    }
  }
  return best;
}
function apex(at, vs) {                       // ทิศ apex = แนวจากกลาง atria ไปกลาง ventricles, เอียงเกิน 8 องศาถือว่าชี้ซ้าย/ขวา
  if (!at.length || !vs.length) return null;
  const mid = l => [l.reduce((s, i) => s + i.x, 0) / l.length, l.reduce((s, i) => s + i.y, 0) / l.length], [ax, ay] = mid(at), [vx, vy] = mid(vs);
  const deg = Math.atan2(vx - ax, vy - ay) / RAD;    // บวก = ไปทางขวาของจอ = ซ้ายของผู้ป่วย
  return deg > 8 ? 'levocardia' : deg < -8 ? 'dextrocardia' : 'mesocardia';
}
function grade(c, list) {
  const canon = id => SAME[id] || id, out = {}, okFor = w => [w, ...((c.alt || {})[w] || [])], spare = (c.opt || []).map(canon);
  for (const s of SEGS) {
    const want = c.use.filter(i => PIECES[i].g === s.k).map(canon), extra = [];
    for (const it of list) if (PIECES[it.id].g === s.k) { const i = want.findIndex(w => okFor(w).includes(canon(it.id))); if (i >= 0) want.splice(i, 1); else if (!spare.includes(canon(it.id))) extra.push(PIECES[it.id].n); }
    const m = [];
    if (extra.length) m.push('Wrong or extra: ' + [...new Set(extra)].join(', '));
    if (want.length) m.push(`${want.length} ${want.length > 1 ? 'pieces' : 'piece'} missing`);
    out[s.k] = m;
  }
  const root = (ids, want, seg, name) => {
    if (!want) return;
    const it = list.find(i => ids.includes(i.id)); if (!it) return out[seg].push(`The ${name} is not on the tray yet`);
    const ch = chamberAt(list, ...toWorld(it, ...PIECES[it.id].pin));
    if (!ch) out[seg].push(`The ${name} root is not connected to a ventricle`);
    else if (want !== 'any' && ch !== want) out[seg].push(`The ${name} root is on the wrong ventricle (now on ${ch})`);
  };
  root(['35','36','37'], c.ao, 'va', 'aorta'); root(['32','33'], c.pa, 'va', 'PA');
  if (c.rel === 'd') {
    const x = ids => { const i = list.find(q => ids.includes(q.id)); return i && toWorld(i, ...PIECES[i.id].pin)[0]; }, a = x(['35','36','37']), p = x(['32','33']);
    if (a >= p) out.va.push('For d-relation, the aortic root sits to the right of the PA root');
  }
  const at = list.filter(i => PIECES[i.id].g === 'atr'), vs = list.filter(i => PIECES[i.id].g === 'ven');
  if (at.length < 2 || !vs.length) out.av.push('Place both atria and the ventricles first');
  else if (!c.av && !vs.some(i => c.use.some(w => okFor(w).includes(i.id)))) out.av.push('The ventricle piece does not match this AV relation');
  for (const it of vs.length ? at : []) {
    const p = PIECES[it.id], a = p.n.slice(0, 2), ch = chamberAt(list, ...toWorld(it, p.w / 2, p.h + 15));
    if (!ch) out.av.push(`${a} is not connected to a ventricle`); else if (c.av && ch !== c.av[a]) out.av.push(`${a} is on the wrong ventricle (now on ${ch})`);
  }
  const now = apex(at, vs), need = c.s.pos.toLowerCase();
  if (!now) out.pos.push('Place the atria and ventricles first');
  else if (now !== need) out.pos.push({ levocardia: "The apex now points to the patient's left", dextrocardia: "The apex now points to the patient's right", mesocardia: 'The apex now points straight down' }[now]);
  for (const k of c.free || []) out[k] = [];
  return out;
}
function clearMarks() {
  if (!checked) return; checked = false; $('score').textContent = '';
  for (const d of document.querySelectorAll('.seg')) { d.classList.remove('ok', 'no'); d.querySelector('em')?.remove(); }
}
$('check').onclick = () => {
  clearMarks(); checked = true; const c = CASES[mode - 1], r = grade(c, items), S = scored(c); let ok = 0;
  for (const s of S) { const m = r[s.k], d = $('seg-' + s.k); d.classList.add(m.length ? 'no' : 'ok'); d.append(el('em', '', m.length ? m.join(' · ') : 'Correct')); if (!m.length) ok++; }
  $('score').textContent = ok === S.length ? 'All segments correct. Compare your diagnosis with the answer.' : `${ok} of ${S.length} segments correct`;
  if (ok === S.length) { const d = store.get('done2') || []; if (!d.includes(mode)) store.set('done2', [...d, mode]); }
  $('notes').classList.remove('folded'); foldLabel();
};
$('answer').onclick = () => {
  const c = CASES[mode - 1]; $('ansTitle').textContent = `${questName(mode)} answer`; $('ansDx').textContent = c.dx;
  const a = $('ansCv'); a.width = 1440; a.height = 1440 * H / W; drawTray(a.getContext('2d'), 1440, solution(c));
  const n = QUESTS[(QUESTS.findIndex(q => q.id === mode) + 1) % QUESTS.length].id; $('next').href = '#quest-' + n; $('next').onclick = () => $('ansDlg').close();
  $('ansDlg').showModal();
};

/* ---------- รายละเอียด segment ---------- */
function buildFields() {
  const f = $('fields'); f.textContent = '';
  const field = (k, t, opt) => {
    const l = el('label', k === 'dx' ? 'dx' : ''), i = el('input'); i.id = 'n-' + k; i.value = notes[k] || ''; i.autocomplete = 'off';
    i.oninput = () => { notes[k] = i.value; persist(); notesBtn(); }; l.append(el('b', '', t), i);
    if (opt) { const d = el('datalist'); d.id = 'dl-' + k; opt.forEach(o => { const q = el('option'); q.value = o; d.append(q); }); i.setAttribute('list', d.id); l.append(d); }
    f.append(l);
  };
  if (mode === 'create') { for (const s of SEGS) field(s.k, s.t, s.opt); field('dx', 'Diagnosis'); }
  else {
    for (const s of SEGS) { const d = el('div', 'seg'); d.id = 'seg-' + s.k; d.append(el('b', '', s.t)); if (s.k === 'pos') d.append(el('small', '', 'Point the apex to the correct angle')); d.append(el('span', '', CASES[mode - 1].s[s.k])); f.append(d); }
    field('dx', 'Your diagnosis');
  }
  notesBtn();
}
const notesBtn = () => { $('clearNotes').hidden = mode !== 'create'; $('clearNotes').disabled = !Object.values(notes).some(Boolean); };
$('clearNotes').onclick = () => $('clearNotesDlg').showModal();
$('clearNotesGo').onclick = () => { notes = {}; persist(); $('clearNotesDlg').close(); buildFields(); };
const foldLabel = () => { const o = !$('notes').classList.contains('folded'); $('fold').textContent = o ? 'Hide' : 'Show'; $('fold').setAttribute('aria-expanded', o); };
$('fold').onclick = () => { $('notes').classList.toggle('folded'); foldLabel(); };

/* ---------- บันทึกรูป ---------- */
function wrap(g, text, w) {
  const out = []; let line = '';
  const parts = !/[\u0E00-\u0E7F]/.test(text) ? text.match(/\S+\s*|\s+/g) || [] : window.Intl?.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(s => s.segment) : [...text];
  for (let p of parts) {
    if (line && g.measureText(line + p).width > w) { out.push(line); line = p.trimStart(); } else line += p;
    while (g.measureText(line).width > w && line.length > 1) { let n = line.length - 1; while (n > 1 && g.measureText(line.slice(0, n)).width > w) n--; out.push(line.slice(0, n)); line = line.slice(n); }
  }
  if (line.trim()) out.push(line); return out;
}
function compose(withNotes) {
  const c = el('canvas'), M = 40, top = 110, cols = 3, cw = (W - 80) / cols, g = c.getContext('2d');
  const rows = []; let nh = 0, dxLines = [];
  if (withNotes) {
    const all = SEGS.map(s => [s.t, mode === 'create' ? notes[s.k] : CASES[mode - 1].s[s.k]]);
    g.font = `400 27px ${FONT}`;
    const cells = all.map(([t, v]) => [t, v ? wrap(g, v, cw - 50) : ['-']]);
    for (let i = 0; i < cells.length; i += cols) { const r = cells.slice(i, i + cols), h = 62 + Math.max(...r.map(q => q[1].length)) * 38; rows.push([r, h]); nh += h; }
    g.font = `700 42px ${FONT}`; dxLines = wrap(g, notes.dx || '-', W - 80); nh += 50 + 70 + dxLines.length * 56;
  }
  c.width = W + M * 2; c.height = top + H + nh + M + 62;   // 62 = ที่ว่างสำหรับเครดิต
  g.fillStyle = '#d8bb8d'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#7d2a1e'; g.font = `700 46px ${FONT}`; g.textBaseline = 'middle'; g.fillText('iHeartQuest', M, top / 2 + 4);
  g.fillStyle = '#33241a'; g.font = `700 32px ${FONT}`; g.textAlign = 'right'; g.fillText(mode === 'create' ? 'My own heart' : questName(mode), W + M, top / 2 + 4); g.textAlign = 'left';
  const t = el('canvas'); t.width = W; t.height = H; drawTray(t.getContext('2d'), W, items);
  g.save(); g.shadowColor = 'rgba(58,32,12,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.drawImage(t, M, top);
  if (withNotes) { g.fillStyle = '#fbf4e4'; g.fillRect(M, top + H + 20, W, nh - 20); }
  g.restore(); g.textBaseline = 'alphabetic';
  let y = top + H + 40;
  for (const [r, h] of rows) {
    r.forEach(([s, lines], i) => { const x = M + 40 + i * cw; g.fillStyle = '#2f3f6e'; g.font = `700 27px ${FONT}`; g.fillText(s, x, y + 34); g.fillStyle = '#33241a'; g.font = `400 27px ${FONT}`; lines.forEach((l, n) => g.fillText(l, x, y + 72 + n * 38)); });
    y += h;
  }
  if (withNotes) { const x = M + 40; g.fillStyle = '#c9dce6'; g.fillRect(x, y + 4, W - 80, 3); g.fillStyle = '#7d2a1e'; g.font = `700 30px ${FONT}`; g.fillText(mode === 'create' ? 'Diagnosis' : 'My diagnosis', x, y + 50); g.fillStyle = '#33241a'; g.font = `700 42px ${FONT}`; dxLines.forEach((l, n) => g.fillText(l, x, y + 104 + n * 56)); }
  g.fillStyle = '#5a4330'; g.font = `400 22px ${FONT}`; g.textAlign = 'center'; const by = c.height - 56;
  g.fillText('Created by Chayamon Suwansumrit, M.D., Founder of Ped in a Page', c.width / 2, by);
  g.fillText('Department of Pediatrics, Faculty of Medicine, Naresuan University, Thailand', c.width / 2, by + 30);
  return c;
}
let blob = null;
async function preview() {
  const b = await new Promise(r => compose($('withNotes').checked).toBlob(r, 'image/png')); blob = b;
  const i = $('savePic'); if (i.src) URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b);
}
$('save').onclick = async () => { $('saveMsg').textContent = ''; await preview(); $('saveDlg').showModal(); };
$('withNotes').onchange = preview;
$('saveGo').onclick = async () => {
  const d = new Date(), z = n => String(n).padStart(2, '0');
  const filename = `iHeartQuest-${mode === 'create' ? 'my-heart' : questName(mode).toLowerCase().replaceAll(' ', '-')}-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.png`;
  const say = t => $('saveMsg').textContent = t;
  if (window.claude?.use) {                   // เปิดผ่าน claude.ai
    const dl = await window.claude.use('downloads');
    if (!dl) return say('This page cannot download files here. Right-click or press and hold the picture above to save it.');
    try { await dl.save({ filename, data: blob }); say('Saved'); } catch { say('Not saved. Try again, or press and hold the picture above to save it.'); }
  } else { const a = el('a'); a.href = $('savePic').src; a.download = filename; document.body.append(a); a.click(); a.remove(); say('Sent to your downloads folder'); }
};
$('about').onclick = () => { $('aboutDlg').showModal(); $('aboutDlg').scrollTop = 0; };
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();

/* ---------- หน้าแรก + รายการโจทย์ ---------- */
function kraftBackground() {
  const c = el('canvas'), n = 1000, g = c.getContext('2d'); c.width = c.height = n;
  g.fillStyle = '#d8bb8d'; g.fillRect(0, 0, n, n);
  const spots = [['06',120,150,.9,10],['36',430,170,.55,35],['17',800,140,.75,20],['32',160,480,.55,-20],['09',520,520,.7,-35],['30',860,520,.6,25],['07',140,830,.6,15],['24',500,860,.5,-160],['37',800,850,.5,60],['04',330,680,.7,-40]];
  for (const [id, x, y, s, r] of spots) {
    const p = PIECES[id], t = el('canvas'); t.width = p.w; t.height = p.h; const q = t.getContext('2d');
    q.drawImage(p.img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#c9a877'; q.fillRect(0, 0, p.w, p.h);
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { g.save(); g.translate(x + dx, y + dy); g.rotate(r * RAD); g.scale(s, s); g.drawImage(t, -p.w / 2, -p.h / 2); g.restore(); }
  }
  g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, n, n);
  c.toBlob(b => document.body.style.background = `#d8bb8d url(${URL.createObjectURL(b)}) 0 0/760px`);
}
/* หัวใจหน้าแรก: แต่ละชิ้นโยกรอบจุดยึดของตัวเอง + ทั้งดวงเต้นตุบ-ตุบ แตะแล้วดิ้นแรงขึ้น */
function drawHero() {
  const c = $('heroArt'), g = c.getContext('2d'); c.width = 1100; c.height = 1254;
  const OX = -330, OY = 40, CX = 900, CY = 660;
  const parts = solution(HERO).map((it, n) => {
    const p = PIECES[it.id], q = corners(it), xs = q.map(a => a[0]), ys = q.map(a => a[1]), pad = 26;
    const x = Math.min(...xs) - pad, y = Math.min(...ys) - pad, s = el('canvas');   // วาดเงาเก็บไว้ครั้งเดียว ให้ลื่นบนมือถือ
    s.width = Math.ceil(Math.max(...xs) - x + pad); s.height = Math.ceil(Math.max(...ys) - y + pad);
    drawItem(s.getContext('2d'), { ...it, x: it.x - x, y: it.y - y }, 1);
    const room = p.g === 'atr' || p.g === 'ven' || p.g === 'sh';
    const piv = it.id === '30' ? [612, 560] : it.id === '27' ? [725, 380] : it.id === '44' ? [1195, 470] : it.id === '45' ? [605, 440] : p.pin ? toWorld(it, ...p.pin) : [it.x, it.y];
    return { s, x, y, piv, amp: (room ? 1.1 : p.g === 'pv' ? 5 : 2.2) * RAD, w: 2.1 + n * .37 % 1.3, ph: n * 1.9, beat: room ? .03 : .012 };
  });
  let kick = -9, last = 0, seen = true;
  const bump = (t, at) => Math.exp(-(((t - at) / .075) ** 2));
  function frame(t) {
    const b = t % 1.15, pulse = bump(b, .15) + .6 * bump(b, .42), fun = 1 + 3 * Math.exp(-(t - kick) * 2.2) * (t >= kick);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      const z = 1 + p.beat * pulse, r = p.amp * (Math.sin(t * p.w + p.ph) + (fun - 1) * Math.sin((t - kick) * 16 + p.ph * (t - kick)));
      g.setTransform(1, 0, 0, 1, OX, OY);
      g.translate(CX, CY); g.scale(z, z); g.translate(-CX, -CY);
      g.translate(...p.piv); g.rotate(r); g.translate(-p.piv[0], -p.piv[1]);
      g.drawImage(p.s, p.x, p.y);
    }
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tick = ms => { requestAnimationFrame(tick); if (calm.matches || !seen || $('home').hidden || ms - last < 30) return; last = ms; frame(ms / 1000); };
  const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }); io.observe(c);
  c.onclick = () => { kick = performance.now() / 1000; };
  frame(0); requestAnimationFrame(tick);
}
function buildQuests() {
  $('questList').replaceChildren(...LEVELS.flatMap(lv => {
    const w = el('div', 'cases');
    for (const q of QUESTS) if (q.lv === lv) { const a = el('a', 'case', 'Quest ' + q.n); a.href = '#quest-' + q.id; w.append(a); }
    return [el('h2', '', lv), w];
  }));
}
$('random').onclick = () => { const done = store.get('done2') || [], all = QUESTS.map(q => q.id), left = all.filter(i => !done.includes(i)), p = left.length ? left : all; location.hash = 'quest-' + p[Math.floor(Math.random() * p.length)]; };

/* ---------- หน้า Learn: การ์ดเปิดทีละใบ วาดภาพประกอบตอนเปิดครั้งแรก ---------- */
function figure([cap, use, at = {}, view]) {
  const L = solution({ use, at }), q = L.flatMap(corners), xs = q.map(a => a[0]), ys = q.map(a => a[1]), pad = 24;
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
  const [x, y, w, h] = view || [x0, y0, Math.max(...xs) - x0 + pad, Math.max(...ys) - y0 + pad];
  const c = el('canvas'), g = c.getContext('2d'); c.width = 560; c.height = 460;
  const k = Math.min(c.width / w, c.height / h, view ? 9 : 1.1), ox = (c.width / k - w) / 2 - x, oy = (c.height / k - h) / 2 - y;
  for (const i of L) drawItem(g, { ...i, x: i.x + ox, y: i.y + oy }, k);
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', cap);
  const f = el('figure'); f.append(c, el('figcaption', '', cap)); return f;
}
function setupLearn() {
  const cards = [...document.querySelectorAll('#lessons .card')];
  for (const d of cards) {
    const L = LEARN[d.dataset.n]; d.querySelector('summary img').src = PIECES[L.icon].src;
    d.ontoggle = () => {
      if (!d.open) return;
      const box = d.querySelector('.figs'); if (!box.children.length) box.append(...L.figs.map(figure));
      for (const o of cards) if (o !== d) o.open = false;
      d.scrollIntoView({ block: 'start' });
    };
  }
}

function route() {
  const h = location.hash.slice(1), q = +(/^quest-(\d+)$/.exec(h) || [])[1], work = h === 'create' || QUESTS.some(x => x.id === q);
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  $('home').hidden = work || h === 'quest' || h === 'learn'; $('learn').hidden = h !== 'learn'; $('quests').hidden = h !== 'quest'; $('work').hidden = !work; $('foot').hidden = work;
  if (h === 'quest') buildQuests();
  if (work) {
    mode = q || 'create'; const d = store.get(key()) || {};
    items = (d.items || []).filter(i => PIECES[i.id]); notes = d.notes || {}; sel = []; undo = []; redo = []; multi = false; checked = false;
    $('workTitle').textContent = q ? questName(q) : 'Create my own heart'; $('workTitle').className = q ? '' : 'blue'; $('back').href = q ? '#quest' : '#home';
    $('notesTitle').textContent = q ? 'Build this heart' : 'Segment details'; $('qbtns').hidden = !q; $('notes').classList.toggle('quest', !!q); $('score').textContent = '';
    buildFields(); refresh(); fit();
  }
  scrollTo(0, 0);
}
async function start(d) {
  $('logo').src = ASSETS.logo;
  try { await Promise.all([document.fonts.load(`700 32px Mali`, 'AVก'), document.fonts.load(`400 27px Mali`, 'AVก')]); } catch {}
  await loadPieces(); kraftBackground(); drawHero(); buildLibrary(); setupLearn();
  if (d && d.save) { mode = d.mode; store.set(key(), d.save); if (!location.hash) location.hash = mode === 'create' ? 'create' : 'quest-' + mode; }
  addEventListener('hashchange', route); route();
  const ro = new ResizeObserver(fit); ro.observe($('stage'));
  window.claude?.hot?.snapshot?.(() => $('work').hidden ? {} : { mode, save: { items, notes } });
  /*TEST*/
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start({});
}
