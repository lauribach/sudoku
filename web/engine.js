// Sudoku engine: finds the next logical step the way a person would, easiest technique first.
// A cell is 0..80 (row * 9 + column). A candidate set is a bitmask: bit 0 = digit 1 ... bit 8 = digit 9.
(function (root) {
  const LEVELS = [
    { name: 'Full House', about: 'A row, column or box with one empty cell. The missing digit goes there.' },
    { name: 'Naked Single', about: 'A cell where eight digits are ruled out, so only one is left.' },
    { name: 'Hidden Single', about: 'A digit that fits in only one cell of a row, column or box, even if that cell has other marks.' },
    { name: 'Locked Candidates', about: 'Inside a box, all places for a digit lie on one line (or the other way round). The digit can be removed from the rest of that line or box.' },
    { name: 'Pairs', about: 'Two cells that share the same two digits. Those digits belong to these cells and can be removed around them.' },
    { name: 'Triples and Quads', about: 'The same idea as pairs, with three digits in three cells or four digits in four cells.' },
    { name: 'X-Wing', about: 'A digit has exactly two places in two rows, in the same two columns. It can be removed from the rest of those columns. Also works with rows and columns swapped.' },
    { name: 'Swordfish and XY-Wing', about: 'Swordfish is an X-Wing over three lines. An XY-Wing uses three two-digit cells: whichever digit the middle one takes, one of the other two becomes Z.' },
    { name: 'XYZ-Wing', about: 'Like an XY-Wing, but the middle cell also holds Z. One of the three cells must be Z, so any cell seeing all three cannot be.' },
  ];
  const UNITS = [], PEERS = [], CELL_UNITS = [];
  for (let i = 0; i < 9; i++) UNITS.push([...Array(9)].map((_, k) => i * 9 + k));
  for (let i = 0; i < 9; i++) UNITS.push([...Array(9)].map((_, k) => k * 9 + i));
  for (let i = 0; i < 9; i++) UNITS.push([...Array(9)].map((_, k) => (Math.floor(i / 3) * 3 + Math.floor(k / 3)) * 9 + (i % 3) * 3 + (k % 3)));
  const rowOf = c => Math.floor(c / 9), colOf = c => c % 9, boxOf = c => Math.floor(c / 27) * 3 + Math.floor((c % 9) / 3);
  for (let c = 0; c < 81; c++) {
    CELL_UNITS.push([rowOf(c), 9 + colOf(c), 18 + boxOf(c)]);
    PEERS.push([...new Set(CELL_UNITS[c].flatMap(u => UNITS[u]))].filter(x => x !== c));
  }
  const SEES = PEERS.map(p => { const s = new Uint8Array(81); p.forEach(x => s[x] = 1); return s; });
  const COUNT = new Uint8Array(512);
  for (let i = 1; i < 512; i++) COUNT[i] = COUNT[i >> 1] + (i & 1);
  const digits = m => { const r = []; for (let d = 1; d < 10; d++) if (m & (1 << (d - 1))) r.push(d); return r; };
  const COMBOS = {};
  const combos = (n, k) => COMBOS[n * 10 + k] ||= (function go(start, left) {
    if (!left) return [[]];
    const out = [];
    for (let i = start; i <= n - left; i++) for (const rest of go(i + 1, left - 1)) out.push([i, ...rest]);
    return out;
  })(0, k);

  const cellName = c => `R${rowOf(c) + 1}C${colOf(c) + 1}`;
  const unitName = u => ['row', 'column', 'box'][Math.floor(u / 9)] + ' ' + (u % 9 + 1);
  const list = a => a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  function candidates(vals) {
    const cand = new Uint16Array(81);
    for (let c = 0; c < 81; c++) if (!vals[c]) {
      let m = 511;
      for (const p of PEERS[c]) if (vals[p]) m &= ~(1 << (vals[p] - 1));
      cand[c] = m;
    }
    return cand;
  }
  // elim: list of [cell, mask to remove]; returns only what is really there
  const hits = (cand, cells, mask, except) => {
    const out = [];
    for (const c of cells) if ((cand[c] & mask) && !except.includes(c)) out.push([c, cand[c] & mask]);
    return out;
  };
  const place = (level, tech, cell, digit, units, text) => ({ level, tech, place: [cell, digit], elim: [], cells: [cell], units, mask: 1 << (digit - 1), text });
  const remove = (level, tech, elim, cells, units, mask, text) => ({ level, tech, place: null, elim, cells, units, mask, text });

  function fullHouse(v, k) {
    for (let u = 0; u < 27; u++) {
      let empty = -1, n = 0;
      for (const c of UNITS[u]) if (!v[c]) { empty = c; n++; }
      if (n === 1 && COUNT[k[empty]] === 1) {
        const d = digits(k[empty])[0];
        return place(1, 'Full House', empty, d, [u], `${cellName(empty)} is the last empty cell in ${unitName(u)}. The missing digit is ${d}.`);
      }
    }
  }
  function nakedSingle(v, k) {
    for (let c = 0; c < 81; c++) if (!v[c] && COUNT[k[c]] === 1) {
      const d = digits(k[c])[0];
      return place(2, 'Naked Single', c, d, [], `Every other digit is ruled out in ${cellName(c)}, so it must be ${d}.`);
    }
  }
  function hiddenSingle(v, k) {
    for (let i = 0; i < 27; i++) {
      const u = (i + 18) % 27; // boxes first, they are easiest to see
      let once = 0, more = 0;
      for (const c of UNITS[u]) { more |= once & k[c]; once |= k[c]; }
      once &= ~more;
      if (once) {
        const d = digits(once)[0], c = UNITS[u].find(x => k[x] & (1 << (d - 1)));
        return place(3, 'Hidden Single', c, d, [u], `In ${unitName(u)}, ${cellName(c)} is the only cell where ${d} still fits.`);
      }
    }
  }
  function locked(v, k) {
    for (let d = 1; d < 10; d++) {
      const bit = 1 << (d - 1);
      for (let i = 0; i < 27; i++) {
        const u = (i + 18) % 27, at = UNITS[u].filter(c => k[c] & bit);
        if (at.length < 2 || at.length > 3) continue;
        const others = u >= 18 ? [rowOf, c => 9 + colOf(c)] : [c => 18 + boxOf(c)];
        for (const f of others) {
          const w = f(at[0]);
          if (!at.every(c => f(c) === w)) continue;
          const elim = hits(k, UNITS[w], bit, at);
          if (elim.length) return remove(4, 'Locked Candidates', elim, at, [u, w], bit,
            `In ${unitName(u)}, every ${d} lies inside ${unitName(w)}. One of these cells takes the ${d}, so ${d} can be removed from the rest of ${unitName(w)}.`);
        }
      }
    }
  }
  const SIZE = { 2: 'Pair', 3: 'Triple', 4: 'Quad' }, WORD = { 2: 'two', 3: 'three', 4: 'four' };
  function naked(v, k, n) {
    for (let u = 0; u < 27; u++) {
      const cs = UNITS[u].filter(c => k[c] && COUNT[k[c]] <= n);
      if (cs.length < n) continue;
      for (const pick of combos(cs.length, n)) {
        let m = 0; for (const i of pick) m |= k[cs[i]];
        if (COUNT[m] !== n) continue;
        const at = pick.map(i => cs[i]), elim = hits(k, UNITS[u], m, at);
        if (elim.length) return remove(n === 2 ? 5 : 6, 'Naked ' + SIZE[n], elim, at, [u], m,
          `In ${unitName(u)}, the ${WORD[n]} cells ${list(at.map(cellName))} hold only the digits ${list(digits(m))}. They use up those digits, so no other cell in ${unitName(u)} can have them.`);
      }
    }
  }
  function hidden(v, k, n) {
    for (let u = 0; u < 27; u++) {
      const ds = [], where = [];
      for (let d = 0; d < 9; d++) {
        let w = 0; UNITS[u].forEach((c, i) => { if (k[c] & (1 << d)) w |= 1 << i; });
        if (w && COUNT[w] <= n) { ds.push(d); where.push(w); }
      }
      if (ds.length < n) continue;
      for (const pick of combos(ds.length, n)) {
        let w = 0, m = 0; for (const i of pick) { w |= where[i]; m |= 1 << ds[i]; }
        if (COUNT[w] !== n) continue;
        const at = UNITS[u].filter((c, i) => w & (1 << i)), elim = hits(k, at, 511 & ~m, []);
        if (elim.length) return remove(n === 2 ? 5 : 6, 'Hidden ' + SIZE[n], elim, at, [u], m,
          `In ${unitName(u)}, the digits ${list(digits(m))} fit only in ${list(at.map(cellName))}. Those ${WORD[n]} cells must hold them, so their other marks can be removed.`);
      }
    }
  }
  function fish(v, k, n) {
    for (let d = 1; d < 10; d++) {
      const bit = 1 << (d - 1);
      for (const base of [0, 9]) {
        const cover = 9 - base, lines = [], where = [];
        for (let i = 0; i < 9; i++) {
          let w = 0; UNITS[base + i].forEach((c, j) => { if (k[c] & bit) w |= 1 << j; });
          if (COUNT[w] >= 2 && COUNT[w] <= n) { lines.push(i); where.push(w); }
        }
        if (lines.length < n) continue;
        for (const pick of combos(lines.length, n)) {
          let w = 0; for (const i of pick) w |= where[i];
          if (COUNT[w] !== n) continue;
          const from = pick.map(i => base + lines[i]), to = digits(w).map(x => cover + x - 1);
          const at = from.flatMap(u => UNITS[u].filter(c => k[c] & bit));
          const elim = to.flatMap(u => hits(k, UNITS[u], bit, at));
          if (!elim.length) continue;
          const A = base ? 'columns' : 'rows', B = base ? 'rows' : 'columns', num = us => list(us.map(u => u % 9 + 1));
          return remove(n === 2 ? 7 : 8, n === 2 ? 'X-Wing' : 'Swordfish', elim, at, [...from, ...to], bit,
            `In ${A} ${num(from)}, ${d} fits only in ${B} ${num(to)}. These ${WORD[n]} ${A} place their ${d}s in exactly those ${WORD[n]} ${B}, so ${d} can be removed from the rest of ${B} ${num(to)}.`);
        }
      }
    }
  }
  function wing(v, k, size) { // size 2 = XY-Wing, 3 = XYZ-Wing
    for (let p = 0; p < 81; p++) {
      if (COUNT[k[p]] !== size) continue;
      const arms = PEERS[p].filter(c => COUNT[k[c]] === 2 && k[c] !== k[p] && COUNT[k[c] & k[p]] === size - 1);
      for (let i = 0; i < arms.length; i++) for (let j = i + 1; j < arms.length; j++) {
        const a = arms[i], b = arms[j], z = k[a] & k[b];
        if (COUNT[z] !== 1) continue;
        if (size === 2 ? (z & k[p]) || ((k[a] | k[b]) & k[p]) !== k[p] : (k[a] | k[b]) !== k[p]) continue;
        const elim = [];
        for (const c of PEERS[a]) if ((k[c] & z) && c !== b && c !== p && SEES[b][c] && (size === 2 || SEES[p][c])) elim.push([c, z]);
        if (!elim.length) continue;
        const Z = digits(z)[0], [x, y] = [digits(k[a] & ~z)[0], digits(k[b] & ~z)[0]];
        const why = `If ${cellName(p)} is ${x}, then ${cellName(a)} is ${Z}. If it is ${y}, then ${cellName(b)} is ${Z}.`;
        return remove(size === 2 ? 8 : 9, size === 2 ? 'XY-Wing' : 'XYZ-Wing', elim, [p, a, b], [], k[p] | z, size === 2
          ? `${why} One of the two is always ${Z}, so a cell that sees both cannot be ${Z}.`
          : `${why} Otherwise ${cellName(p)} is ${Z} itself. One of the three is always ${Z}, so a cell that sees all three cannot be ${Z}.`);
      }
    }
  }
  const FINDERS = [
    [1, fullHouse], [2, nakedSingle], [3, hiddenSingle], [4, locked],
    [5, (v, k) => naked(v, k, 2)], [5, (v, k) => hidden(v, k, 2)],
    [6, (v, k) => naked(v, k, 3)], [6, (v, k) => hidden(v, k, 3)], [6, (v, k) => naked(v, k, 4)], [6, (v, k) => hidden(v, k, 4)],
    [7, (v, k) => fish(v, k, 2)], [8, (v, k) => fish(v, k, 3)], [8, (v, k) => wing(v, k, 2)], [9, (v, k) => wing(v, k, 3)],
  ];
  function nextStep(vals, cand, max = 9) {
    for (const [level, find] of FINDERS) {
      if (level > max) return null;
      const s = find(vals, cand);
      if (s) return s;
    }
    return null;
  }
  function apply(vals, cand, step) {
    if (step.place) {
      const [c, d] = step.place;
      vals[c] = d; cand[c] = 0;
      for (const p of PEERS[c]) cand[p] &= ~(1 << (d - 1));
    } else for (const [c, m] of step.elim) cand[c] &= ~m;
  }
  // Solve with techniques up to max. Returns { vals, level, used } or null if that is not enough.
  function solve(start, max = 9) {
    const vals = Uint8Array.from(start), cand = candidates(vals), used = {};
    let left = vals.filter(x => !x).length, level = 0;
    while (left) {
      const s = nextStep(vals, cand, max);
      if (!s) return null;
      apply(vals, cand, s);
      if (s.place) left--;
      level = Math.max(level, s.level); used[s.tech] = (used[s.tech] || 0) + 1;
    }
    return { vals, level, used };
  }
  // Same puzzle, new face: relabel digits, shuffle rows and columns inside bands, maybe flip. The level never changes.
  function shuffle(vals, rnd = Math.random) {
    const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const lines = () => mix([0, 1, 2]).flatMap(b => mix([0, 1, 2]).map(i => b * 3 + i));
    const d = [0, ...mix([1, 2, 3, 4, 5, 6, 7, 8, 9])], r = lines(), c = lines(), flip = rnd() < .5;
    return Uint8Array.from({ length: 81 }, (_, i) => { const y = r[rowOf(i)], x = c[colOf(i)]; return d[vals[flip ? x * 9 + y : y * 9 + x]]; });
  }
  root.Sudoku = { LEVELS, UNITS, PEERS, SEES, CELL_UNITS, COUNT, digits, cellName, candidates, nextStep, apply, solve, shuffle };
})(typeof module !== 'undefined' ? module.exports : window);
