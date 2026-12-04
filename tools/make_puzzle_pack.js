#!/usr/bin/env node
/* The Friday Puzzle Pack: a free printable PDF for people on the email list.
   7 large-print puzzles (NOT the same as the website's daily ones), this week's Myth Buster, and the answers.

     node tools/make_puzzle_pack.js 2026-12-11            -> puzzle-pack/2026-12-11.pdf (+ latest.pdf)
     node tools/make_puzzle_pack.js 2026-12-11 --myth hat -> choose the Myth Buster page yourself

   The Myth Buster page uses the same words as that Friday's social post (MYTHS in make_myth_post.js).
   Soft wording only; the myth text is already fact-checked there. Drawn by Google Chrome in the background. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const P = require("./make_puzzle_posts.js");
const { MYTHS } = require("./make_myth_post.js");
const SITE = path.resolve(__dirname, "..");
const Sudoku = require(path.join(SITE, "assets", "sudoku-engine.js"));

// Which Myth Buster goes out on which Friday (matches the social schedule)
const MYTH_DAYS = { "2026-12-04": "carrots", "2026-12-11": "hat", "2026-12-18": "water", "2026-12-25": "brain", "2027-01-01": "steps", "2027-01-08": "sleep", "2027-01-15": "eggs" };

const args = process.argv.slice(2);
const date = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a)) || P.ukToday();
const mi = args.indexOf("--myth"), mythKey = mi >= 0 ? args[mi + 1] : MYTH_DAYS[date];
const myth = mythKey && MYTHS[mythKey];

// ---- the 7 puzzles (seeded by the pack date, so the same date always gives the same pack) ----
const seed = (s) => `pack-${date}-${s}`;
const PUZ = [
  { game: "sudoku", level: "easy", p: Sudoku.makePuzzle(seed("s1"), "easy") },
  { game: "garden", level: "easy", p: P.Garden.makePuzzle(seed("g1"), "easy") },
  { game: "balance", level: "easy", p: P.Balance.makePuzzle(seed("b1"), "easy") },
  { game: "sudoku", level: "medium", p: Sudoku.makePuzzle(seed("s2"), "medium") },
  { game: "garden", level: "medium", p: P.Garden.makePuzzle(seed("g2"), "medium") },
  { game: "balance", level: "medium", p: P.Balance.makePuzzle(seed("b2"), "medium") },
  { game: "sudoku", level: "hard", p: Sudoku.makePuzzle(seed("s3"), "hard") },
];
const NAMES = { sudoku: "Sudoku", garden: "Garden Plots", balance: "Balance" };
const RULES = {
  sudoku: ["Fill every empty square with a number <b>1 to 9</b>.", "Each <b>row</b>, each <b>column</b> and each <b>3×3 box</b> uses 1–9 once."],
  garden: ["Draw <b>one flower</b> (or an ✗) in every <b>row</b>, every <b>column</b> and every <b>plot</b> (the areas with thick lines).", "No two flowers can <b>touch</b>, not even corner to corner."],
  balance: ["Draw a <b>circle ●</b> or a <b>square ■</b> in every empty box.", "Each row and column has the <b>same number of each</b>.", "Never <b>three of the same</b> next to each other in a row or column."],
};

// ---- grids ----
function sudokuGrid(cells, givens) {
  let h = "";
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9), c = i % 9;
    const st = `border-right:${c === 8 ? 0 : (c % 3 === 2 ? "3px" : "1px")} solid #1A1A1A;border-bottom:${r === 8 ? 0 : (r % 3 === 2 ? "3px" : "1px")} solid #1A1A1A`;
    const v = cells[i];
    h += `<div class="c" style="${st}">${v ? `<span class="${givens && givens[i] ? "giv" : "ans"}">${v}</span>` : ""}</div>`;
  }
  return `<div class="g sud">${h}</div>`;
}
function gardenGrid(p, ans) {
  const n = p.n, reg = p.regions; let h = "";
  const COL = ["#F6C9C4", "#C9E4B4", "#BFD8F0", "#F8E0A6", "#D9C8EC", "#B9E6DD", "#F4CFE3", "#E2D6C3", "#D3E7F2", "#F1D2B6"];
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n;
    const b = (x) => x ? "4px solid #1A1A1A" : "1px solid rgba(0,0,0,.25)";
    h += `<div class="c" style="background:${COL[reg[i] % COL.length]};border-top:${r ? b(reg[i - n] !== reg[i]) : 0};border-left:${c ? b(reg[i - 1] !== reg[i]) : 0}">${ans && p.solution[r] === c ? "✿" : ""}</div>`;
  }
  return `<div class="g gar" style="grid-template-columns:repeat(${n},1fr)">${h}</div>`;
}
function balanceGrid(p, ans) {
  const n = p.n; let h = "";
  for (let i = 0; i < n * n; i++) {
    const v = ans ? p.solution[i] : p.puzzle[i], given = p.puzzle[i] !== 0;
    h += `<div class="c${given ? " gv" : ""}">${v === 1 ? `<span class="dot"></span>` : v === 2 ? `<span class="sq"></span>` : ""}</div>`;
  }
  return `<div class="g bal" style="grid-template-columns:repeat(${n},1fr)">${h}</div>`;
}
function grid(x, ans) {
  if (x.game === "sudoku") return ans ? sudokuGrid(x.p.solution, x.p.puzzle) : sudokuGrid(x.p.puzzle, x.p.puzzle);
  return x.game === "garden" ? gardenGrid(x.p, ans) : balanceGrid(x.p, ans);
}

// ---- pages ----
const nice = P.niceDate(date);
const strip = (s) => String(s || "").replace(/<br>/g, " ").replace(/<(?!\/?b>)[^>]+>/g, "");
const foot = (n) => `<div class="foot"><span>Over<b>40</b>Wellness · Friday Puzzle Pack · ${nice}</span><span>Play a new puzzle every day, free: over40wellness.com/puzzles</span><span>${n}</span></div>`;
let pg = 1, pages = [];

pages.push(`<section class="page cover">
  <div class="brand"><img src="${P.LOGO}"><div>Over<b>40</b>Wellness</div></div>
  <div class="kick">Your Friday</div><h1>Puzzle Pack</h1>
  <div class="when">${nice}</div>
  <div class="box">
    <p>☕ Put the kettle on, grab a pen and print this out.</p>
    <ul>
      <li>🧩 <b>7 puzzles</b>, from easy to hard, in big print</li>
      <li>🥕 <b>This week's Myth Buster</b>: ${myth ? strip(myth.slides[0].paper.quote) : "an old health myth, busted"}</li>
      <li>✅ <b>All the answers</b> at the back (no peeking!)</li>
    </ul>
    <p class="small">These puzzles are only in this pack. They're different from the daily ones on the website.</p>
  </div>
  <p class="why">Why puzzles? In a study of over 19,000 adults aged 50 and over, people who did word or number puzzles more often scored better on memory and thinking tests. Not a magic cure, but an easy habit alongside moving, good sleep and a decent diet.</p>
  ${foot(pg++)}
</section>`);

PUZ.forEach((x, i) => {
  pages.push(`<section class="page puz">
  <div class="head"><div class="num">${i + 1}</div><div><div class="name">${NAMES[x.game]}</div><div class="lvl ${x.level}">${x.level}</div></div><div class="time">Time: ________</div></div>
  <div class="rules">${RULES[x.game].map(r => `<p>${r}</p>`).join("")}</div>
  <div class="gwrap">${grid(x, false)}</div>
  ${foot(pg++)}
</section>`);
});

if (myth) {
  const s = myth.slides, truth = s.find(x => x.pill === "The truth"), todo = s.find(x => x.pill === "What to do instead");
  const origin = s[1];
  pages.push(`<section class="page myth">
  <div class="mk">Myth Buster</div>
  <div class="paper"><div class="emo">${s[0].paper.emo}</div><div class="q">${s[0].paper.quote}</div><div class="who">– ${s[0].paper.who}</div><div class="stamp">MYTH BUSTED</div></div>
  <h3>${origin.pill}</h3>
  ${origin.stat ? `<p><b>${origin.stat[0]}:</b> ${origin.stat[1]}</p>` : `<p>${strip(origin.h2)}</p>`}
  ${origin.list ? `<ul>${origin.list.map(l => `<li>${l[0]} ${l[1]}</li>`).join("")}</ul>` : ""}
  ${origin.small ? `<p class="small">${strip(origin.small)}</p>` : ""}
  <h3>The truth</h3><p><b>${strip(truth.h2)}.</b> ${truth.sub}</p>
  <h3>${strip(todo.h2)}</h3><ul>${todo.list.map(l => `<li>${l[0]} ${l[1]}</li>`).join("")}</ul>
  <p class="small">General information, not medical advice. A new Myth Buster every Friday.</p>
  ${foot(pg++)}
</section>`);
}

pages.push(`<section class="page answers">
  <h2>The answers</h2>
  <div class="agrid">${PUZ.map((x, i) => `<div class="a"><div class="an">${i + 1}. ${NAMES[x.game]} <span>(${x.level})</span></div>${grid(x, true)}</div>`).join("")}
  <div class="a next"><p><b>How did you get on?</b></p><p>Tell us your times on Facebook or Instagram: <b>@over40wellness_</b></p><p>Your next pack arrives <b>next Friday</b>.</p><p>Can't wait? There's a new puzzle every day at <b>over40wellness.com/puzzles</b></p></div></div>
  ${foot(pg++)}
</section>`);

const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:16mm 16mm 22mm;position:relative;page-break-after:always;overflow:hidden}
.foot{position:absolute;left:16mm;right:16mm;bottom:9mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#5F6368;border-top:1px solid #DDD;padding-top:2.5mm}
.foot b{color:#3B6D11}
.cover{background:linear-gradient(170deg,#EAF3DE 0%,#F7F5EE 60%,#FBF8F1 100%);text-align:center}
.brand{display:flex;align-items:center;justify-content:center;gap:4mm;font-size:20pt;font-weight:400}.brand b{color:#3B6D11;font-weight:800}.brand img{height:13mm}
.kick{margin-top:22mm;font-size:22pt;font-weight:700;color:#3B6D11;letter-spacing:3px;text-transform:uppercase}
.cover h1{font-size:56pt;font-weight:800;letter-spacing:-1.5px;line-height:1}
.when{margin-top:4mm;font-size:16pt;color:#5F6368}
.box{margin:16mm auto 0;width:150mm;background:#fff;border-radius:6mm;padding:9mm 10mm;text-align:left;box-shadow:0 3mm 10mm rgba(40,60,20,.12);font-size:14pt;line-height:1.5}
.box ul{list-style:none;margin:4mm 0}.box li{margin:2.5mm 0}
.small{font-size:10.5pt;color:#5F6368;margin-top:3mm}
.why{margin:14mm auto 0;width:150mm;font-size:10.5pt;color:#5F6368;line-height:1.5}
.head{display:flex;align-items:center;gap:5mm}
.num{width:15mm;height:15mm;border-radius:50%;background:#3B6D11;color:#fff;font-size:22pt;font-weight:800;display:flex;align-items:center;justify-content:center}
.name{font-size:26pt;font-weight:800;line-height:1.1}
.lvl{display:inline-block;margin-top:1mm;font-size:10pt;font-weight:800;text-transform:uppercase;letter-spacing:2px;padding:.6mm 3mm;border-radius:3mm;color:#fff;background:#6AA84F}.lvl.medium{background:#E8A33E}.lvl.hard{background:#C0392B}
.time{margin-left:auto;font-size:14pt;color:#5F6368}
.rules{margin-top:7mm;font-size:13.5pt;line-height:1.5;background:#F4FAF0;border-left:2mm solid #3B6D11;padding:4mm 6mm;border-radius:2mm}
.gwrap{display:flex;justify-content:center;margin-top:10mm}
.g{display:grid;width:165mm;height:165mm;border:4px solid #1A1A1A}
.sud{grid-template-columns:repeat(9,1fr)}
.c{display:flex;align-items:center;justify-content:center}
.sud .c span{font-size:24pt;font-weight:700}.sud .c .ans{color:#3B6D11;font-weight:600}
.gar .c{font-size:26pt;color:#C2185B}
.bal{gap:0}.bal .c{border:1px solid #999}.bal .c.gv{background:#ECECEC}
.dot{width:55%;height:55%;border-radius:50%;background:#1A1A1A}.sq{width:52%;height:52%;background:#1A1A1A}
.myth{background:#FBF5E6}
.mk{font-size:24pt;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#C8102E;text-align:center}
.paper{position:relative;margin:7mm auto 9mm;width:150mm;background:#fff;border-radius:3mm;padding:8mm 10mm 22mm;transform:rotate(-1.5deg);box-shadow:0 3mm 8mm rgba(0,0,0,.18)}
.paper .emo{position:absolute;right:6mm;top:-9mm;font-size:34pt;transform:rotate(15deg)}
.paper .q{font-size:19pt;font-weight:800;padding-right:16mm;line-height:1.2}.paper .who{margin-top:2mm;font-style:italic;color:#7A6F5C}
.stamp{position:absolute;right:12mm;bottom:4mm;transform:rotate(-8deg);border:1.2mm solid #C8102E;outline:.5mm solid #C8102E;outline-offset:1mm;color:#C8102E;font-size:20pt;font-weight:800;letter-spacing:2px;padding:.5mm 4mm;border-radius:2mm}
.myth h3{margin-top:6mm;font-size:15pt;color:#3B6D11}.myth p,.myth li{font-size:12.5pt;line-height:1.5;margin-top:2mm}.myth ul{list-style:none}
.answers h2{font-size:26pt;font-weight:800;margin-bottom:6mm}
.agrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm 6mm}
.a .an{font-size:10.5pt;font-weight:800;margin-bottom:2mm}.a .an span{font-weight:400;color:#5F6368}
.a .g{width:54mm;height:54mm;border-width:2px}
.a .sud .c span{font-size:10pt}.a .gar .c{font-size:11pt}.a .sud .c{border-width:0}
.a .sud .c{border-right:1px solid #999!important;border-bottom:1px solid #999!important}
.next{background:#F4FAF0;border-radius:4mm;padding:4mm;font-size:10.5pt;line-height:1.45}.next p{margin-bottom:2mm}`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet"><style>${CSS}</style></head><body>${pages.join("\n")}</body></html>`;
const outDir = path.join(SITE, "puzzle-pack");
fs.mkdirSync(outDir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "o40-pack-")), f = path.join(tmp, "pack.html"), out = path.join(outDir, `${date}.pdf`);
fs.writeFileSync(f, html);
execFileSync(P.CHROME, ["--headless=new", "--disable-gpu", "--user-data-dir=" + path.join(tmp, "chrome"), "--no-pdf-header-footer", "--virtual-time-budget=8000", "--print-to-pdf=" + out, "file://" + f], { stdio: "ignore" });
fs.copyFileSync(out, path.join(outDir, "latest.pdf"));
// small cover picture for the sign-up box on the puzzle pages (images/puzzle-pack-cover.png)
const shot = path.join(tmp, "cover.png");
execFileSync(P.CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--user-data-dir=" + path.join(tmp, "chrome"), "--window-size=794,700", "--virtual-time-budget=8000", "--screenshot=" + shot, "file://" + f], { stdio: "ignore" });
execFileSync("magick", [shot, "-resize", "260x", path.join(SITE, "images", "puzzle-pack-cover.png")]);
if (process.env.PACK_HTML) fs.copyFileSync(f, process.env.PACK_HTML);
console.log(`made ${out} (${pages.length} pages${myth ? ", Myth Buster: " + mythKey : ", no Myth Buster page"})`);
