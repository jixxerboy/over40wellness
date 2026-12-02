#!/usr/bin/env node
/* Makes short portrait videos (TikTok / Reels / Shorts) of the daily puzzles.
   Same puzzles as the website and the picture posts.

     node tools/make_puzzle_videos.js 2026-12-03 garden      -> one video
     node tools/make_puzzle_videos.js 2026-12-10 7           -> 7 days, alternating Garden / Balance

   Output: social/puzzle-posts/<date>/<game>-video.mp4  (1080 x 1920, about 19 seconds)
   15-second countdown over the puzzle, then an end card with the website. Music: Easy Lemon (CC BY 4.0).
   Frames are drawn by Google Chrome in the background, then joined with FFmpeg. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const P = require("./make_puzzle_posts.js");

const MUSIC = path.resolve(__dirname, "..", "..", "brand", "music", "Easy Lemon.mp3");
const SECONDS = 15;

const GAMES = {
  garden: {
    title: "Daily Garden Plots",
    rules: "Plant <b>one flower</b> in every <b>row</b>, <b>column</b> and <b>coloured plot</b>.<br>No two flowers can touch, not even diagonally.",
    grid: (date) => P.gardenGrid(P.Garden.makePuzzle(date, "easy"), false),
  },
  balance: {
    title: "Daily Balance",
    rules: "Fill every square <b>green</b> or <b>orange</b>.<br>Each row and column has the <b>same number of each</b>,<br>and never <b>three in a row</b>.",
    grid: (date) => P.balanceGrid(P.Balance.makePuzzle(date, "easy"), false),
  },
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;background:linear-gradient(170deg,#EAF3DE 0%,#F7F5EE 50%,#FBF8F1 100%);display:flex;flex-direction:column;align-items:center;padding:150px 80px 0}
.top{display:flex;align-items:center;gap:16px}
.top img{height:64px}
.brand{font-size:38px;font-weight:800;color:#3B6D11;letter-spacing:-0.5px}.brand span{color:#1A1A1A;font-weight:400}
.pill{margin-top:34px;background:#3B6D11;color:#fff;font-weight:800;font-size:28px;letter-spacing:3px;text-transform:uppercase;padding:12px 30px;border-radius:40px}
h1{margin-top:22px;font-size:76px;line-height:1.06;font-weight:800;letter-spacing:-2px;text-align:center}
.row{margin-top:34px;display:flex;align-items:center;gap:26px}
.timer{display:flex;align-items:center;gap:14px;background:#fff;border-radius:60px;padding:14px 34px 14px 18px;box-shadow:0 10px 30px rgba(40,60,20,.14);font-size:56px;font-weight:800;font-variant-numeric:tabular-nums}
.timer.low{color:#C2410C}
.timer svg{width:66px;height:66px}
.card{margin-top:34px;background:#fff;border-radius:30px;padding:26px;box-shadow:0 18px 50px rgba(40,60,20,0.16)}
.grid{display:grid;width:720px;height:720px}
.garden{border:6px solid #1A1A1A;border-radius:12px;overflow:hidden}
.garden .cell{display:flex;align-items:center;justify-content:center}
.balance{gap:9px;background:#E3E9DC;padding:11px;border-radius:16px}
.balance .cell{background:#fff;border-radius:10px;display:flex;align-items:center;justify-content:center}
.balance .cell.given{background:#EEF2EA}
.dot{width:62%;height:62%}
.dot.g{background:#3B6D11;border-radius:50%}
.dot.o{background:#E8772E;border-radius:22%;width:56%;height:56%}
.rules{margin-top:30px;font-size:31px;line-height:1.4;text-align:center;color:#3c4043}
.rules b{color:#1A1A1A}
/* end card */
.end{justify-content:center;padding:0 90px 260px;text-align:center}
.end h1{font-size:92px;margin-top:40px}
.end .sub{margin-top:30px;font-size:40px;line-height:1.35;color:#3c4043}
.end .site{margin-top:56px;background:#3B6D11;color:#fff;font-size:50px;font-weight:800;padding:30px 46px;border-radius:26px}
.end .small{margin-top:28px;font-size:32px;color:#5F6368}`;

const HEAD = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet"><style>${CSS}</style></head>`;
const TOP = `<div class="top"><img src="${P.LOGO}"><div class="brand">Over40<span>Wellness</span></div></div>`;

function ring(left) {
  const r = 28, c = 2 * Math.PI * r, frac = left / SECONDS, col = left <= 5 ? "#C2410C" : "#3B6D11";
  return `<svg viewBox="0 0 66 66"><circle cx="33" cy="33" r="${r}" fill="none" stroke="#E3E9DC" stroke-width="8"/>` +
    `<circle cx="33" cy="33" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 33 33)"/></svg>`;
}
function puzzleFrame(g, grid, left) {
  return `${HEAD}<body>${TOP}<div class="pill">${g.title}</div><h1>Can you solve it<br>in ${SECONDS} seconds?</h1>` +
    `<div class="row"><div class="timer${left <= 5 ? " low" : ""}">${ring(left)}0:${String(left).padStart(2, "0")}</div></div>` +
    `<div class="card">${grid}</div><p class="rules">${g.rules}</p></body></html>`;
}
function endFrame(g) {
  return `${HEAD}<body class="end">${TOP}<h1>Need more time?</h1>` +
    `<p class="sub">Play today's ${g.title.replace("Daily ", "")} free,<br>no sign-up, with Medium and Hard levels too.</p>` +
    `<div class="site">over40wellness.com/puzzles</div><p class="small">A new puzzle every day 🌼</p></body></html>`;
}

function shoot(html, png, tmp) {
  const f = png.replace(/\.png$/, ".html");
  fs.writeFileSync(f, html);
  execFileSync(P.CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--user-data-dir=" + path.join(tmp, "chrome"), "--window-size=1080,1920", "--virtual-time-budget=6000",
    "--screenshot=" + png, "file://" + f], { stdio: "ignore" });
}

function makeVideo(date, game) {
  const g = GAMES[game], grid = g.grid(date);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "o40-puzzle-video-"));
  const list = [];
  for (let left = SECONDS; left >= 0; left--) {
    const png = path.join(tmp, `t${String(SECONDS - left).padStart(2, "0")}.png`);
    shoot(puzzleFrame(g, grid, left), png, tmp);
    list.push(`file '${png}'\nduration 1`);
  }
  list.push(`file '${list[list.length - 1].split("'")[1]}'`); // concat needs the last file twice
  fs.writeFileSync(path.join(tmp, "list.txt"), list.join("\n") + "\n");
  const endPng = path.join(tmp, "end.png");
  shoot(endFrame(g), endPng, tmp);

  const out = path.join(P.OUT_ROOT, date, `${game}-video.mp4`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const countLen = SECONDS + 1, endLen = 3.5, fade = 0.5, total = countLen + endLen - fade;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"),
    "-loop", "1", "-t", String(endLen), "-i", endPng,
    "-i", MUSIC,
    "-filter_complex",
    `[0:v]fps=30,format=yuv420p,setsar=1[a];[1:v]fps=30,format=yuv420p,setsar=1[b];` +
    `[a][b]xfade=transition=fade:duration=${fade}:offset=${countLen - fade}[v];` +
    `[2:a]atrim=0:${total},afade=t=in:d=0.5,afade=t=out:st=${total - 1.5}:d=1.5,volume=0.8[m]`,
    "-map", "[v]", "-map", "[m]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-t", String(total), out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("made", path.relative(path.resolve(P.OUT_ROOT, "..", ".."), out));
}

const start = process.argv[2] || P.ukToday();
const arg = process.argv[3] || "garden";
if (GAMES[arg]) makeVideo(start, arg);
else for (let d = 0; d < parseInt(arg, 10); d++) makeVideo(P.addDays(start, d), d % 2 === 0 ? "garden" : "balance");
