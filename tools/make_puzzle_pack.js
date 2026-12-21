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
  balance: ["Draw a <b>green circle <span class=\"k kg\"></span></b> or an <b>orange square <span class=\"k ko\"></span></b> in every empty box (a pencil circle or square is fine too).", "Each row and column has the <b>same number of each</b>.", "Never <b>three of the same</b> next to each other in a row or column."],
};

// ---- grids ----
function sudokuGrid(cells, givens) {
  let h = "";
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9), c = i % 9;
    const cls = "c" + (c === 8 ? " nr" : c % 3 === 2 ? " br" : "") + (r === 8 ? " nb" : r % 3 === 2 ? " bb" : "");
    const v = cells[i];
    h += `<div class="${cls}">${v ? `<span class="${givens && givens[i] ? "giv" : "ans"}">${v}</span>` : ""}</div>`;
  }
  return `<div class="g sud">${h}</div>`;
}
function gardenGrid(p, ans) {
  const n = p.n, reg = p.regions; let h = "";
  const COL = ["#F6C9C4", "#C9E4B4", "#BFD8F0", "#F8E0A6", "#D9C8EC", "#B9E6DD", "#F4CFE3", "#E2D6C3", "#D3E7F2", "#F1D2B6"];
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n;
    const b = (x) => x ? "4px solid #1A1A1A" : "1px solid rgba(0,0,0,.25)";
    h += `<div class="c" style="background:${COL[reg[i] % COL.length]};border-top:${r ? b(reg[i - n] !== reg[i]) : 0};border-left:${c ? b(reg[i - 1] !== reg[i]) : 0}">${ans && p.solution[r] === c ? "🌼" : ""}</div>`;
  }
  return `<div class="g gar" style="grid-template-columns:repeat(${n},1fr)">${h}</div>`;
}
function balanceGrid(p, ans) {
  const n = p.n; let h = "";
  for (let i = 0; i < n * n; i++) {
    const v = ans ? p.solution[i] : p.puzzle[i], given = p.puzzle[i] !== 0;
    h += `<div class="c${given ? " gv" : ""}">${v === 1 ? `<span class="dot dg"></span>` : v === 2 ? `<span class="dot do"></span>` : ""}</div>`;
  }
  return `<div class="g bal" style="grid-template-columns:repeat(${n},1fr)">${h}</div>`;
}
function grid(x, ans) {
  if (x.game === "sudoku") return ans ? sudokuGrid(x.p.solution, x.p.puzzle) : sudokuGrid(x.p.puzzle, x.p.puzzle);
  return x.game === "garden" ? gardenGrid(x.p, ans) : balanceGrid(x.p, ans);
}

// ---- pages ----  (redesigned 4 Dec 2026: Simon said the plain version was "too plain")
// Colours match the Puzzles page: Sudoku blue, Balance orange, Garden green. The Santa brain shows 1 Dec - 6 Jan.
const nice = P.niceDate(date);
const strip = (s) => String(s || "").replace(/<br>/g, " ").replace(/<(?!\/?b>)[^>]+>/g, "");
const img64 = (f) => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, f)).toString("base64");
const md = date.slice(5), festive = md >= "12-01" || md <= "01-06";
const CHAR = festive ? { wave: img64("brain-character-santa.png"), pencil: img64("brain-character-santa-pencil.png"), think: img64("brain-character-santa-thinking.png") } : null;
const GAME = { sudoku: { col: "#3E5C8A", tint: "#E7EEF8", icon: "🔢" }, balance: { col: "#C2662A", tint: "#FBEADB", icon: "●■" }, garden: { col: "#3B6D11", tint: "#EAF3DE", icon: "🌼" } };
const STARS = { easy: "★☆☆", medium: "★★☆", hard: "★★★" };
const TIPS = {
  sudoku: "Tip: start with the row, column or box that has the most numbers already.",
  garden: "Tip: start with the smallest plot. Its flower can only go in a few places.",
  balance: "Tip: two the same side by side? The squares either end must be the other shape.",
};
const foot = (n) => `<div class="foot"><span>Over<b>40</b>Wellness · Friday Puzzle Pack · ${nice}</span><span>A new puzzle every day, free: <b>over40wellness.com/puzzles</b></span><span class="pn">${n}</span></div>`;
const snow = festive ? `<div class="snow">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;font-size:${8 + (i * 7) % 12}pt;opacity:${0.25 + ((i * 3) % 5) / 10}">${i % 3 ? "•" : "❄"}</i>`).join("")}</div>` : "";
let pg = 1, pages = [];

pages.push(`<section class="page cover">
  <div class="hero">${snow}
    <div class="brand"><img src="${P.LOGO}"><div>Over<b>40</b>Wellness</div></div>
    <div class="htext"><div class="kick">Your Friday</div><h1>Puzzle<br><em>Pack</em></h1><div class="when">${nice}</div></div>
    ${CHAR ? `<img class="hchar" src="${CHAR.wave}">` : ""}
  </div>
  <div class="inside">
    <p class="kettle">☕ Put the kettle on, grab a pen and enjoy.</p>
    <div class="tiles">
      <div class="tile t1"><div class="big">7</div><div><b>Puzzles</b><br>easy to hard, in big print</div></div>
      <div class="tile t2"><div class="big">1</div><div><b>Myth Buster</b><br>${myth ? strip(myth.slides[0].paper.quote) : "an old health myth, busted"}</div></div>
      <div class="tile t3"><div class="big">✓</div><div><b>All the answers</b><br>at the back (no peeking!)</div></div>
    </div>
    <div class="contents">
      <div class="ch">In this pack</div>
      ${PUZ.map((x, i) => `<div class="row"><span class="dotn" style="background:${GAME[x.game].col}">${i + 1}</span><span class="rn">${NAMES[x.game]}</span><span class="lv ${x.level}">${x.level}</span><span class="st">${STARS[x.level]}</span></div>`).join("")}
      ${myth ? `<div class="row"><span class="dotn" style="background:#C8102E">!</span><span class="rn">Myth Buster</span><span class="lv my">myth</span><span class="st"></span></div>` : ""}
    </div>
    <p class="why"><b>Why puzzles?</b> In a study of over 19,000 adults aged 50 and over, people who did word or number puzzles more often scored better on memory and thinking tests. Not a magic cure, but an easy habit alongside moving, good sleep and a decent diet.</p>
    <p class="excl">These puzzles are only in this pack. They're different from the daily ones on the website.</p>
  </div>
  ${foot(pg++)}
</section>`);

PUZ.forEach((x, i) => {
  const g = GAME[x.game], peek = CHAR ? (i % 2 ? CHAR.think : CHAR.pencil) : "";
  pages.push(`<section class="page puz" style="--gc:${g.col};--gt:${g.tint}">
  <div class="band">
    <div class="num">${i + 1}</div>
    <div class="bt"><div class="name">${NAMES[x.game]}</div><div class="meta"><span class="lv ${x.level}">${x.level}</span><span class="st">${STARS[x.level]}</span><span class="of">Puzzle ${i + 1} of 7</span></div></div>
    <div class="time"><span>My time</span><div class="tb"></div></div>
    ${peek ? `<img class="peek" src="${peek}">` : `<div class="gicon">${g.icon}</div>`}
  </div>
  <div class="rules"><div class="rh">How to play</div>${RULES[x.game].map(r => `<p>${r}</p>`).join("")}</div>
  <div class="gwrap"><div class="frame">${grid(x, false)}</div></div>
  <div class="tip">💡 ${TIPS[x.game]}</div>
  ${foot(pg++)}
</section>`);
});

if (myth) {
  const s = myth.slides, truth = s.find(x => x.pill === "The truth"), todo = s.find(x => x.pill === "What to do instead");
  const origin = s[1];
  pages.push(`<section class="page myth">
  <div class="band mb"><div class="mk">Myth Buster</div><div class="msub">An old health saying, checked against the evidence</div></div>
  <div class="paper"><div class="emo">${s[0].paper.emo}</div><div class="q">${s[0].paper.quote}</div><div class="who">– ${s[0].paper.who}</div><div class="stamp">MYTH BUSTED</div></div>
  <div class="mcard"><h3>📜 ${origin.pill}</h3>
  ${origin.stat ? `<p><b>${origin.stat[0]}:</b> ${origin.stat[1]}</p>` : `<p>${strip(origin.h2)}</p>`}
  ${origin.list ? `<ul>${origin.list.map(l => `<li>${l[0]} ${l[1]}</li>`).join("")}</ul>` : ""}
  ${origin.small ? `<p class="small">${strip(origin.small)}</p>` : ""}</div>
  <div class="mcard tr"><h3>🔍 The truth</h3><p><b>${strip(truth.h2)}.</b> ${truth.sub}</p></div>
  <div class="mcard dt"><h3>👍 ${strip(todo.h2)}</h3><ul>${todo.list.map(l => `<li>${l[0]} ${l[1]}</li>`).join("")}</ul></div>
  <p class="small c">General information, not medical advice. A new Myth Buster every Friday.</p>
  ${foot(pg++)}
</section>`);
}

pages.push(`<section class="page answers">
  <div class="band ab"><div class="mk2">The answers</div><div class="msub">No peeking until you've had a go!</div></div>
  <div class="agrid">${PUZ.map((x, i) => `<div class="a" style="--gc:${GAME[x.game].col};--gt:${GAME[x.game].tint}"><div class="an"><span class="dotn">${i + 1}</span>${NAMES[x.game]} <span class="lvs">${x.level}</span></div>${grid(x, true)}</div>`).join("")}
  <div class="a next">${CHAR ? `<img src="${CHAR.wave}">` : ""}<p><b>How did you get on?</b></p><p>Tell us your times on Facebook or Instagram: <b>@over40wellness_</b></p><p>Your next pack arrives <b>next Friday</b>.</p></div></div>
  ${foot(pg++)}
</section>`);

const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:0 14mm 22mm;position:relative;page-break-after:always;overflow:hidden;background:#fff}
.foot{position:absolute;left:0;right:0;bottom:0;height:13mm;display:flex;align-items:center;justify-content:space-between;padding:0 14mm;font-size:8.5pt;color:#fff;background:#17432A}
.foot b{color:#FFD66B}.foot .pn{background:#FFD66B;color:#17432A;font-weight:800;border-radius:50%;width:7mm;height:7mm;display:flex;align-items:center;justify-content:center}
.lv{display:inline-block;font-size:9.5pt;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;padding:.6mm 3mm;border-radius:3mm;color:#fff;background:#5E9E3A}.lv.medium{background:#E0962E}.lv.hard{background:#C0392B}.lv.my{background:#C8102E}
.st{color:#E0962E;font-size:13pt;letter-spacing:1px}

/* cover */
.cover{padding:0}
.hero{position:relative;height:116mm;background:radial-gradient(120% 140% at 80% 0%,#2E6B3A 0%,#17432A 50%,#0F2E1D 100%);color:#fff;overflow:hidden;padding:12mm 14mm}
.hero.plain{background:linear-gradient(150deg,#3B6D11,#27500A)}
.snow{position:absolute;inset:0}.snow i{position:absolute;color:#fff;font-style:normal}
.brand{position:relative;display:inline-flex;align-items:center;gap:3mm;font-size:15pt;background:#fff;color:#1A1A1A;border-radius:10mm;padding:2mm 6mm 2mm 4mm}.brand b{color:#3B6D11;font-weight:800}.brand img{height:8mm}
.htext{position:relative;margin-top:10mm}
.kick{font-size:17pt;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:#CFE6B8}
.cover h1{font-size:66pt;font-weight:800;line-height:.95;letter-spacing:-2px;margin-top:2mm}.cover h1 em{font-style:normal;color:#FFD66B}
.when{display:inline-block;margin-top:6mm;font-size:13pt;font-weight:600;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);border-radius:8mm;padding:1.5mm 5mm}
.hchar{position:absolute;right:8mm;bottom:2mm;width:86mm;filter:drop-shadow(0 4mm 5mm rgba(0,0,0,.35))}
.inside{padding:6mm 14mm 0}
.kettle{text-align:center;font-size:15pt;font-weight:700;color:#17432A}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:5mm}
.tile{border-radius:4mm;padding:4mm;display:flex;gap:3mm;align-items:center;font-size:10.5pt;line-height:1.35}
.tile .big{font-size:26pt;font-weight:800;line-height:1;min-width:10mm;text-align:center}
.t1{background:#E7EEF8}.t1 .big{color:#3E5C8A}.t2{background:#FDE7E9}.t2 .big{color:#C8102E}.t3{background:#EAF3DE}.t3 .big{color:#3B6D11}
.contents{margin-top:5mm;border:1.5px solid #E3E6E0;border-radius:4mm;padding:3mm 6mm}
.contents .ch{font-size:10pt;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#5F6368;margin-bottom:1mm}
.row{display:flex;align-items:center;gap:3mm;padding:.9mm 0;border-bottom:1px dashed #E3E6E0;font-size:11.5pt}.row:last-child{border:0}
.dotn{width:6.5mm;height:6.5mm;border-radius:50%;color:#fff;font-weight:800;font-size:10pt;display:inline-flex;align-items:center;justify-content:center;flex:none}
.rn{font-weight:700;flex:1}.row .lv{font-size:8pt;padding:.3mm 2.5mm}.row .st{width:18mm;text-align:right;font-size:11pt}
.why{margin-top:5mm;font-size:9.5pt;color:#4a3d52;line-height:1.5;background:#F1E8F5;border-radius:3mm;padding:3mm 5mm}.why b{color:#7A4E8C}
.excl{margin-top:2.5mm;font-size:9pt;color:#5F6368;text-align:center}

/* puzzle pages */
.band{margin:0 -14mm;height:36mm;background:var(--gc);color:#fff;display:flex;align-items:center;gap:5mm;padding:0 14mm;position:relative}
.num{width:17mm;height:17mm;border-radius:50%;background:#fff;color:var(--gc);font-size:24pt;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}
.name{font-size:28pt;font-weight:800;line-height:1.05}
.meta{display:flex;align-items:center;gap:3mm;margin-top:1.5mm}.band .st{color:#FFD66B}.of{font-size:10pt;opacity:.85}
.band .lv{background:rgba(255,255,255,.22)}
.time{margin-left:auto;margin-right:40mm;text-align:center;font-size:9pt;font-weight:700;text-transform:uppercase;letter-spacing:1px}
.tb{width:30mm;height:10mm;background:#fff;border-radius:2mm;margin-top:1mm}
.peek{position:absolute;right:6mm;bottom:-6mm;height:40mm;filter:drop-shadow(0 2mm 3mm rgba(0,0,0,.3))}
.gicon{position:absolute;right:14mm;font-size:34pt}
.rules{margin-top:6mm;background:var(--gt);border-radius:4mm;padding:4mm 6mm;font-size:12.5pt;line-height:1.45}
.rh{font-size:9.5pt;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:var(--gc);margin-bottom:1mm}
.gwrap{display:flex;justify-content:center;margin-top:6mm}
.frame{background:var(--gc);padding:3mm;border-radius:4mm}
.g{display:grid;width:158mm;height:158mm;border:3px solid #1A1A1A;background:#fff}
.sud{grid-template-columns:repeat(9,1fr)}
.c{display:flex;align-items:center;justify-content:center}
/* grids use the live games' colours (assets/sudoku.css, garden.css, balance.css) */
.sud .c{border-right:1px solid #C9CFC4;border-bottom:1px solid #C9CFC4}
.sud .c.br{border-right:3px solid #1A1A1A}.sud .c.bb{border-bottom:3px solid #1A1A1A}.sud .c.nr{border-right:0}.sud .c.nb{border-bottom:0}
.sud .c span{font-size:24pt;font-weight:700;color:#1A1A1A}.sud .c .ans{color:#3B6D11;font-weight:600}
.gar .c{font-size:24pt}
.g.bal{gap:1.5mm;padding:2mm;background:#E3E9DC;border:0;border-radius:3mm}.bal .c{background:#fff;border-radius:2mm}.bal .c.gv{background:#EEF2EA}
.dot{width:62%;height:62%}.dot.dg{background:#3B6D11;border-radius:50%}.dot.do{background:#E8772E;border-radius:22%;width:56%;height:56%}
.k{display:inline-block;width:3.6mm;height:3.6mm;vertical-align:-.4mm}.k.kg{background:#3B6D11;border-radius:50%}.k.ko{background:#E8772E;border-radius:.8mm}
.tip{margin:5mm auto 0;width:164mm;font-size:10.5pt;color:#5F6368;text-align:center}

/* myth */
.mb{background:#C8102E;flex-direction:column;align-items:flex-start;justify-content:center;gap:1mm;height:30mm}
.mk,.mk2{font-size:26pt;font-weight:800;letter-spacing:4px;text-transform:uppercase}.msub{font-size:11pt;opacity:.9}
.myth{background:#FBF5E6}
.paper{position:relative;margin:9mm auto 7mm;width:150mm;background:#fff;border-radius:3mm;padding:8mm 10mm 22mm;transform:rotate(-1.5deg);box-shadow:0 3mm 8mm rgba(0,0,0,.18)}
.paper .emo{position:absolute;right:6mm;top:-9mm;font-size:34pt;transform:rotate(15deg)}
.paper .q{font-size:19pt;font-weight:800;padding-right:16mm;line-height:1.2}.paper .who{margin-top:2mm;font-style:italic;color:#7A6F5C}
.stamp{position:absolute;right:12mm;bottom:4mm;transform:rotate(-8deg);border:1.2mm solid #C8102E;outline:.5mm solid #C8102E;outline-offset:1mm;color:#C8102E;font-size:20pt;font-weight:800;letter-spacing:2px;padding:.5mm 4mm;border-radius:2mm}
.mcard{background:#fff;border-radius:3mm;padding:3.5mm 6mm;margin-top:4mm;border-left:2mm solid #E0962E}.mcard.tr{border-color:#3E5C8A}.mcard.dt{border-color:#3B6D11}
.mcard h3{font-size:13.5pt;color:#1A1A1A}.myth p,.myth li{font-size:11.5pt;line-height:1.45;margin-top:1.5mm}.myth ul{list-style:none}
.small{font-size:9.5pt;color:#5F6368;margin-top:3mm}.small.c{text-align:center}

/* answers */
.ab{background:#17432A;flex-direction:column;align-items:flex-start;justify-content:center;gap:1mm;height:30mm}
.agrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm 6mm;margin-top:7mm}
.a{background:var(--gt);border-radius:3mm;padding:3mm}
.a .an{font-size:10.5pt;font-weight:800;margin-bottom:2mm;display:flex;align-items:center;gap:2mm}.a .an .dotn{background:var(--gc);width:5.5mm;height:5.5mm;font-size:8.5pt}.lvs{font-weight:400;color:#5F6368;font-size:9pt}
.a .g{width:100%;height:auto;aspect-ratio:1;border-width:2px}
.a .sud .c span{font-size:9.5pt}.a .gar .c{font-size:10pt}
.a .sud .c.br{border-right-width:2px}.a .sud .c.bb{border-bottom-width:2px}
.a .g.bal{gap:.8mm;padding:1mm;border-radius:2mm}.a .bal .c{border-radius:1mm}

.next{background:#FFF6D9;font-size:10.5pt;line-height:1.45;position:relative;padding-top:4mm}.next p{margin-bottom:2mm}.next img{width:24mm;float:right;margin:-2mm -1mm 0 1mm}`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet"><style>${CSS}</style></head><body>${pages.join("\n").replace('<div class="hero">', festive ? '<div class="hero">' : '<div class="hero plain">')}</body></html>`;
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
