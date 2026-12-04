#!/usr/bin/env node
/* Makes a TikTok PHOTO post (swipe-through pictures, like an Instagram carousel) for the daily puzzle.
   It's about brain health: a lead-in, why we post puzzles, the rules, the puzzle, then where to play.
   Same puzzle as the website's Easy level that day.

     node tools/make_puzzle_tiktok.js 2026-12-05        -> one day
     node tools/make_puzzle_tiktok.js 2026-12-05 7      -> 7 days

   VARIETY (so posts don't look the same every day; added 4 Dec 2026):
   - 3 games take turns: Garden Plots / Balance / Sudoku
   - 7 different first-slide hooks, with 3 brain-character poses
   - 4 "why puzzles" fact slides take turns (always about PUZZLES, every day); 3 tip lists take turns
   - 2 days in every 7 are SHORT (5 slides: no tips slide; the puzzle reason is always kept)
   The last slide shows YESTERDAY's answer, so people come back.
   Output: social/puzzle-posts/<date>/tiktok/slide-1.png ... + caption.txt   (1080 x 1920)
     add --feed  -> social/puzzle-posts/<date>/feed/ (1080 x 1350, 4:5) for Facebook + Instagram swipe posts,
                    caption starts with the "🧩 Why do we post puzzles?" paragraph (Simon's rule for FB/IG).
   Wording rule: soft claims only ("scored better", "not a magic cure"). Never say puzzles improve memory
   or prevent dementia. Puzzle study = Brooker et al. 2019, PROTECT, 19,078 adults aged 50-93.
   "8 years" = same 2019 PROTECT papers (problem-solving, Exeter press release 16 May 2019).
   "10 years" = PROTECT 2017 word puzzles (grammatical reasoning speed + short-term memory accuracy).
   "2,800" = ACTIVE trial, Rebok et al. 2014: reasoning training effect lasted 10 years (small effect size 0.23). */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const P = require("./make_puzzle_posts.js");

const SUDOKU = require(path.join(__dirname, "..", "assets", "sudoku-engine.js"));
function sudokuGrid(p, showAnswer) {
  let cells = "";
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9), c = i % 9, given = p.puzzle[i] !== 0;
    const v = given ? p.puzzle[i] : showAnswer ? p.solution[i] : "";
    const cls = "cell" + (given ? " given" : v ? " added" : "") + (c % 3 === 2 && c < 8 ? " br" : "") + (r % 3 === 2 && r < 8 ? " bb" : "");
    cells += `<div class="${cls}">${v}</div>`;
  }
  return `<div class="grid sudoku">${cells}</div>`;
}
const GAMES = {
  garden: {
    name: "Garden Plots", emoji: "🌼",
    rules: ["Plant <b>one flower</b> in every <b>row</b>", "…and every <b>column</b>", "…and every <b>coloured plot</b>", "No two flowers can <b>touch</b>, not even corner to corner"],
    grid: (d, ans) => P.gardenGrid(P.Garden.makePuzzle(d, "easy"), ans),
  },
  balance: {
    name: "Balance", emoji: "🟢",
    rules: ["Fill every square <b>green</b> or <b>orange</b>", "Each row and column has the <b>same number of each</b>", "Never <b>three of the same colour</b> in a row"],
    grid: (d, ans) => P.balanceGrid(P.Balance.makePuzzle(d, "easy"), ans),
  },
  sudoku: {
    name: "Sudoku", emoji: "🔢",
    rules: ["Fill every empty square with a number <b>1 to 9</b>", "Each <b>row</b> uses 1–9 once", "…and each <b>column</b>", "…and each <b>3×3 box</b>"],
    grid: (d, ans) => sudokuGrid(SUDOKU.makePuzzle(d, "easy"), ans),
  },
};
const dayNo = (date) => Math.round((new Date(date + "T12:00:00Z") - new Date("2026-12-01T12:00:00Z")) / 864e5);
function gameFor(date) { return ["garden", "balance", "sudoku"][((dayNo(date) + 2) % 3 + 3) % 3]; }   // 5 Dec = Garden
const isShort = (date) => [3, 6].includes(((dayNo(date) % 7) + 7) % 7);                              // 2 days in 7

// TikTok covers the bottom ~22% (caption, buttons) and a strip on the right, so content stays in the upper middle.
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;background:linear-gradient(170deg,#EAF3DE 0%,#F7F5EE 55%,#FBF8F1 100%);display:flex;flex-direction:column;align-items:center;padding:250px 120px 0;text-align:center}
.top{display:flex;align-items:center;gap:14px}
.top img{height:58px}
.brand{font-size:36px;font-weight:800;color:#3B6D11;letter-spacing:-0.5px}.brand span{color:#1A1A1A;font-weight:400}
.pill{margin-top:44px;background:#3B6D11;color:#fff;font-weight:800;font-size:28px;letter-spacing:3px;text-transform:uppercase;padding:12px 30px;border-radius:40px}
h1{margin-top:40px;font-size:96px;line-height:1.04;font-weight:800;letter-spacing:-2.5px}
h1 .g{color:#3B6D11}
h2{margin-top:36px;font-size:70px;line-height:1.08;font-weight:800;letter-spacing:-1.5px}
.big{font-size:200px;margin-top:40px;line-height:1}
.mascot-wrap{position:relative;width:520px;margin:20px auto 10px}
.mascot{position:relative;display:block;width:520px;height:auto}
.mascot-shadow{position:absolute;left:50%;bottom:-6px;width:380px;height:56px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(60,40,30,.42) 0%,rgba(60,40,30,.18) 45%,rgba(60,40,30,0) 72%);filter:blur(4px)}
.sub{margin-top:40px;font-size:44px;line-height:1.38;color:#3c4043}
.sub b{color:#1A1A1A}
.swipe{margin-top:70px;font-size:36px;font-weight:700;color:#3B6D11}
.stat{margin-top:44px;background:#fff;border-radius:34px;padding:50px 46px;box-shadow:0 18px 50px rgba(40,60,20,.14)}
.stat .n{font-size:130px;font-weight:800;color:#3B6D11;letter-spacing:-3px;line-height:1}
.stat .t{margin-top:18px;font-size:42px;line-height:1.35;color:#3c4043}
.small{margin-top:34px;font-size:32px;color:#5F6368;line-height:1.4}
.list{margin-top:44px;text-align:left;width:100%}
.list div{background:#fff;border-radius:24px;padding:28px 34px;margin-bottom:22px;font-size:42px;line-height:1.3;box-shadow:0 8px 24px rgba(40,60,20,.10);display:flex;gap:22px;align-items:flex-start}
.list i{font-style:normal;flex:0 0 auto}
.card{margin-top:40px;background:#fff;border-radius:30px;padding:24px;box-shadow:0 18px 50px rgba(40,60,20,.16)}
.grid{display:grid;width:760px;height:760px}
.garden{border:6px solid #1A1A1A;border-radius:12px;overflow:hidden}
.garden .cell{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;overflow:hidden}
.garden{grid-auto-rows:minmax(0,1fr)}
.balance{gap:9px;background:#E3E9DC;padding:11px;border-radius:16px}
.balance .cell{background:#fff;border-radius:10px;display:flex;align-items:center;justify-content:center}
.balance .cell.given{background:#EEF2EA}
.dot{width:62%;height:62%}.dot.g{background:#3B6D11;border-radius:50%}.dot.o{background:#E8772E;border-radius:22%;width:56%;height:56%}
.sudoku{grid-template-columns:repeat(9,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);border:6px solid #1A1A1A;border-radius:12px;overflow:hidden;background:#fff}
.sudoku .cell{display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:700;border-right:1px solid #C9CFC4;border-bottom:1px solid #C9CFC4;min-width:0;min-height:0}
.sudoku .cell:nth-child(9n){border-right:0}.sudoku .cell:nth-child(n+73){border-bottom:0}
.sudoku .cell.br{border-right:5px solid #1A1A1A}.sudoku .cell.bb{border-bottom:5px solid #1A1A1A}
.sudoku .cell.given{background:#F1F4EC;color:#1A1A1A}.sudoku .cell.added{color:#2E8B3A;font-weight:600}
.ans .sudoku .cell{font-size:38px}
.site{margin-top:50px;background:#3B6D11;color:#fff;font-size:42px;font-weight:800;padding:30px 44px;border-radius:26px}
.ans .grid{width:560px;height:560px}
.ans .card{width:fit-content;margin-left:auto;margin-right:auto}`;
// ---- Festive theme: on automatically 1 Dec - 6 Jan (puzzle grids stay the same so they're easy to read) ----
function isFestive(date) { const m = +date.slice(5, 7), d = +date.slice(8, 10); return m === 12 || (m === 1 && d <= 6); }
const FESTIVE_CSS = `
body{background:radial-gradient(ellipse at 50% 30%,#2F6B34 0%,#1E4A24 55%,#123017 100%)}
h1,h2{color:#FFFFFF}
h1 .g{color:#F4C95D!important}
.sub,.small{color:#E6EEDD}.sub b{color:#FFFFFF}
.swipe{color:#F4C95D}
.top img{filter:brightness(0) invert(1)}
.brand{color:#BFE3A6}.brand span{color:#FFFFFF}
.mascot-shadow{background:radial-gradient(ellipse at center,rgba(0,0,0,.45) 0%,rgba(0,0,0,.2) 45%,rgba(0,0,0,0) 72%)}
.pill{background:#B3261E}
.stat .n{color:#1F5B16}
.lights{position:absolute;left:0;top:0;width:1080px;height:190px}
.snow{position:absolute;line-height:0;pointer-events:none;z-index:0}
.top,.pill,h1,h2,.sub,.small,.swipe,.stat,.list,.card,.site,.ans,.mascot-wrap{position:relative;z-index:1}
.holly{position:absolute;bottom:430px;font-size:64px;opacity:.9}
.list div,.stat,.card{border:3px solid #E9D9B4;box-shadow:0 14px 40px rgba(0,0,0,.35)}
.site{background:#B3261E}`;
function lightsSVG() {
  const cols = ["#D93A2B", "#F2B632", "#2E8B3A", "#3A7BD5", "#F2B632"];
  let wire = "M0,40", bulbs = "";
  for (let i = 0; i <= 12; i++) {
    const x = i * 90, y = 40 + (i % 2 ? 60 : 0);
    wire += ` Q${x - 45},${i % 2 ? 110 : 110} ${x},${y}`;
    if (i > 0 && i < 12) bulbs += `<g transform="translate(${x},${y + 4})"><rect x="-7" y="-4" width="14" height="12" rx="3" fill="#4A4A4A"/>` +
      `<ellipse cx="0" cy="26" rx="15" ry="22" fill="${cols[i % cols.length]}"/><ellipse cx="-5" cy="18" rx="4" ry="7" fill="#fff" opacity=".55"/>` +
      `<ellipse cx="0" cy="26" rx="30" ry="38" fill="${cols[i % cols.length]}" opacity=".12"/></g>`;
  }
  return `<svg class="lights" viewBox="0 0 1080 190"><path d="${wire}" fill="none" stroke="#C9B27A" stroke-width="4"/>${bulbs}</svg>`;
}
// A proper six-armed snowflake (each arm has two pairs of little branches), drawn as SVG.
function flakeSVG(size, rot, op, kind) {
  const arm = kind === 0
    ? `<line x1="0" y1="0" x2="0" y2="-44"/><polyline points="-10,-24 0,-16 10,-24" fill="none"/><polyline points="-8,-38 0,-31 8,-38" fill="none"/>`
    : kind === 1
      ? `<line x1="0" y1="0" x2="0" y2="-44"/><line x1="0" y1="-20" x2="-11" y2="-30"/><line x1="0" y1="-20" x2="11" y2="-30"/><line x1="0" y1="-32" x2="-7" y2="-39"/><line x1="0" y1="-32" x2="7" y2="-39"/><circle cx="0" cy="-46" r="3" stroke="none"/>`
      : `<line x1="0" y1="0" x2="0" y2="-44"/><path d="M0,-14 l-9,-6 M0,-14 l9,-6 M0,-26 l-12,-9 M0,-26 l12,-9 M0,-37 l-6,-5 M0,-37 l6,-5" fill="none"/>`;
  let arms = "";
  for (let i = 0; i < 6; i++) arms += `<g transform="rotate(${i * 60})">${arm}</g>`;
  return `<svg viewBox="-52 -52 104 104" width="${size}" height="${size}" style="transform:rotate(${rot}deg);opacity:${op}">` +
    `<g stroke="#9FBBD6" stroke-width="9" stroke-linecap="round" fill="#9FBBD6" opacity=".55">${arms}</g>` +       // soft blue edge so it shows on cream
    `<g stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="#FFFFFF">${arms}<circle r="6"/></g></svg>`;
}
function snowHTML(seed) {        // the same pattern each time for a given slide, kept to the edges and bottom
  let h = "", x = seed * 9301 + 49297;
  const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 26; i++) {
    const edge = FEED || rnd() < 0.55, left = edge ? (rnd() < 0.5 ? rnd() * 95 : 965 + rnd() * 95) : rnd() * 1040;
    const top = (edge ? 210 + rnd() * 1640 : 1500 + rnd() * 400) * (H - 60) / 1920 + (FEED ? 30 : 0), size = 26 + rnd() * 46;
    h += `<span class="snow" style="left:${(left - size / 2).toFixed(0)}px;top:${top.toFixed(0)}px">${flakeSVG(size.toFixed(0), (rnd() * 60).toFixed(0), (0.7 + rnd() * 0.3).toFixed(2), Math.floor(rnd() * 3))}</span>`;
  }
  return h;
}
let FESTIVE = false, slideNo = 0;
const FEED = process.argv.includes("--feed"), H = FEED ? 1350 : 1920;
// Feed (4:5) version: no TikTok buttons to dodge, so less top space and slightly smaller pieces.
const FEED_CSS = `
html,body{height:1350px}
body{padding:150px 110px 0}
.pill{margin-top:30px}
h1{margin-top:26px;font-size:84px}
h2{margin-top:24px;font-size:62px}
.mascot-wrap,.mascot{width:400px}.mascot-wrap{margin:12px auto 0}
.sub{margin-top:26px;font-size:40px}
.stat{margin-top:34px}
.list{margin-top:30px}.list div{padding:22px 30px;margin-bottom:16px;font-size:38px}
.card{margin-top:26px}
.grid{width:700px;height:700px}
.site{margin-top:30px;padding:24px 40px}
.small{margin-top:22px}
.swipe{margin-top:40px}
.ans .grid{width:430px;height:430px}
.ans .sub{margin-top:26px!important}
.lights{height:150px}`;
// Brain character for slide 1 (made in Gemini, cut out with rembg). Poses take turns.
// Festive season = brain-character-santa*.png. Rest of the year = brain-character*.png if they exist, else the 🧠 emoji.
const POSES = ["", "-thinking", "-pencil"];
function brainChar(pose) {
  const name = (p) => path.join(__dirname, `brain-character${FESTIVE ? "-santa" : ""}${p}.png`);
  let f = name(POSES[pose % POSES.length]);
  if (!fs.existsSync(f)) f = name("");
  if (!fs.existsSync(f)) return `<div class="big">🧠</div>`;
  const src = "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  return `<div class="mascot-wrap"><div class="mascot-shadow"></div><img class="mascot" src="${src}"></div>`;
}

// ---- Rotating words. ${G} = today's game name. Soft wording only. ----
const HOOKS = {
  festive: [
    { h: `Give your brain a <span class="g">festive workout</span> today`, s: `A 1-minute puzzle for the over-40s,<br>between the mince pies 😉` },
    { h: `Can you <span class="g">beat the brain</span> today?`, s: `Today's \${G} is waiting.` },
    { h: `Your 60-second <span class="g">Christmas brain break</span>`, s: `Put the kettle on and give this a go ☕` },
    { h: `Bet you can't finish this <span class="g">before your tea goes cold</span>`, s: `Today's \${G}, Easy level 😉` },
    { h: `Too much turkey? <span class="g">Wake your brain up</span>`, s: `A quick puzzle for the over-40s 🦃` },
    { h: `Puzzle time! <span class="g">Grab a pen</span>`, s: `Or play it free on our website 🖊️` },
    { h: `Keep your brain <span class="g">busy</span> this Christmas`, s: `One small puzzle a day 🎁` },
  ],
  normal: [
    { h: `Is your brain getting a <span class="g">workout</span> today?`, s: `A 1-minute puzzle for the over-40s.` },
    { h: `Can you <span class="g">beat the brain</span> today?`, s: `Today's \${G} is waiting.` },
    { h: `Your 60-second <span class="g">brain break</span>`, s: `Put the kettle on and give this a go ☕` },
    { h: `Bet you can't finish this <span class="g">before your tea goes cold</span>`, s: `Today's \${G}, Easy level 😉` },
    { h: `Afternoon slump? <span class="g">Wake your brain up</span>`, s: `A quick puzzle for the over-40s` },
    { h: `Puzzle time! <span class="g">Grab a pen</span>`, s: `Or play it free on our website 🖊️` },
    { h: `Keep your brain <span class="g">busy</span> today`, s: `One small puzzle a day 🌼` },
  ],
};
const FACTS = [   // every "why" slide is about PUZZLES. Soft wording: a link, not proof.
  { pill: "Why puzzles?", n: "19,000+", t: `adults aged 50 and over were studied. Those who did <b>word or number puzzles</b> more often <b>scored better</b> on memory and thinking tests.`, src: `Study: University of Exeter (PROTECT), 2019.<br>A link, not proof.` },
  { pill: "Why puzzles?", n: "8 years", t: `On problem-solving tests, people over 50 who did puzzles regularly scored, on average, like people <b>about 8 years younger</b>.`, src: `Study: University of Exeter &amp; King's College London<br>(PROTECT), 2019. A link, not proof.` },
  { pill: "Why puzzles?", n: "10 years", t: `People over 50 who did <b>word puzzles</b> more often scored on <b>short-term memory</b> tests like people about 10 years younger.`, src: `Study: University of Exeter &amp; King's College London<br>(PROTECT), 2017. A link, not proof.` },
  { pill: "Why puzzles?", n: "2,800", t: `older adults took part in a US study. Those who practised <b>reasoning exercises</b>, like spotting patterns, still kept <b>better reasoning skills</b> than others 10 years later.`, src: `Study: ACTIVE trial, J Am Geriatr Soc, 2014.<br>A modest effect, not proof.` },
];
const TIPS = {
  festive: [
    { h: `It's an easy daily habit that works best alongside:`, l: [["🚶", "A walk after the big dinner"], ["😴", "Good sleep, even with late nights"], ["🥗", "Plenty of veg alongside the treats"]] },
    { h: `Small habits that add up this Christmas:`, l: [["🎶", "Sing along to the carols"], ["🚶", "A brisk Boxing Day walk"], ["💧", "Water between the festive drinks"]] },
    { h: `Look after your brain this Christmas:`, l: [["☎️", "Call someone you haven't spoken to in a while"], ["😴", "An early night now and then"], ["🎲", "Family board games count too!"]] },
  ],
  normal: [
    { h: `It's an easy daily habit that works best alongside:`, l: [["🚶", "Moving every day"], ["😴", "Good sleep"], ["🥗", "A decent diet"]] },
    { h: `Small habits that add up:`, l: [["🚶", "A brisk 20-minute walk"], ["💧", "Plenty of water"], ["🎶", "Learning something new"]] },
    { h: `Look after your brain this week:`, l: [["☎️", "Keep in touch with friends"], ["😴", "A regular bedtime"], ["📚", "Read a few pages"]] },
  ],
};

const HEAD = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet"><style>${CSS}</style>`;
const TOP = `<div class="top"><img src="${P.LOGO}"><div class="brand">Over40<span>Wellness</span></div></div>`;
const page = (body) => {
  slideNo++;
  const deco = FESTIVE ? lightsSVG() + snowHTML(slideNo) : "";
  return `${HEAD}${FESTIVE ? `<style>${FESTIVE_CSS}</style>` : ""}${FEED ? `<style>${FEED_CSS}</style>` : ""}</head><body>${deco}${TOP}${body}</body></html>`;
};

function slides(date) {
  const key = gameFor(date), g = GAMES[key], yday = P.addDays(date, -1), yg = GAMES[gameFor(yday)];
  const s = []; FESTIVE = isFestive(date); slideNo = 0;
  const n = dayNo(date), season = FESTIVE ? "festive" : "normal", short = isShort(date);
  const hookNo = (((n + 3) % 7) + 7) % 7, hook = HOOKS[season][hookNo], fill = (x) => x.replace(/\$\{G\}/g, g.name);
  // facts and tips only take turns on full-length days, so none gets skipped and no two days in a row match
  let long = 0; for (let k = 0; k < n; k++) if (!isShort(P.addDays("2026-12-01", k))) long++;
  const fact = FACTS[((n % 4) + 4) % 4], tips = TIPS[season][long % 3];
  // 1. Lead-in / hook (7 versions, 3 poses)
  s.push(page(`<div class="pill">${FESTIVE ? "🎄 Festive brain workout" : "Daily brain workout"}</div>
    ${brainChar(hookNo)}
    <h1>${fill(hook.h)}</h1>
    <p class="sub">${fill(hook.s)}<br>Swipe to play 👉</p>`));
  // 2. Why puzzles: a fact (4 versions, every day, soft wording)
  s.push(page(`<div class="pill">${fact.pill}</div>
    <div class="stat"><div class="n">${fact.n}</div><div class="t">${fact.t}</div></div>
    <p class="small">${fact.src}</p>`));
  if (!short) {
    // 3. Not a magic cure: habits (3 versions; left out on short days)
    s.push(page(`<div class="pill">Not a magic cure</div>
    <h2>${tips.h}</h2>
    <div class="list">${tips.l.map(([e, x]) => `<div><i>${e}</i>${x}</div>`).join("")}<div><i>🧩</i>…and a daily puzzle!</div></div>`));
  }
  // Rules
  s.push(page(`<div class="pill">${g.emoji} Today: ${g.name}</div>
    <h2>The rules</h2>
    <div class="list">${g.rules.map((r, i) => `<div><i>${i + 1}.</i><span>${r}</span></div>`).join("")}</div>
    <p class="swipe">Ready? Swipe 👉</p>`));
  // The puzzle
  s.push(page(`<div class="pill">${g.emoji} ${g.name} · Easy</div>
    <h2>Can you solve it?</h2>
    <div class="card">${g.grid(date, false)}</div>
    <p class="small">Tell us your time in the comments 👇</p>`));
  // Where to play + yesterday's answer
  s.push(page(`<div class="pill">Play it free</div>
    <h2>Need a pen? Play it on our website</h2>
    <div class="site">over40wellness.com/puzzles</div>
    <p class="small">No sign-up · Medium and Hard levels too<br>Follow for a new puzzle every day ${FESTIVE ? "🎄" : "🌼"}</p>
    <div class="ans"><p class="sub" style="margin-top:50px"><b>Yesterday's ${yg.name} answer:</b></p>
    <div class="card" style="margin-top:20px">${yg.grid(yday, true)}</div></div>`));
  let plainHook = fill(hook.h).replace(/<[^>]+>/g, ""); if (!/[?!.]$/.test(plainHook)) plainHook += ".";
  const caption =
`${FESTIVE ? "🎄" : "🧠"} ${plainHook} Today's puzzle: ${g.name} ${g.emoji}

In a study of over 19,000 adults aged 50 and over, people who did word or number puzzles more often scored better on memory and thinking tests. Not a magic cure, but an easy daily habit alongside moving, sleep and a decent diet.

Swipe for the rules and the puzzle, and tell us your time 👇 Yesterday's answer is on the last picture.
Play free: over40wellness.com/puzzles

#brainhealth #dailypuzzle #puzzle #brainteaser #over40 #over50 #healthyageing${key === "sudoku" ? " #sudoku" : ""}${FESTIVE ? " #christmaspuzzle #festive" : ""}`;
  const feedCaption =
`${P.WHY}

${FESTIVE ? "🎄" : "🧩"} ${plainHook} Today's puzzle: ${g.name} ${g.emoji}
Swipe for the rules, the puzzle and yesterday's answer 👉
Tell us your time in the comments 👇
Play free, no sign-up, with Medium and Hard levels too: over40wellness.com/puzzles

${P.TAGS}${key === "sudoku" ? " #sudoku" : ""}${FESTIVE ? " #christmaspuzzle" : ""}`;
  return { key, slides: s, caption: FEED ? feedCaption : caption, short };
}

function shoot(html, png, tmp) {
  const f = png.replace(/\.png$/, ".html");
  fs.writeFileSync(f, html);
  execFileSync(P.CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--user-data-dir=" + path.join(tmp, "chrome"), "--window-size=1080," + H, "--virtual-time-budget=6000",
    "--screenshot=" + png, "file://" + f], { stdio: "ignore" });
}

const ARGS = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const start = ARGS[0] || P.ukToday(), days = parseInt(ARGS[1] || "1", 10);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "o40-tiktok-"));
for (let d = 0; d < days; d++) {
  const date = P.addDays(start, d), out = path.join(P.OUT_ROOT, date, FEED ? "feed" : "tiktok");
  fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(out)) if (/^slide-\d+\.png$/.test(f)) fs.rmSync(path.join(out, f));
  const r = slides(date);
  r.slides.forEach((html, i) => { const png = path.join(tmp, `s${i + 1}.png`); shoot(html, png, tmp); fs.copyFileSync(png, path.join(out, `slide-${i + 1}.png`)); });
  fs.writeFileSync(path.join(out, "caption.txt"), r.caption + "\n");
  console.log("made", path.relative(path.resolve(P.OUT_ROOT, "..", ".."), out), "(" + GAMES[r.key].name + (r.short ? ", short" : "") + ")");
}
fs.rmSync(tmp, { recursive: true, force: true });
