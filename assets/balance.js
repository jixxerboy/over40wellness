/* Daily Balance for over40wellness.com (a "binary" logic puzzle, our own version).
   Rules: fill every square green or orange. Each row and column has the same number of each,
   and never three of the same colour next to each other (across or down).
   Everyone gets the same puzzle each day (UK date). Every puzzle can be solved by logic alone,
   with exactly one answer. Progress is saved in this browser only. */
(function () {
  "use strict";

  var LEVELS = {
    easy:   { size: 6,  label: "Easy",   keepExtra: 6 },
    medium: { size: 8,  label: "Medium", keepExtra: 2 },
    hard:   { size: 10, label: "Hard",   keepExtra: 0 }
  };
  var LEVEL_KEYS = ["easy", "medium", "hard"];
  var G = 1, O = 2; // green, orange (0 = empty)

  // ---------- seeded random (same seed -> same puzzle) ----------
  function seedFrom(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  function rng(seed) {
    var a = seed;
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(a, rand) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ukDateKey() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { var x = new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  }

  // ---------- rules ----------
  // Would putting colour v at (r,c) break a rule, given the other filled squares?
  function breaks(g, n, r, c, v) {
    function at(rr, cc) { return rr < 0 || cc < 0 || rr >= n || cc >= n ? -1 : (rr === r && cc === c ? v : g[rr * n + cc]); }
    // three in a row (any window of 3 that includes this square)
    for (var k = -2; k <= 0; k++) {
      if (at(r, c + k) === v && at(r, c + k + 1) === v && at(r, c + k + 2) === v) return true;
      if (at(r + k, c) === v && at(r + k + 1, c) === v && at(r + k + 2, c) === v) return true;
    }
    // too many of one colour in the row or column
    var rowN = 0, colN = 0;
    for (var i = 0; i < n; i++) { if (at(r, i) === v) rowN++; if (at(i, c) === v) colN++; }
    return rowN > n / 2 || colN > n / 2;
  }

  function fullGrid(n, rand) {
    var g = new Array(n * n).fill(0);
    (function fill(i) {
      if (i === n * n) return true;
      var order = rand() < 0.5 ? [G, O] : [O, G], r = Math.floor(i / n), c = i % n;
      for (var k = 0; k < 2; k++) {
        if (!breaks(g, n, r, c, order[k])) { g[i] = order[k]; if (fill(i + 1)) return true; g[i] = 0; }
      }
      return false;
    })(0);
    return g;
  }

  // Solve with simple logic only: a square gets a colour when the other colour would break a rule.
  // Returns the finished grid, or null if logic alone gets stuck.
  function logicSolve(g0, n) {
    var g = g0.slice(), moved = true;
    while (moved) {
      moved = false;
      for (var i = 0; i < n * n; i++) {
        if (g[i]) continue;
        var r = Math.floor(i / n), c = i % n, bg = breaks(g, n, r, c, G), bo = breaks(g, n, r, c, O);
        if (bg && bo) return null;
        if (bg) { g[i] = O; moved = true; } else if (bo) { g[i] = G; moved = true; }
      }
    }
    return g.indexOf(0) < 0 ? g : null;
  }

  function makePuzzle(dateKey, level) {
    var L = LEVELS[level], n = L.size;
    var rand = rng(seedFrom("o40-balance|" + dateKey + "|" + level));
    var solution = fullGrid(n, rand), puzzle = solution.slice(), removed = [];
    shuffle(Array.from({ length: n * n }, function (_, i) { return i; }), rand).forEach(function (i) {
      var v = puzzle[i]; puzzle[i] = 0;
      if (logicSolve(puzzle, n)) removed.push(i); else puzzle[i] = v;
    });
    // easier levels: put a few squares back
    for (var k = 0; k < L.keepExtra && removed.length; k++) { var j = removed.pop(); puzzle[j] = solution[j]; }
    return { n: n, puzzle: puzzle, solution: solution };
  }

  // ---------- screen ----------
  if (typeof module !== "undefined" && module.exports) { module.exports = { makePuzzle: makePuzzle, logicSolve: logicSolve, LEVELS: LEVELS }; return; }
  var app = document.getElementById("balance-app");
  if (!app) return;

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var today = ukDateKey();
  var level = store.get("o40-balance-level", "easy");
  if (LEVEL_KEYS.indexOf(level) < 0) level = "easy";
  var P, values, history, elapsed, timerStart, solved, showTimer = store.get("o40-sudoku-showtimer", true), cells = [];

  app.innerHTML =
    '<div class="sd-levels bl-levels" role="tablist" aria-label="Difficulty">' +
      LEVEL_KEYS.map(function (k) { return '<button type="button" role="tab" data-level="' + k + '">' + LEVELS[k].label + '<span class="sd-tick" aria-hidden="true"></span></button>'; }).join("") +
    "</div>" +
    '<div class="sd-newday" role="status" hidden><span>🌅 A new puzzle is ready for today.</span> <button type="button" data-act="newday">Load today\'s puzzle →</button></div>' +
    '<div class="sd-status"><span class="sd-date"></span><span><span class="sd-timer"></span> <button type="button" class="sd-link sd-timer-toggle"></button></span></div>' +
    '<div class="bl-board" role="grid" aria-label="Balance grid"></div>' +
    '<p class="bl-hint">Tap a square: <span class="bl-key bl-g"></span> green, tap again: <span class="bl-key bl-o"></span> orange, again to clear.</p>' +
    '<div class="sd-tools bl-tools">' +
      '<button type="button" data-act="undo">↶ Undo</button>' +
      '<button type="button" data-act="check">✓ Check</button>' +
    "</div>" +
    '<div class="sd-message" role="status" aria-live="polite"></div>' +
    '<div class="sd-tools sd-tools-small">' +
      '<button type="button" class="sd-link" data-act="restart">Start this puzzle again</button>' +
      '<button type="button" class="sd-link" data-act="reveal">Show the answer</button>' +
    "</div>";

  var board = app.querySelector(".bl-board"), msg = app.querySelector(".sd-message"), newDayBox = app.querySelector(".sd-newday");

  function dateLabel() { app.querySelector(".sd-date").textContent = "Puzzle for " + new Date(today + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); }
  dateLabel();
  function checkNewDay() { if (ukDateKey() !== today) newDayBox.hidden = false; }
  setInterval(checkNewDay, 60000);

  function key() { return "o40-balance-" + today + "-" + level; }
  function save() { store.set(key(), { v: values, t: time(), s: solved }); }
  function time() { return solved ? elapsed : elapsed + Math.floor((Date.now() - timerStart) / 1000); }
  function fmt(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  function buildBoard() {
    var n = P.n; board.innerHTML = ""; cells = [];
    board.style.gridTemplateColumns = "repeat(" + n + ", 1fr)";
    board.dataset.size = n;
    for (var i = 0; i < n * n; i++) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "bl-cell"; b.dataset.i = i;
      b.innerHTML = '<span class="bl-dot"></span>';
      board.appendChild(b); cells.push(b);
    }
  }
  function load() {
    P = makePuzzle(today, level);
    var saved = store.get(key(), null);
    values = saved && saved.v && saved.v.length === P.n * P.n ? saved.v : P.puzzle.slice();
    elapsed = saved ? saved.t : 0; solved = saved ? !!saved.s : false;
    history = []; timerStart = Date.now();
    msg.innerHTML = ""; msg.className = "sd-message";
    buildBoard(); ticks(); render();
    if (solved) showSolved(false);
  }
  function ticks() {
    app.querySelectorAll(".sd-levels button").forEach(function (btn) {
      var on = btn.dataset.level === level;
      btn.classList.toggle("on", on); btn.setAttribute("aria-selected", on);
      btn.querySelector(".sd-tick").textContent = (store.get("o40-balance-" + today + "-" + btn.dataset.level, null) || {}).s ? " ✓" : "";
    });
  }

  // squares that break a rule right now (shown in red)
  function problems() {
    var n = P.n, bad = {}, r, c, i;
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
      var v = values[r * n + c]; if (!v) continue;
      if (c <= n - 3 && values[r * n + c + 1] === v && values[r * n + c + 2] === v) { bad[r * n + c] = bad[r * n + c + 1] = bad[r * n + c + 2] = 1; }
      if (r <= n - 3 && values[(r + 1) * n + c] === v && values[(r + 2) * n + c] === v) { bad[r * n + c] = bad[(r + 1) * n + c] = bad[(r + 2) * n + c] = 1; }
    }
    for (i = 0; i < n; i++) {
      var rg = 0, ro = 0, cg = 0, co = 0;
      for (var k = 0; k < n; k++) {
        var a = values[i * n + k], b = values[k * n + i];
        if (a === G) rg++; if (a === O) ro++; if (b === G) cg++; if (b === O) co++;
      }
      for (k = 0; k < n; k++) {
        if ((rg > n / 2 && values[i * n + k] === G) || (ro > n / 2 && values[i * n + k] === O)) bad[i * n + k] = 1;
        if ((cg > n / 2 && values[k * n + i] === G) || (co > n / 2 && values[k * n + i] === O)) bad[k * n + i] = 1;
      }
    }
    return bad;
  }
  function render() {
    var bad = problems(), n = P.n;
    for (var i = 0; i < n * n; i++) {
      var el = cells[i], v = values[i], given = P.puzzle[i] !== 0;
      el.className = "bl-cell" + (v === G ? " bl-g" : v === O ? " bl-o" : "") + (given ? " bl-given" : "") + (bad[i] && !solved ? " bl-bad" : "") +
        (el.dataset.wrong === "1" && v && v !== P.solution[i] ? " bl-wrong" : "");
      if (!(v && v !== P.solution[i])) el.dataset.wrong = "";
      el.setAttribute("aria-label", "Row " + (Math.floor(i / n) + 1) + ", column " + (i % n + 1) + ": " + (v === G ? "green" : v === O ? "orange" : "empty") + (given ? " (fixed)" : ""));
    }
    drawTimer();
  }
  function drawTimer() {
    app.querySelector(".sd-timer").textContent = showTimer ? "⏱ " + fmt(time()) : "";
    app.querySelector(".sd-timer-toggle").textContent = showTimer ? "hide timer" : "show timer";
  }
  setInterval(function () { if (!solved && !document.hidden) drawTimer(); }, 1000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { elapsed = time(); save(); } else { timerStart = Date.now(); checkNewDay(); }
  });

  function say(text, kind) { msg.textContent = text; msg.className = "sd-message " + (kind || ""); }
  function tap(i) {
    if (solved || P.puzzle[i]) return;
    history.push({ i: i, v: values[i] });
    values[i] = values[i] === 0 ? G : values[i] === G ? O : 0;
    render(); save(); checkDone();
  }
  function checkDone() {
    for (var i = 0; i < values.length; i++) if (values[i] !== P.solution[i]) return;
    elapsed = time(); solved = true; save();
    var days = store.get("o40-balance-solved-days", []);
    if (days.indexOf(today) < 0) { days.push(today); store.set("o40-balance-solved-days", days.slice(-400)); }
    render(); ticks(); showSolved(true);
  }
  function streak() {
    var days = store.get("o40-balance-solved-days", []), n = 0, d = new Date(today + "T12:00:00");
    while (days.indexOf(d.toISOString().slice(0, 10)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function showSolved(fresh) {
    var s = streak(), next = LEVEL_KEYS[LEVEL_KEYS.indexOf(level) + 1];
    msg.className = "sd-message win";
    msg.innerHTML = "<strong>" + (fresh ? "🎉 Well done! " : "✓ ") + "Solved" + (elapsed ? " in " + fmt(elapsed) : "") + ".</strong> " +
      (s > 1 ? "You're on a " + s + "-day streak. " : "") + "A new puzzle arrives tomorrow." +
      (next ? ' Fancy a challenge? <button type="button" class="sd-link" data-goto="' + next + '">Try ' + LEVELS[next].label + " →</button>"
            : ' Fancy something different? <a class="sd-link" href="/puzzles/sudoku.html">Try today\'s Sudoku →</a>');
  }

  board.addEventListener("click", function (e) { var c = e.target.closest(".bl-cell"); if (c) tap(+c.dataset.i); });
  app.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-level],[data-goto],.sd-timer-toggle"); if (!t) return;
    if (t.classList.contains("sd-timer-toggle")) { showTimer = !showTimer; store.set("o40-sudoku-showtimer", showTimer); drawTimer(); return; }
    if (t.dataset.level || t.dataset.goto) { if (!solved) { elapsed = time(); save(); } level = t.dataset.level || t.dataset.goto; store.set("o40-balance-level", level); load(); return; }
    var a = t.dataset.act;
    if (a === "newday") { if (!solved) { elapsed = time(); save(); } today = ukDateKey(); newDayBox.hidden = true; dateLabel(); load(); }
    else if (a === "undo") { if (solved) return; var h = history.pop(); if (h) { values[h.i] = h.v; render(); save(); } }
    else if (a === "check") {
      if (solved) return;
      var wrong = 0, empty = 0;
      for (var i = 0; i < values.length; i++) { if (!values[i]) empty++; else if (values[i] !== P.solution[i]) { wrong++; cells[i].dataset.wrong = "1"; } }
      render();
      say(wrong ? "Not quite: " + wrong + " square" + (wrong > 1 ? "s are" : " is") + " wrong (crossed out)." : "So far so good! " + empty + " squares to go.", wrong ? "warn" : "ok");
    }
    else if (a === "restart") { if (t.dataset.sure) { store.set(key(), null); load(); } else { t.dataset.sure = "1"; t.textContent = "Tap again to clear your answers"; setTimeout(function () { t.dataset.sure = ""; t.textContent = "Start this puzzle again"; }, 4000); } }
    else if (a === "reveal") {
      if (solved) return;
      if (!t.dataset.sure) { t.dataset.sure = "1"; t.textContent = "Tap again to show the answer"; setTimeout(function () { t.dataset.sure = ""; t.textContent = "Show the answer"; }, 4000); return; }
      values = P.solution.slice(); elapsed = time(); solved = true; save(); render();
      say("Here's the answer. A new puzzle arrives tomorrow.", "");
    }
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "z" || e.key === "Z") && (e.metaKey || e.ctrlKey)) { var h = history.pop(); if (h && !solved) { values[h.i] = h.v; render(); save(); } e.preventDefault(); }
  });

  load();
})();
