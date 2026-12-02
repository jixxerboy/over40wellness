/* Daily Garden Plots for over40wellness.com (a "one per row, column and region" logic puzzle, our own version).
   Rules: plant exactly one flower in every row, every column and every coloured plot.
   Flowers can't touch each other, not even corner to corner.
   Everyone gets the same puzzle each day (UK date). Every puzzle has exactly one answer.
   Progress is saved in this browser only. */
(function () {
  "use strict";

  var LEVELS = {
    easy:   { size: 6, label: "Easy" },
    medium: { size: 8, label: "Medium" },
    hard:   { size: 9, label: "Hard" }
  };
  var LEVEL_KEYS = ["easy", "medium", "hard"];

  // ---------- seeded random ----------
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

  // flower column for each row, never two in the same column, never touching
  function placeFlowers(n, rand) {
    var cols = new Array(n), used = {};
    return (function go(r) {
      if (r === n) return true;
      var order = shuffle(Array.from({ length: n }, function (_, i) { return i; }), rand);
      for (var k = 0; k < n; k++) {
        var c = order[k];
        if (used[c] || (r > 0 && Math.abs(cols[r - 1] - c) < 2)) continue;
        cols[r] = c; used[c] = 1;
        if (go(r + 1)) return true;
        used[c] = 0;
      }
      return false;
    })(0) ? cols : null;
  }

  // grow one plot around each flower until the whole garden is shared out
  function growPlots(n, cols, rand) {
    var reg = new Array(n * n).fill(-1), left = n * n - n;
    for (var r = 0; r < n; r++) reg[r * n + cols[r]] = r;
    while (left > 0) {
      var cands = [];
      for (var i = 0; i < n * n; i++) {
        if (reg[i] >= 0) continue;
        var rr = Math.floor(i / n), cc = i % n;
        [[rr - 1, cc], [rr + 1, cc], [rr, cc - 1], [rr, cc + 1]].forEach(function (p) {
          if (p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n && reg[p[0] * n + p[1]] >= 0) cands.push([i, reg[p[0] * n + p[1]]]);
        });
      }
      var pick = cands[Math.floor(rand() * cands.length)];
      reg[pick[0]] = pick[1]; left--;
    }
    return reg;
  }

  // find up to `limit` answers (each answer = flower column for every row)
  function solutions(n, reg, limit) {
    var out = [], usedC = {}, usedR = {}, cols = [];
    (function go(r, prev) {
      if (out.length >= limit) return;
      if (r === n) { out.push(cols.slice()); return; }
      for (var c = 0; c < n; c++) {
        var g = reg[r * n + c];
        if (usedC[c] || usedR[g] || Math.abs(prev - c) < 2) continue;
        usedC[c] = usedR[g] = 1; cols[r] = c;
        go(r + 1, c);
        usedC[c] = usedR[g] = 0;
        if (out.length >= limit) return;
      }
    })(0, -9);
    return out;
  }
  function countSolutions(n, reg, limit) { return solutions(n, reg, limit).length; }

  // is plot g still in one piece (all squares joined up)?
  function joinedUp(n, reg, g) {
    var cells = [], i;
    for (i = 0; i < n * n; i++) if (reg[i] === g) cells.push(i);
    if (!cells.length) return false;
    var seen = {}, stack = [cells[0]]; seen[cells[0]] = 1;
    while (stack.length) {
      var x = stack.pop(), r = Math.floor(x / n), c = x % n;
      [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) {
        var y = p[0] * n + p[1];
        if (p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n && reg[y] === g && !seen[y]) { seen[y] = 1; stack.push(y); }
      });
    }
    return Object.keys(seen).length === cells.length;
  }

  // When there's a second answer, move one of its squares into a neighbouring plot so it stops working.
  function repair(n, reg, cols, rand) {
    for (var step = 0; step < 300; step++) {
      var sols = solutions(n, reg, 2);
      if (sols.length === 1) return true;
      var alt = sols[0].join() === cols.join() ? sols[1] : sols[0];
      var rows = shuffle(Array.from({ length: n }, function (_, i) { return i; }), rand), moved = false;
      for (var k = 0; k < n && !moved; k++) {
        var r = rows[k]; if (alt[r] === cols[r]) continue;
        var x = r * n + alt[r], c = alt[r], from = reg[x];
        var nb = shuffle([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]], rand);
        for (var j = 0; j < 4 && !moved; j++) {
          var p = nb[j]; if (p[0] < 0 || p[1] < 0 || p[0] >= n || p[1] >= n) continue;
          var to = reg[p[0] * n + p[1]]; if (to === from) continue;
          reg[x] = to;
          if (joinedUp(n, reg, from)) moved = true; else reg[x] = from;
        }
      }
      if (!moved) return false;
    }
    return false;
  }

  function makePuzzle(dateKey, level) {
    var n = LEVELS[level].size;
    for (var attempt = 0; attempt < 200; attempt++) {
      var rand = rng(seedFrom("o40-garden|" + dateKey + "|" + level + "|" + attempt));
      var cols = placeFlowers(n, rand); if (!cols) continue;
      var reg = growPlots(n, cols, rand);
      if (repair(n, reg, cols, rand)) return { n: n, regions: reg, solution: cols, attempt: attempt };
    }
    return null;
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { makePuzzle: makePuzzle, countSolutions: countSolutions, LEVELS: LEVELS }; return; }

  // ---------- screen ----------
  var app = document.getElementById("garden-app");
  if (!app) return;
  var COLOURS = ["#F6C9C4", "#C9E4B4", "#BFD8F0", "#F8E0A6", "#D9C8EC", "#B9E6DD", "#F4CFE3", "#E2D6C3", "#D3E7F2", "#F1D2B6"];
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var today = ukDateKey();
  var level = store.get("o40-garden-level", "easy");
  if (LEVEL_KEYS.indexOf(level) < 0) level = "easy";
  var P, marks, history, elapsed, timerStart, solved, showTimer = store.get("o40-sudoku-showtimer", true), cells = [];
  var EMPTY = 0, CROSS = 1, FLOWER = 2;

  app.innerHTML =
    '<div class="sd-levels gp-levels" role="tablist" aria-label="Difficulty">' +
      LEVEL_KEYS.map(function (k) { return '<button type="button" role="tab" data-level="' + k + '">' + LEVELS[k].label + '<span class="sd-tick" aria-hidden="true"></span></button>'; }).join("") +
    "</div>" +
    '<div class="sd-newday" role="status" hidden><span>🌅 A new puzzle is ready for today.</span> <button type="button" data-act="newday">Load today\'s puzzle →</button></div>' +
    '<div class="sd-status"><span class="sd-date"></span><span><span class="sd-timer"></span> <button type="button" class="sd-link sd-timer-toggle"></button></span></div>' +
    '<div class="gp-board" role="grid" aria-label="Garden grid"></div>' +
    '<p class="gp-hint">Tap a square once for <b>✕</b> (no flower here), twice for a <b>🌼</b> flower, three times to clear.</p>' +
    '<div class="sd-tools gp-tools">' +
      '<button type="button" data-act="undo">↶ Undo</button>' +
      '<button type="button" data-act="clearx">Clear ✕</button>' +
      '<button type="button" data-act="check">✓ Check</button>' +
    "</div>" +
    '<div class="sd-message" role="status" aria-live="polite"></div>' +
    '<div class="sd-tools sd-tools-small">' +
      '<button type="button" class="sd-link" data-act="restart">Start this puzzle again</button>' +
      '<button type="button" class="sd-link" data-act="reveal">Show the answer</button>' +
    "</div>";

  var board = app.querySelector(".gp-board"), msg = app.querySelector(".sd-message"), newDayBox = app.querySelector(".sd-newday");
  function dateLabel() { app.querySelector(".sd-date").textContent = "Puzzle for " + new Date(today + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); }
  dateLabel();
  function checkNewDay() { if (ukDateKey() !== today) newDayBox.hidden = false; }
  setInterval(checkNewDay, 60000);

  function key() { return "o40-garden-" + today + "-" + level; }
  function save() { store.set(key(), { m: marks, t: time(), s: solved }); }
  function time() { return solved ? elapsed : elapsed + Math.floor((Date.now() - timerStart) / 1000); }
  function fmt(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  function buildBoard() {
    var n = P.n, reg = P.regions; board.innerHTML = ""; cells = [];
    board.style.gridTemplateColumns = "repeat(" + n + ", 1fr)";
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n, b = document.createElement("button");
      b.type = "button"; b.className = "gp-cell"; b.dataset.i = i;
      b.style.background = COLOURS[reg[i] % COLOURS.length];
      // thick lines where one plot meets another
      var t = r > 0 && reg[i - n] !== reg[i], l = c > 0 && reg[i - 1] !== reg[i];
      var bot = r < n - 1 && reg[i + n] !== reg[i], rt = c < n - 1 && reg[i + 1] !== reg[i];
      b.style.borderTopWidth = t ? "2px" : "0"; b.style.borderLeftWidth = l ? "2px" : "0";
      b.style.borderBottomWidth = bot ? "2px" : "0"; b.style.borderRightWidth = rt ? "2px" : "0";
      if (!t && r > 0) b.style.boxShadow = "inset 0 1px 0 rgba(0,0,0,0.12)";
      if (!l && c > 0) b.style.boxShadow = (b.style.boxShadow ? b.style.boxShadow + ", " : "") + "inset 1px 0 0 rgba(0,0,0,0.12)";
      b.innerHTML = '<span class="gp-mark" aria-hidden="true"></span>';
      board.appendChild(b); cells.push(b);
    }
  }
  function load() {
    P = makePuzzle(today, level);
    var saved = store.get(key(), null);
    marks = saved && saved.m && saved.m.length === P.n * P.n ? saved.m : new Array(P.n * P.n).fill(EMPTY);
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
      btn.querySelector(".sd-tick").textContent = (store.get("o40-garden-" + today + "-" + btn.dataset.level, null) || {}).s ? " ✓" : "";
    });
  }

  // flowers that break a rule (same row, column, plot, or touching)
  function problems() {
    var n = P.n, f = [], bad = {};
    for (var i = 0; i < n * n; i++) if (marks[i] === FLOWER) f.push(i);
    for (var a = 0; a < f.length; a++) for (var b = a + 1; b < f.length; b++) {
      var ra = Math.floor(f[a] / n), ca = f[a] % n, rb = Math.floor(f[b] / n), cb = f[b] % n;
      if (ra === rb || ca === cb || P.regions[f[a]] === P.regions[f[b]] || (Math.abs(ra - rb) < 2 && Math.abs(ca - cb) < 2)) { bad[f[a]] = bad[f[b]] = 1; }
    }
    return bad;
  }
  function render() {
    var bad = problems(), n = P.n;
    for (var i = 0; i < n * n; i++) {
      var el = cells[i], m = marks[i];
      el.classList.toggle("gp-flower", m === FLOWER);
      el.classList.toggle("gp-cross", m === CROSS);
      el.classList.toggle("gp-bad", !!bad[i] && !solved);
      el.classList.toggle("gp-wrong", el.dataset.wrong === "1" && m === FLOWER);
      if (m !== FLOWER) el.dataset.wrong = "";
      el.querySelector(".gp-mark").textContent = m === FLOWER ? "🌼" : m === CROSS ? "✕" : "";
      el.setAttribute("aria-label", "Row " + (Math.floor(i / n) + 1) + ", column " + (i % n + 1) + ", plot " + (P.regions[i] + 1) + ": " + (m === FLOWER ? "flower" : m === CROSS ? "crossed out" : "empty"));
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
    if (solved) return;
    history.push(marks.slice());
    marks[i] = (marks[i] + 1) % 3;
    render(); save(); checkDone();
  }
  function checkDone() {
    var n = P.n, count = 0;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var isF = marks[r * n + c] === FLOWER;
      if (isF) count++;
      if (isF !== (P.solution[r] === c)) return;
    }
    if (count !== n) return;
    elapsed = time(); solved = true; save();
    var days = store.get("o40-garden-solved-days", []);
    if (days.indexOf(today) < 0) { days.push(today); store.set("o40-garden-solved-days", days.slice(-400)); }
    render(); ticks(); showSolved(true);
  }
  function streak() {
    var days = store.get("o40-garden-solved-days", []), n = 0, d = new Date(today + "T12:00:00");
    while (days.indexOf(d.toISOString().slice(0, 10)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function showSolved(fresh) {
    var s = streak(), next = LEVEL_KEYS[LEVEL_KEYS.indexOf(level) + 1];
    msg.className = "sd-message win";
    msg.innerHTML = "<strong>" + (fresh ? "🎉 Well done! " : "✓ ") + "Solved" + (elapsed ? " in " + fmt(elapsed) : "") + ".</strong> " +
      (s > 1 ? "You're on a " + s + "-day streak. " : "") + "A new puzzle arrives tomorrow." +
      (next ? ' Fancy a challenge? <button type="button" class="sd-link" data-goto="' + next + '">Try ' + LEVELS[next].label + " →</button>"
            : ' Fancy something different? <a class="sd-link" href="/puzzles/">More daily puzzles →</a>');
  }

  board.addEventListener("click", function (e) { var c = e.target.closest(".gp-cell"); if (c) tap(+c.dataset.i); });
  app.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-level],[data-goto],.sd-timer-toggle"); if (!t) return;
    if (t.classList.contains("sd-timer-toggle")) { showTimer = !showTimer; store.set("o40-sudoku-showtimer", showTimer); drawTimer(); return; }
    if (t.dataset.level || t.dataset.goto) { if (!solved) { elapsed = time(); save(); } level = t.dataset.level || t.dataset.goto; store.set("o40-garden-level", level); load(); return; }
    var a = t.dataset.act, i;
    if (a === "newday") { if (!solved) { elapsed = time(); save(); } today = ukDateKey(); newDayBox.hidden = true; dateLabel(); load(); }
    else if (a === "undo") { if (solved) return; var h = history.pop(); if (h) { marks = h; render(); save(); } }
    else if (a === "clearx") { if (solved) return; history.push(marks.slice()); for (i = 0; i < marks.length; i++) if (marks[i] === CROSS) marks[i] = EMPTY; render(); save(); }
    else if (a === "check") {
      if (solved) return;
      var wrong = 0, placed = 0;
      for (i = 0; i < marks.length; i++) if (marks[i] === FLOWER) { placed++; if (P.solution[Math.floor(i / P.n)] !== i % P.n) { wrong++; cells[i].dataset.wrong = "1"; } }
      render();
      say(wrong ? "Not quite: " + wrong + " flower" + (wrong > 1 ? "s are" : " is") + " in the wrong place (crossed out in red)." : "So far so good! " + (P.n - placed) + " flower" + (P.n - placed === 1 ? "" : "s") + " to go.", wrong ? "warn" : "ok");
    }
    else if (a === "restart") { if (t.dataset.sure) { store.set(key(), null); load(); } else { t.dataset.sure = "1"; t.textContent = "Tap again to clear your answers"; setTimeout(function () { t.dataset.sure = ""; t.textContent = "Start this puzzle again"; }, 4000); } }
    else if (a === "reveal") {
      if (solved) return;
      if (!t.dataset.sure) { t.dataset.sure = "1"; t.textContent = "Tap again to show the answer"; setTimeout(function () { t.dataset.sure = ""; t.textContent = "Show the answer"; }, 4000); return; }
      marks = new Array(P.n * P.n).fill(EMPTY);
      for (var r = 0; r < P.n; r++) marks[r * P.n + P.solution[r]] = FLOWER;
      elapsed = time(); solved = true; save(); render();
      say("Here's the answer. A new puzzle arrives tomorrow.", "");
    }
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "z" || e.key === "Z") && (e.metaKey || e.ctrlKey)) { var h = history.pop(); if (h && !solved) { marks = h; render(); save(); } e.preventDefault(); }
  });

  load();
})();
