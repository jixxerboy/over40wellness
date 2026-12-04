#!/usr/bin/env node
/* Makes social-media pictures of the daily puzzles, using the SAME puzzle maker as the website,
   so the picture always matches what people find on the site that day.

     node tools/make_puzzle_posts.js                 -> pictures for today
     node tools/make_puzzle_posts.js 2026-12-05 7    -> 7 days starting 5 Dec

   For each day it makes, in social/puzzle-posts/<date>/:
     garden-puzzle.png   balance-puzzle.png    (today's Easy puzzle, unsolved: "Can you solve it?")
     garden-answer.png   balance-answer.png    (the answer, to post the next day)
     captions.md                               (post text + first comment with the link)
   Size 1080 x 1350 (portrait, best for Facebook and Instagram feeds).
   Pictures are drawn by Google Chrome in the background (no window opens). */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");

const SITE = path.resolve(__dirname, "..");
const OUT_ROOT = path.resolve(SITE, "..", "social", "puzzle-posts");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const Garden = require(path.join(SITE, "assets", "garden.js"));
const Balance = require(path.join(SITE, "assets", "balance.js"));
const LOGO = "data:image/png;base64," + fs.readFileSync(path.join(SITE, "images", "logo.png")).toString("base64");
const PLOT_COLOURS = ["#F6C9C4", "#C9E4B4", "#BFD8F0", "#F8E0A6", "#D9C8EC", "#B9E6DD", "#F4CFE3", "#E2D6C3", "#D3E7F2", "#F1D2B6"];

function ukToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function addDays(key, n) { const d = new Date(key + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function niceDate(key) { return new Date(key + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); }

// ---------- grids ----------
const FLOWER = `<svg viewBox="0 0 40 40" width="74%" height="74%"><g fill="#fff" stroke="#E2A400" stroke-width="1.5">` +
  [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="20" cy="9.5" rx="6" ry="9" transform="rotate(${a} 20 20)"/>`).join("") +
  `</g><circle cx="20" cy="20" r="6.5" fill="#F4B400" stroke="#C98F00" stroke-width="1.5"/></svg>`;

function gardenGrid(p, showAnswer) {
  const n = p.n, reg = p.regions; let cells = "";
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n;
    const b = (cond) => cond ? "5px solid #1A1A1A" : "1px solid rgba(0,0,0,0.13)";
    const style = `background:${PLOT_COLOURS[reg[i] % PLOT_COLOURS.length]};` +
      `border-top:${r === 0 ? "0" : b(reg[i - n] !== reg[i])};border-left:${c === 0 ? "0" : b(reg[i - 1] !== reg[i])};`;
    cells += `<div class="cell" style="${style}">${showAnswer && p.solution[r] === c ? FLOWER : ""}</div>`;
  }
  return `<div class="grid garden" style="grid-template-columns:repeat(${n},1fr)">${cells}</div>`;
}
function balanceGrid(p, showAnswer) {
  const n = p.n; let cells = "";
  for (let i = 0; i < n * n; i++) {
    const v = showAnswer ? p.solution[i] : p.puzzle[i], given = p.puzzle[i] !== 0;
    const mark = v === 1 ? `<span class="dot g${given ? "" : " added"}"></span>` : v === 2 ? `<span class="dot o${given ? "" : " added"}"></span>` : "";
    cells += `<div class="cell${given ? " given" : ""}">${mark}</div>`;
  }
  return `<div class="grid balance" style="grid-template-columns:repeat(${n},1fr)">${cells}</div>`;
}

// ---------- page ----------
function page({ game, title, headline, rules, grid, date, answer }) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;background:linear-gradient(165deg,#EAF3DE 0%,#F7F5EE 55%,#FBF8F1 100%);display:flex;flex-direction:column;align-items:center;padding:44px 70px 36px}
.top{display:flex;align-items:center;gap:16px;align-self:flex-start}
.top img{height:58px}
.brand{font-size:34px;font-weight:800;color:#3B6D11;letter-spacing:-0.5px}.brand span{color:#1A1A1A;font-weight:400}
.pill{margin-top:28px;background:#3B6D11;color:#fff;font-weight:800;font-size:24px;letter-spacing:3px;text-transform:uppercase;padding:10px 26px;border-radius:40px}
.pill.answer{background:#E8772E}
h1{margin-top:18px;font-size:62px;line-height:1.08;font-weight:800;letter-spacing:-1.5px;text-align:center}
.card{margin-top:30px;background:#fff;border-radius:28px;padding:26px;box-shadow:0 18px 50px rgba(40,60,20,0.16)}
.grid{display:grid;width:600px;height:600px}
.garden{border:6px solid #1A1A1A;border-radius:12px;overflow:hidden}
.garden .cell{display:flex;align-items:center;justify-content:center}
.balance{gap:8px;background:#E3E9DC;padding:10px;border-radius:16px}
.balance .cell{background:#fff;border-radius:10px;display:flex;align-items:center;justify-content:center}
.balance .cell.given{background:#EEF2EA}
.dot{width:62%;height:62%}
.dot.g{background:#3B6D11;border-radius:50%}
.dot.o{background:#E8772E;border-radius:22%;width:56%;height:56%}
.rules{margin-top:26px;font-size:28px;line-height:1.4;text-align:center;color:#3c4043;max-width:900px}
.rules b{color:#1A1A1A}
.foot{margin-top:28px;width:100%;display:flex;justify-content:space-between;align-items:center;background:#3B6D11;color:#fff;border-radius:22px;padding:24px 34px}
.foot .play{font-size:34px;font-weight:800}
.foot .site{font-size:26px;font-weight:600;opacity:.92;text-align:right;line-height:1.3}
.date{margin-top:14px;font-size:22px;color:#5F6368}
</style></head><body>
<div class="top"><img src="${LOGO}"><div class="brand">Over40<span>Wellness</span></div></div>
<div class="pill${answer ? " answer" : ""}">${title}</div>
<h1>${headline}</h1>
<div class="card">${grid}</div>
<p class="rules">${rules}</p>
<div class="foot"><div class="play">${answer ? "Today's puzzle is ready" : "Play free, no sign-up"}</div><div class="site">over40wellness.com/puzzles</div></div>
<div class="date">${answer ? "Answer to the Easy puzzle for " : "Easy puzzle for "}${niceDate(date)} · a new one every day</div>
</body></html>`;
}

function shoot(html, outPng, tmp) {
  const f = path.join(tmp, path.basename(outPng, ".png") + ".html");
  fs.writeFileSync(f, html);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--user-data-dir=" + path.join(tmp, "chrome"), "--window-size=1080,1350", "--virtual-time-budget=6000",
    "--screenshot=" + outPng, "file://" + f], { stdio: "ignore" });
}

// Approved 3 Dec 2026 (Simon): every puzzle post starts with WHY we post puzzles.
// Study: Brooker et al. 2019, PROTECT study, 19,078 adults aged 50-93 (an association, not proof).
// Keep the soft wording: "scored better", "not a magic cure". Never say puzzles improve memory or prevent dementia.
const WHY = "🧩 Why do we post puzzles? In a study of over 19,000 adults aged 50 and over, people who did word or number puzzles more often scored better on memory and thinking tests. It's not a magic cure, but it's an easy daily habit that works best alongside exercise, good sleep and a decent diet. Have a go and tell us how you got on!";
const TAGS = "#puzzle #dailypuzzle #logicpuzzle #brainteaser #over40 #over50";

function captions(date) {
  return `# Puzzle posts for ${niceDate(date)}

Post each puzzle picture ON this date (it matches the site's Easy puzzle for this day). One picture per post.
Same text on Facebook AND Instagram. Every post starts with the "Why do we post puzzles?" paragraph.
Times: Garden Plots 08:30, Balance 12:30. Never boost.

## Garden Plots (08:30) · picture: garden-puzzle.png
${WHY}

🌼 New daily puzzle! Can you solve today's Garden Plots? Plant one flower in every row, every column and every coloured plot. No two flowers can touch, not even corner to corner.

Tell us your time in the comments 👇

Play free, no sign-up, with Medium and Hard levels too: over40wellness.com/puzzles

${TAGS}

## Balance (12:30) · picture: balance-puzzle.png
${WHY}

🟢 New daily puzzle! Can you solve today's Balance? Fill every square green or orange. Every row and column has the same number of each, and never three of the same colour in a row.

Tell us your time in the comments 👇

Play free, no sign-up, with Medium and Hard levels too: over40wellness.com/puzzles

${TAGS}
`;
}

module.exports = { WHY, TAGS, gardenGrid, balanceGrid, niceDate, addDays, ukToday, LOGO, Garden, Balance, CHROME, OUT_ROOT };

// ---------- run ----------
if (require.main === module) {
const start = process.argv[2] || ukToday();
const days = parseInt(process.argv[3] || "1", 10);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "o40-puzzle-posts-"));
for (let d = 0; d < days; d++) {
  const date = addDays(start, d), out = path.join(OUT_ROOT, date);
  fs.mkdirSync(out, { recursive: true });
  const g = Garden.makePuzzle(date, "easy"), b = Balance.makePuzzle(date, "easy");
  const gRules = "Plant <b>one flower</b> in every <b>row</b>, <b>column</b> and <b>coloured plot</b>.<br>No two flowers can touch, not even corner to corner.";
  const bRules = "Fill every square <b>green</b> or <b>orange</b>. Each row and column has the<br><b>same number of each</b>, and never <b>three in a row</b>.";
  shoot(page({ title: "Daily Garden Plots", headline: "Can you solve<br>today's puzzle?", rules: gRules, grid: gardenGrid(g, false), date }), path.join(out, "garden-puzzle.png"), tmp);
  shoot(page({ title: "Garden Plots · Answer", headline: "Did you get it?", rules: gRules, grid: gardenGrid(g, true), date, answer: true }), path.join(out, "garden-answer.png"), tmp);
  shoot(page({ title: "Daily Balance", headline: "Can you solve<br>today's puzzle?", rules: bRules, grid: balanceGrid(b, false), date }), path.join(out, "balance-puzzle.png"), tmp);
  shoot(page({ title: "Balance · Answer", headline: "Did you get it?", rules: bRules, grid: balanceGrid(b, true), date, answer: true }), path.join(out, "balance-answer.png"), tmp);
  fs.writeFileSync(path.join(out, "captions.md"), captions(date));
  console.log("made", path.relative(path.resolve(SITE, ".."), out));
}
fs.rmSync(tmp, { recursive: true, force: true });
}
