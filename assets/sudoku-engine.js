/* Daily Sudoku puzzle maker for over40wellness.com
   Everyone gets the same puzzle on the same day (UK date), one per level.
   Every puzzle has exactly one solution. Easy and Medium can be solved with
   simple steps only (no guessing); Hard and Expert need more thought. */
(function (root) {
  "use strict";

  var LEVELS = {
    easy:   { givens: 40, singlesOnly: true,  grade: 1, label: "Easy" },
    medium: { givens: 30, singlesOnly: true,  grade: 1, label: "Medium" },
    hard:   { givens: 26, singlesOnly: false, grade: 2, label: "Hard" },
    expert: { givens: 22, singlesOnly: false, grade: 3, label: "Expert" }
  };

  // ---- seeded random numbers (same seed -> same puzzle) ----
  function seedFrom(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  function rng(seed) {
    var a = seed;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  // ---- grid helpers ----
  var UNITS = [], PEERS = [], CELL_UNITS = [];
  (function () {
    var r, c, b, i;
    for (r = 0; r < 9; r++) { var row = []; for (c = 0; c < 9; c++) row.push(r * 9 + c); UNITS.push(row); }
    for (c = 0; c < 9; c++) { var col = []; for (r = 0; r < 9; r++) col.push(r * 9 + c); UNITS.push(col); }
    for (b = 0; b < 9; b++) {
      var box = [], br = Math.floor(b / 3) * 3, bc = (b % 3) * 3;
      for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) box.push((br + r) * 9 + bc + c);
      UNITS.push(box);
    }
    for (i = 0; i < 81; i++) {
      var units = [], peers = {};
      UNITS.forEach(function (u) { if (u.indexOf(i) >= 0) { units.push(u); u.forEach(function (p) { if (p !== i) peers[p] = 1; }); } });
      CELL_UNITS.push(units);
      PEERS.push(Object.keys(peers).map(Number));
    }
  })();

  var ALL = 0x3FE; // bits 1..9
  function candidates(g, i) {
    var used = 0, p = PEERS[i];
    for (var k = 0; k < p.length; k++) used |= 1 << g[p[k]];
    return ALL & ~used;
  }
  function bitCount(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }

  // Count solutions up to `limit` (fewest-options-first search).
  function countSolutions(g, limit) {
    g = g.slice();
    var count = 0;
    (function solve() {
      if (count >= limit) return;
      var best = -1, bestMask = 0, bestN = 10;
      for (var i = 0; i < 81; i++) {
        if (g[i]) continue;
        var m = candidates(g, i), n = bitCount(m);
        if (n === 0) return;
        if (n < bestN) { best = i; bestMask = m; bestN = n; if (n === 1) break; }
      }
      if (best < 0) { count++; return; }
      for (var d = 1; d <= 9; d++) {
        if (bestMask & (1 << d)) { g[best] = d; solve(); g[best] = 0; if (count >= limit) return; }
      }
    })();
    return count;
  }

  // Can it be finished with "only one number fits here" / "this number only fits one place" steps?
  function singlesSolvable(g) {
    g = g.slice();
    var progress = true;
    while (progress) {
      progress = false;
      for (var i = 0; i < 81; i++) {
        if (g[i]) continue;
        var m = candidates(g, i);
        if (m === 0) return false;
        if (bitCount(m) === 1) { g[i] = Math.log2(m); progress = true; }
      }
      for (var u = 0; u < 27; u++) {
        var unit = UNITS[u];
        for (var d = 1; d <= 9; d++) {
          var spot = -1, n = 0, placed = false;
          for (var k = 0; k < 9; k++) {
            var c = unit[k];
            if (g[c] === d) { placed = true; break; }
            if (!g[c] && (candidates(g, c) & (1 << d))) { spot = c; n++; }
          }
          if (!placed && n === 1) { g[spot] = d; progress = true; }
        }
      }
    }
    for (var j = 0; j < 81; j++) if (!g[j]) return false;
    return true;
  }

  // Difficulty grade: 1 = simple steps only, 2 = also needs "pencil-mark" techniques
  // (pointing/claiming and naked pairs), 3 = needs more than that, 0 = broken.
  function grade(g0) {
    var g = g0.slice(), cand = new Array(81), i, k, d, u;
    for (i = 0; i < 81; i++) cand[i] = g[i] ? 0 : candidates(g, i);
    var usedAdvanced = false;
    function place(i, d) {
      g[i] = d; cand[i] = 0;
      var p = PEERS[i]; for (var k = 0; k < p.length; k++) cand[p[k]] &= ~(1 << d);
    }
    function singles() {
      var moved = false;
      for (var i = 0; i < 81; i++) if (!g[i]) {
        if (cand[i] === 0) return -1;
        if (bitCount(cand[i]) === 1) { place(i, Math.log2(cand[i])); moved = true; }
      }
      for (var u = 0; u < 27; u++) for (var d = 1; d <= 9; d++) {
        var spot = -1, n = 0, done = false, unit = UNITS[u];
        for (var k = 0; k < 9; k++) { var c = unit[k]; if (g[c] === d) { done = true; break; } if (cand[c] & (1 << d)) { spot = c; n++; } }
        if (!done && n === 1) { place(spot, d); moved = true; }
      }
      return moved ? 1 : 0;
    }
    function advanced() {
      var changed = false, u, d, k, c;
      // pointing / claiming: a number's spots in one unit all lie inside another unit
      for (u = 0; u < 27; u++) for (d = 1; d <= 9; d++) {
        var spots = UNITS[u].filter(function (c) { return cand[c] & (1 << d); });
        if (spots.length < 2) continue;
        for (var v = 0; v < 27; v++) {
          if (v === u) continue;
          if (spots.every(function (c) { return UNITS[v].indexOf(c) >= 0; })) {
            UNITS[v].forEach(function (c) { if (spots.indexOf(c) < 0 && (cand[c] & (1 << d))) { cand[c] &= ~(1 << d); changed = true; } });
          }
        }
      }
      // naked pairs
      for (u = 0; u < 27; u++) {
        var unit = UNITS[u];
        for (k = 0; k < 9; k++) {
          c = unit[k];
          if (bitCount(cand[c]) !== 2) continue;
          for (var j = k + 1; j < 9; j++) {
            var c2 = unit[j];
            if (cand[c2] !== cand[c]) continue;
            for (var m = 0; m < 9; m++) {
              var o = unit[m];
              if (o !== c && o !== c2 && (cand[o] & cand[c])) { cand[o] &= ~cand[c]; changed = true; }
            }
          }
        }
      }
      return changed;
    }
    while (true) {
      var s = singles();
      if (s < 0) return 0;
      if (s > 0) continue;
      if (g.indexOf(0) < 0) return usedAdvanced ? 2 : 1;
      if (advanced()) { usedAdvanced = true; continue; }
      return 3;
    }
  }

  function fullGrid(rand) {
    var g = new Array(81).fill(0);
    (function fill(i) {
      if (i === 81) return true;
      var digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);
      var m = candidates(g, i);
      for (var k = 0; k < 9; k++) {
        var d = digits[k];
        if (m & (1 << d)) { g[i] = d; if (fill(i + 1)) return true; g[i] = 0; }
      }
      return false;
    })(0);
    return g;
  }

  // Try a few puzzles for the day until one has the right difficulty grade.
  function makePuzzle(dateKey, level) {
    var want = LEVELS[level].grade, best = null;
    for (var attempt = 0; attempt < 40; attempt++) {
      var p = makeOne(dateKey, level, attempt);
      p.grade = grade(p.puzzle);
      if (p.grade === want) return p;
      if (!best || Math.abs(p.grade - want) < Math.abs(best.grade - want)) best = p;
    }
    return best;
  }

  function makeOne(dateKey, level, attempt) {
    var L = LEVELS[level];
    var rand = rng(seedFrom("o40-sudoku|" + dateKey + "|" + level + "|" + attempt));
    var solution = fullGrid(rand);
    var puzzle = solution.slice();
    var order = shuffle(Array.from({ length: 41 }, function (_, i) { return i; }), rand); // symmetric pairs (i, 80-i)
    var givens = 81;
    for (var k = 0; k < order.length && givens > L.givens; k++) {
      var a = order[k], b = 80 - a;
      var va = puzzle[a], vb = puzzle[b];
      puzzle[a] = 0; puzzle[b] = 0;
      var ok = countSolutions(puzzle, 2) === 1 && (!L.singlesOnly || singlesSolvable(puzzle));
      if (ok) givens -= (a === b ? 1 : 2);
      else { puzzle[a] = va; puzzle[b] = vb; }
    }
    return { puzzle: puzzle, solution: solution, givens: givens, level: level, date: dateKey };
  }

  function ukDateKey(d) {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date());
    } catch (e) {
      var x = d || new Date();
      return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    }
  }

  var api = { LEVELS: LEVELS, makePuzzle: makePuzzle, grade: grade, countSolutions: countSolutions, singlesSolvable: singlesSolvable, ukDateKey: ukDateKey, PEERS: PEERS, UNITS: UNITS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SudokuEngine = api;
})(typeof window !== "undefined" ? window : this);
