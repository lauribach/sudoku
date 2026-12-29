{
const S = Sudoku, $ = id => document.getElementById(id);
const bit = d => 1 << (d - 1);
const COLORS = ['#b8432f', '#b85a00', '#8a6a00', '#3d7a2a', '#00776b', '#0b6fa8', '#3451c6', '#7440b4', '#a52a72'];

/* ---------- Saving: UserDefaults in the iPhone app, localStorage in Safari ---------- */
const native = window.webkit?.messageHandlers?.save;
let data = {};
try { data = native ? (window.nativeSave || {}) : JSON.parse(localStorage.getItem('sudoku-nine') || '{}'); } catch {}
data = { game: null, stats: {}, next: {}, ...data };
data.settings = { mistakes: true, tidy: false, all9: false, ...data.settings };
function save() {
  const text = JSON.stringify(data);
  try { native ? native.postMessage(text) : localStorage.setItem('sudoku-nine', text); } catch {}
}

/* ---------- State ---------- */
let g = data.game;          // { level, start[81], sol[81], vals[81], marks[81], filled, secs, hints }
let sel = -1, lock = 0, pen = false, history = [], step = null;

function newGame(level) {
  const bank = PUZZLES[level - 1], n = data.next[level] ?? Math.floor(Math.random() * bank.length);
  data.next[level] = (n + 1) % bank.length;
  const start = S.shuffle([...bank[n]].map(Number));
  g = data.game = { level, start: [...start], sol: [...S.solve(start).vals], vals: [...start], marks: Array(81).fill(0), filled: false, secs: 0, hints: 0 };
  openGame();
}
function openGame() {
  sel = -1; lock = 0; pen = g.filled; history = []; step = null;
  $('home').hidden = true; $('play').hidden = false;
  $('title').textContent = `Level ${g.level}: ${S.LEVELS[g.level - 1].name}`;
  save(); draw();
}
function goHome() { save(); $('play').hidden = true; $('home').hidden = false; drawHome(); }

/* ---------- Moves ---------- */
const remember = () => { history.push([[...g.vals], [...g.marks], g.filled]); if (history.length > 500) history.shift(); };
const changed = () => { save(); draw(); if (g.vals.every((v, i) => v === g.sol[i])) finish(); };

function enter(c, d) {
  if (g.start[c]) return;
  if (pen) {
    if (g.vals[c]) return;
    remember(); g.marks[c] ^= bit(d);
  } else {
    remember();
    g.vals[c] = g.vals[c] === d ? 0 : d;
    if (g.vals[c] && data.settings.tidy) for (const p of S.PEERS[c]) g.marks[p] &= ~bit(d);
  }
  changed();
}
function fillMarks() {
  const again = g.filled, k = S.candidates(g.vals);
  remember();
  for (let c = 0; c < 81; c++) if (!g.vals[c]) g.marks[c] = data.settings.all9 ? 511 : k[c];
  g.filled = true; pen = true;
  toast(again ? 'Marks filled again. Undo brings back the old ones.' : 'All marks added. Now remove the ones that cannot be right.');
  changed();
}
function erase() {
  if (sel < 0 || g.start[sel] || !(g.vals[sel] || g.marks[sel])) return;
  remember();
  if (g.vals[sel]) g.vals[sel] = 0; else g.marks[sel] = 0;
  changed();
}
function undo() {
  const h = history.pop();
  if (!h) return toast('Nothing to undo');
  [g.vals, g.marks, g.filled] = h; save(); draw();
}

/* ---------- Hints: checks for errors first, then asks the engine for the easiest next step ---------- */
function findHint() {
  const wrong = [...Array(81).keys()].filter(c => g.vals[c] && g.vals[c] !== g.sol[c]);
  if (wrong.length) return { tech: 'Something is wrong', text: `${wrong.map(S.cellName).join(', ')} ${wrong.length > 1 ? 'do' : 'does'} not have the right digit.`, cells: [], units: [], elim: [], wrong, go: 'Clear it',
    run() { for (const c of wrong) g.vals[c] = 0; } };
  const k = S.candidates(g.vals);
  if (g.filled) {
    const lost = [], stale = [];
    for (let c = 0; c < 81; c++) if (!g.vals[c] && g.marks[c]) {
      if (!(g.marks[c] & bit(g.sol[c]))) lost.push(c);
      const old = g.marks[c] & ~k[c];
      if (old) stale.push([c, old]);
    }
    if (lost.length) return { tech: 'A needed mark is missing', text: `The right digit was removed from ${lost.map(S.cellName).join(', ')}.`, cells: lost, units: [], elim: [], go: 'Put marks back',
      run() { for (const c of lost) g.marks[c] = k[c]; } };
    if (stale.length) return { tech: 'Marks to remove first', text: 'The red marks already appear as a placed digit in the same row, column or box.', cells: [], units: [], elim: stale, go: 'Remove them',
      run() { for (const [c, m] of stale) g.marks[c] &= ~m; } };
    for (let c = 0; c < 81; c++) if (g.marks[c]) k[c] &= g.marks[c];
  }
  const s = S.nextStep(g.vals, k);
  if (!s) return null;
  s.go = s.place ? `Place ${s.place[1]}` : g.filled ? 'Remove marks' : 'Fill and remove';
  s.run = () => {
    if (s.place) {
      const [c, d] = s.place; g.vals[c] = d;
      if (data.settings.tidy) for (const p of S.PEERS[c]) g.marks[p] &= ~bit(d);
    } else {
      if (!g.filled) { for (let c = 0; c < 81; c++) if (!g.vals[c]) g.marks[c] = k[c]; g.filled = pen = true; }
      for (const [c, m] of s.elim) { if (!g.marks[c]) g.marks[c] = k[c]; g.marks[c] &= ~m; }
    }
  };
  return s;
}
function showHint() {
  step = findHint();
  if (!step) return toast('No further step found');
  g.hints++; sel = -1; lock = 0;
  $('hintBox').querySelector('h3').textContent = step.tech;
  $('hintBox').querySelector('p').textContent = step.text;
  $('hintGo').textContent = step.go;
  save(); draw();
}

/* ---------- Drawing ---------- */
function makeBoard(el) {
  el.innerHTML = Array(81).fill(`<div class="cell"><b></b><span class="marks">${[1,2,3,4,5,6,7,8,9].map(d => `<i>${d}</i>`).join('')}</span></div>`).join('');
  return [...el.children].map(cell => ({ cell, num: cell.firstChild, box: cell.lastChild, marks: [...cell.lastChild.children] }));
}
function paint(cells, vals, marks, o) { // o: { start, step, sel, focus, bad }
  const s = o.step, cut = new Map(s?.elim), units = new Set((s?.units || []).flatMap(u => S.UNITS[u]));
  cells.forEach(({ cell, num, box, marks: is }, c) => {
    const v = vals[c], key = s?.cells.includes(c), out = cut.get(c) || 0;
    let cls = 'cell' + (o.start[c] ? ' given' : '');
    if (s) cls += out ? ' cut' : key ? ' key' : units.has(c) ? ' unit' : '';
    else if (c === o.sel) cls += ' sel';
    else if (o.focus && v === o.focus) cls += ' same';
    else if (o.sel >= 0 && S.SEES[o.sel][c]) cls += ' near';
    if (o.bad?.(c)) cls += ' bad';
    cell.className = cls;
    num.textContent = v || ''; num.style.fontWeight = 'inherit';
    box.hidden = !!v;
    if (!v) is.forEach((i, x) => {
      const b = 1 << x;
      i.className = (marks[c] & b ? 'on' : '') + (out & b ? ' out' : '') + ((s ? key && s.mask & b : o.focus === x + 1) ? ' hot' : '');
    });
  });
}
const board = makeBoard($('board'));
const clockText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function draw() {
  let marks = g.marks;
  if (step && !g.filled) { // show the marks that the hint talks about
    const k = S.candidates(g.vals);
    marks = g.marks.map((m, c) => m | (step.cells.includes(c) || step.elim.some(e => e[0] === c) ? k[c] : 0));
  }
  const focus = lock || (sel >= 0 ? g.vals[sel] : 0);
  paint(board, g.vals, marks, { start: g.start, step, sel, focus,
    bad: c => step?.wrong?.includes(c) || (data.settings.mistakes && g.vals[c] && g.vals[c] !== g.sol[c]) });
  $('pencil').setAttribute('aria-pressed', pen);
  $('undo').style.opacity = history.length ? 1 : .4;
  $('pad').className = pen ? 'pen' : '';
  [...$('pad').children].forEach((b, i) => {
    const left = 9 - g.vals.filter(v => v === i + 1).length;
    b.className = (lock === i + 1 ? 'lock' : '') + (left <= 0 ? ' done' : '');
    b.lastChild.textContent = Math.max(left, 0);
  });
  $('controls').hidden = !!step; $('hintBox').hidden = !step;
  $('clock').textContent = clockText(g.secs);
}
function drawHome() {
  const r = $('resume');
  r.hidden = !g;
  if (g) r.textContent = `Continue level ${g.level}, ${clockText(g.secs)}`;
  $('levels').innerHTML = S.LEVELS.map((l, i) => {
    const s = data.stats[i + 1];
    return `<button class="pencil" data-level="${i + 1}" style="--c:${COLORS[i]};width:${76 + i * 3}%">
      <span class="end">${i + 1}</span><span class="tin"></span>
      <span class="body"><b>${l.name}</b><small>${s ? `${s.solved} solved, best ${clockText(s.best)}` : 'Not solved yet'}</small></span>
      <svg viewBox="0 0 44 58" preserveAspectRatio="none"><path d="M0 0L44 29L0 58z" fill="#ecc592"/><path d="M0 40L44 29L0 58z" fill="#c99a62"/><path d="M29 19.1L44 29L29 38.9z" fill="${COLORS[i]}"/></svg>
    </button>`;
  }).join('');
}

/* ---------- Sheets ---------- */
const openSheet = html => { $('card').innerHTML = html; $('sheet').hidden = false; $('card').scrollTop = 0; };
const closeSheet = () => { $('sheet').hidden = true; };
let toastTimer;
function toast(text) { const t = $('toast'); t.textContent = text; t.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 2600); }

function example(level) { // a real position from the bank where this technique is the next step
  for (const p of PUZZLES[level - 1]) {
    const vals = Uint8Array.from([...p], Number), start = Uint8Array.from(vals), k = S.candidates(vals);
    for (let s; (s = S.nextStep(vals, k)); S.apply(vals, k, s)) if (s.level === level) return { vals, k, s, start };
  }
}
function levelSheet(level) {
  const l = S.LEVELS[level - 1], e = example(level);
  openSheet(`<h2>Level ${level}: ${l.name}</h2><p>${l.about}</p><div class="mini"></div><p><b>Example.</b> ${e.s.text}</p>
    <div class="row"><button class="plain" data-do="close">Close</button><button class="main" data-do="new" data-level="${level}">New puzzle</button></div>`);
  paint(makeBoard($('card').querySelector('.mini')), e.vals, e.k, { start: e.start, step: e.s, sel: -1 });
}
const OPTIONS = [
  ['mistakes', 'Show mistakes', 'Wrong digits turn red'],
  ['tidy', 'Remove marks automatically', 'Placing a digit clears it from the row, column and box'],
  ['all9', 'Fill marks with all nine digits', 'Off: only digits that are still possible'],
];
function settingsSheet() {
  openSheet(`<h2>Settings</h2>${OPTIONS.map(([k, t, s]) => `<button class="opt" role="switch" aria-checked="${data.settings[k]}" data-do="opt" data-key="${k}"><span>${t}<small>${s}</small></span><span class="sw"></span></button>`).join('')}
    <p><b>Faster marks.</b> With no cell selected, tap a digit to hold it, then tap cells to add or remove it. Tap the digit again to let go.</p>
    <div class="row"><span></span><button class="main" data-do="close">Done</button></div>`);
}
function finish() {
  const { level, secs, hints } = g, old = data.stats[level], best = old ? Math.min(old.best, secs) : secs;
  data.stats[level] = { solved: (old?.solved || 0) + 1, best };
  g = data.game = null; save(); goHome();
  openSheet(`<h2>Solved</h2><p>Level ${level} in ${clockText(secs)}${hints ? `, with ${hints} hint${hints > 1 ? 's' : ''}` : ', without hints'}. Best time: ${clockText(best)}.</p>
    <div class="row"><button class="plain" data-do="new" data-level="${level}">Same level again</button>${level < 9 ? `<button class="main" data-do="level" data-level="${level + 1}">Level ${level + 1}</button>` : '<button class="main" data-do="close">Done</button>'}</div>`);
}

/* ---------- Input ---------- */
$('pad').innerHTML = [1,2,3,4,5,6,7,8,9].map(d => `<button data-d="${d}">${d}<small></small></button>`).join('');
$('board').onclick = e => {
  const c = board.findIndex(b => b.cell === e.target.closest('.cell'));
  if (c < 0 || step) return;
  if (lock) return enter(c, lock);
  sel = sel === c ? -1 : c; draw();
};
$('pad').onclick = e => {
  const d = +e.target.closest('button')?.dataset.d;
  if (!d) return;
  if (sel >= 0) return enter(sel, d);
  lock = lock === d ? 0 : d; draw();
};
$('pencil').onclick = () => { pen = !pen; draw(); };
$('fill').onclick = fillMarks; $('erase').onclick = erase; $('undo').onclick = undo; $('hint').onclick = showHint;
$('hintClose').onclick = () => { step = null; draw(); };
$('hintGo').onclick = () => { remember(); step.run(); step = null; changed(); };
$('back').onclick = goHome; $('resume').onclick = openGame; $('openSettings').onclick = settingsSheet;
$('levels').onclick = e => { const b = e.target.closest('button'); if (b) levelSheet(+b.dataset.level); };
$('sheet').onclick = e => {
  if (e.target === $('sheet')) return closeSheet();
  const b = e.target.closest('[data-do]'); if (!b) return;
  const { do: act, level, key } = b.dataset;
  if (act === 'opt') { data.settings[key] = !data.settings[key]; b.setAttribute('aria-checked', data.settings[key]); return save(); }
  closeSheet();
  if (act === 'new') newGame(+level);
  if (act === 'level') levelSheet(+level);
};
addEventListener('keydown', e => { // for testing on a computer
  if ($('play').hidden || step || !$('sheet').hidden) return;
  const move = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (move) { sel = sel < 0 ? 40 : (sel + move + 81) % 81; draw(); }
  else if (/^[1-9]$/.test(e.key) && sel >= 0) enter(sel, +e.key);
  else if (e.key === 'Backspace') erase();
  else if (e.key === 'p') { pen = !pen; draw(); }
});
setInterval(() => {
  if (!g || $('play').hidden || document.hidden || !$('sheet').hidden) return;
  $('clock').textContent = clockText(++g.secs);
  if (g.secs % 10 === 0) save();
}, 1000);
document.addEventListener('visibilitychange', () => document.hidden && save());
if (!native && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
drawHome();
}
