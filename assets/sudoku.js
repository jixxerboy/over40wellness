/* Daily Sudoku game screen (uses assets/sudoku-engine.js).
   Progress is saved in this browser only (localStorage); nothing is sent anywhere. */
(function () {
  "use strict";
  var E = window.SudokuEngine;
  var app = document.getElementById("sudoku-app");
  if (!E || !app) return;

  var LEVEL_KEYS = ["easy", "medium", "hard", "expert"];
  var today = E.ukDateKey();
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  var level = store.get("o40-sudoku-level", "medium");
  if (LEVEL_KEYS.indexOf(level) < 0) level = "medium";
  var P, values, notes, history, selected, notesMode, elapsed, timerStart, solved, showTimer = store.get("o40-sudoku-showtimer", true);

  // ---------- build the screen ----------
  app.innerHTML =
    '<div class="sd-levels" role="tablist" aria-label="Difficulty">' +
      LEVEL_KEYS.map(function (k) { return '<button type="button" role="tab" data-level="' + k + '">' + E.LEVELS[k].label + '<span class="sd-tick" aria-hidden="true"></span></button>'; }).join("") +
    '</div>' +
    '<div class="sd-newday" role="status" hidden><span>🌅 A new puzzle is ready for today.</span> <button type="button" data-act="newday">Load today\'s puzzle →</button></div>' +
    '<div class="sd-status"><span class="sd-date"></span><span class="sd-timer-wrap"><span class="sd-timer" aria-live="off"></span> <button type="button" class="sd-link sd-timer-toggle"></button></span></div>' +
    '<div class="sd-board" role="grid" aria-label="Sudoku grid"></div>' +
    '<div class="sd-pad" aria-label="Number pad"></div>' +
    '<div class="sd-tools">' +
      '<button type="button" data-act="undo">↶ Undo</button>' +
      '<button type="button" data-act="erase">⌫ Erase</button>' +
      '<button type="button" data-act="notes" aria-pressed="false">✎ Notes <b>off</b></button>' +
      '<button type="button" data-act="check">✓ Check</button>' +
    '</div>' +
    '<div class="sd-message" role="status" aria-live="polite"></div>' +
    '<div class="sd-tools sd-tools-small">' +
      '<button type="button" class="sd-link" data-act="restart">Start this puzzle again</button>' +
      '<button type="button" class="sd-link" data-act="reveal">Show the answer</button>' +
    '</div>';

  var board = app.querySelector(".sd-board"), pad = app.querySelector(".sd-pad"), msg = app.querySelector(".sd-message");
  var cells = [];
  for (var i = 0; i < 81; i++) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "sd-cell"; b.dataset.i = i;
    var r = Math.floor(i / 9), c = i % 9;
    if (c % 3 === 2 && c < 8) b.classList.add("sd-br");
    if (r % 3 === 2 && r < 8) b.classList.add("sd-bb");
    b.setAttribute("aria-label", "Row " + (r + 1) + ", column " + (c + 1));
    board.appendChild(b); cells.push(b);
  }
  for (var d = 1; d <= 9; d++) {
    var nb = document.createElement("button");
    nb.type = "button"; nb.className = "sd-num"; nb.dataset.n = d; nb.textContent = d;
    pad.appendChild(nb);
  }
  function dateLabel() {
    app.querySelector(".sd-date").textContent = "Puzzle for " + new Date(today + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  }
  dateLabel();

  // If the page stays open past midnight (UK), offer today's puzzle without
  // swapping it on its own, so nobody loses a puzzle they're halfway through.
  var newDayBox = app.querySelector(".sd-newday");
  function checkNewDay() {
    if (E.ukDateKey() !== today) newDayBox.hidden = false;
  }
  setInterval(checkNewDay, 60000);

  // ---------- state ----------
  function key() { return "o40-sudoku-" + today + "-" + level; }
  function load() {
    P = E.makePuzzle(today, level);
    var saved = store.get(key(), null);
    values = saved ? saved.v : P.puzzle.slice();
    notes = saved ? saved.n : new Array(81).fill(0);
    elapsed = saved ? saved.t : 0;
    solved = saved ? !!saved.s : false;
    history = []; selected = -1; notesMode = false;
    timerStart = Date.now();
    msg.innerHTML = ""; msg.className = "sd-message";
    if (solved) showSolved(false);
    ticks();
    setNotes(false); render();
  }
  function ticks() {
    app.querySelectorAll(".sd-levels button").forEach(function (btn) {
      var on = btn.dataset.level === level;
      btn.classList.toggle("on", on); btn.setAttribute("aria-selected", on);
      btn.querySelector(".sd-tick").textContent = (store.get("o40-sudoku-" + today + "-" + btn.dataset.level, null) || {}).s ? " ✓" : "";
    });
  }
  function save() { store.set(key(), { v: values, n: notes, t: time(), s: solved }); }
  function time() { return solved ? elapsed : elapsed + Math.floor((Date.now() - timerStart) / 1000); }

  // ---------- drawing ----------
  function clashes() {
    var bad = {};
    E.UNITS.forEach(function (u) {
      var seen = {};
      u.forEach(function (c) { var v = values[c]; if (!v) return; if (seen[v] !== undefined) { bad[c] = 1; bad[seen[v]] = 1; } else seen[v] = c; });
    });
    return bad;
  }
  function render() {
    var bad = clashes(), selVal = selected >= 0 ? values[selected] : 0, peers = selected >= 0 ? E.PEERS[selected] : [];
    for (var i = 0; i < 81; i++) {
      var el = cells[i], v = values[i], given = P.puzzle[i] !== 0;
      el.className = el.className.replace(/ ?sd-(given|sel|peer|same|clash|wrong)\b/g, "");
      if (given) el.classList.add("sd-given");
      if (i === selected) el.classList.add("sd-sel");
      else if (peers.indexOf(i) >= 0) el.classList.add("sd-peer");
      if (selVal && v === selVal && i !== selected) el.classList.add("sd-same");
      if (bad[i] && !given) el.classList.add("sd-clash");
      if (el.dataset.wrong === "1" && v && v !== P.solution[i]) el.classList.add("sd-wrong"); else el.dataset.wrong = "";
      if (v) { el.textContent = v; el.setAttribute("aria-label", el.getAttribute("aria-label").replace(/:.*/, "") + ": " + v); }
      else if (notes[i]) {
        var h = '<span class="sd-notes">';
        for (var d = 1; d <= 9; d++) h += "<span>" + ((notes[i] & (1 << d)) ? d : "") + "</span>";
        el.innerHTML = h + "</span>";
      } else el.textContent = "";
    }
    // dim numbers that are all placed
    var count = new Array(10).fill(0);
    values.forEach(function (v) { count[v]++; });
    pad.querySelectorAll(".sd-num").forEach(function (b) { b.classList.toggle("sd-done", count[+b.dataset.n] >= 9); });
    drawTimer();
  }
  function fmt(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function drawTimer() {
    app.querySelector(".sd-timer").textContent = showTimer ? "⏱ " + fmt(time()) : "";
    app.querySelector(".sd-timer-toggle").textContent = showTimer ? "hide timer" : "show timer";
  }
  setInterval(function () { if (!solved && !document.hidden) drawTimer(); }, 1000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { elapsed = time(); save(); } else { timerStart = Date.now(); checkNewDay(); }
  });

  // ---------- actions ----------
  function setNotes(on) {
    notesMode = on;
    var b = app.querySelector('[data-act="notes"]');
    b.setAttribute("aria-pressed", on); b.classList.toggle("on", on);
    b.querySelector("b").textContent = on ? "on" : "off";
  }
  function enter(n) {
    if (solved || selected < 0 || P.puzzle[selected]) return;
    history.push({ i: selected, v: values[selected], n: notes[selected] });
    if (notesMode && n) {
      if (values[selected]) return;
      notes[selected] ^= (1 << n);
    } else {
      values[selected] = values[selected] === n ? 0 : n;
      if (values[selected]) {
        notes[selected] = 0;
        E.PEERS[selected].forEach(function (p) { notes[p] &= ~(1 << n); }); // tidy notes
      }
    }
    render(); save(); checkDone();
  }
  function erase() {
    if (solved || selected < 0 || P.puzzle[selected]) return;
    history.push({ i: selected, v: values[selected], n: notes[selected] });
    values[selected] = 0; notes[selected] = 0; render(); save();
  }
  function undo() {
    if (solved) return;
    var h = history.pop(); if (!h) return;
    values[h.i] = h.v; notes[h.i] = h.n; selected = h.i; render(); save();
  }
  function check() {
    if (solved) return;
    var wrong = 0, empty = 0;
    for (var i = 0; i < 81; i++) {
      if (!values[i]) empty++;
      else if (values[i] !== P.solution[i]) { wrong++; cells[i].dataset.wrong = "1"; }
    }
    render();
    say(wrong ? "Not quite: " + wrong + " number" + (wrong > 1 ? "s are" : " is") + " wrong (shown in red)." : "So far so good! " + empty + " squares to go.", wrong ? "warn" : "ok");
  }
  function say(text, kind) { msg.textContent = text; msg.className = "sd-message " + (kind || ""); }
  function checkDone() {
    for (var i = 0; i < 81; i++) if (values[i] !== P.solution[i]) return;
    elapsed = time(); solved = true; save();
    var days = store.get("o40-sudoku-solved-days", []);
    if (days.indexOf(today) < 0) { days.push(today); store.set("o40-sudoku-solved-days", days.slice(-400)); }
    selected = -1; render(); ticks(); showSolved(true);
  }
  function streak() {
    var days = store.get("o40-sudoku-solved-days", []), n = 0, d = new Date(today + "T12:00:00");
    while (days.indexOf(d.toISOString().slice(0, 10)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function showSolved(fresh) {
    var s = streak(), next = LEVEL_KEYS[LEVEL_KEYS.indexOf(level) + 1];
    msg.className = "sd-message win";
    msg.innerHTML = "<strong>" + (fresh ? "🎉 Well done! " : "✓ ") + "Solved" + (elapsed ? " in " + fmt(elapsed) : "") + ".</strong> " +
      (s > 1 ? "You're on a " + s + "-day streak. " : "") +
      "A new puzzle arrives tomorrow." + (next ? ' Fancy a challenge? <button type="button" class="sd-link" data-goto="' + next + '">Try ' + E.LEVELS[next].label + " →</button>" : "");
  }

  // ---------- events ----------
  board.addEventListener("click", function (e) {
    var c = e.target.closest(".sd-cell"); if (!c) return;
    selected = +c.dataset.i; render();
  });
  pad.addEventListener("click", function (e) { var b = e.target.closest(".sd-num"); if (b) enter(+b.dataset.n); });
  app.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-level],[data-goto],.sd-timer-toggle"); if (!t) return;
    if (t.classList.contains("sd-timer-toggle")) { showTimer = !showTimer; store.set("o40-sudoku-showtimer", showTimer); drawTimer(); return; }
    if (t.dataset.level || t.dataset.goto) { if (!solved) { elapsed = time(); save(); } level = t.dataset.level || t.dataset.goto; store.set("o40-sudoku-level", level); load(); return; }
    var a = t.dataset.act;
    if (a === "newday") {
      if (!solved) { elapsed = time(); save(); }   // keep yesterday's answers saved
      today = E.ukDateKey(); newDayBox.hidden = true; dateLabel(); load();
      return;
    }
    if (a === "undo") undo();
    else if (a === "erase") erase();
    else if (a === "notes") setNotes(!notesMode);
    else if (a === "check") check();
    else if (a === "restart") { if (t.dataset.sure) { store.set(key(), null); load(); } else { t.dataset.sure = "1"; t.textContent = "Tap again to clear your answers"; setTimeout(function () { t.dataset.sure = ""; t.textContent = "Start this puzzle again"; }, 4000); } }
    else if (a === "reveal") {
      if (solved) return;
      if (!t.dataset.sure) { t.dataset.sure = "1"; t.textContent = "Tap again to show the answer"; setTimeout(function () { t.dataset.sure = ""; t.textContent = "Show the answer"; }, 4000); return; }
      values = P.solution.slice(); elapsed = time(); solved = true; save(); render();
      say("Here's the answer. A new puzzle arrives tomorrow.", "");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input,textarea")) return;
    var k = e.key;
    if (/^[1-9]$/.test(k)) { enter(+k); e.preventDefault(); }
    else if (k === "Backspace" || k === "Delete" || k === "0") { erase(); e.preventDefault(); }
    else if ((k === "z" || k === "Z") && (e.metaKey || e.ctrlKey)) { undo(); e.preventDefault(); }
    else if (k === "n" || k === "N") setNotes(!notesMode);
    else if (k.indexOf("Arrow") === 0) {
      if (selected < 0) selected = 0;
      var r = Math.floor(selected / 9), c = selected % 9;
      if (k === "ArrowUp") r = (r + 8) % 9; if (k === "ArrowDown") r = (r + 1) % 9;
      if (k === "ArrowLeft") c = (c + 8) % 9; if (k === "ArrowRight") c = (c + 1) % 9;
      selected = r * 9 + c; render(); cells[selected].focus(); e.preventDefault();
    }
  });

  load();
})();
