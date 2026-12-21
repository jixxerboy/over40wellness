#!/usr/bin/env python3
"""Builds the Puzzles page (puzzles/index.html) and the Daily Sudoku page (puzzles/sudoku.html).

    python3 tools/build_puzzles.py

Borrows the menu, footer and styles from an existing article so the pages match the site.
The game itself lives in assets/sudoku-engine.js (makes the daily puzzles), assets/sudoku.js
(the screen) and assets/sudoku.css (the look). A new puzzle appears every day (UK date) at 4 levels,
automatically. Progress is saved in the visitor's own browser only.

Wording rule: "a daily challenge to keep your mind busy". Never claim puzzles improve memory or
prevent dementia (the US FTC fined Lumosity over claims like that in 2016).
"""
import os, re

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
tpl = open(os.path.join(SITE, "blog", "chair-test-after-40.html")).read()
STYLE = re.search(r"<style>(.*?)</style>", tpl, re.S).group(1)
AFTER_STYLE_HEAD = re.search(r"</style>(.*?)</head>", tpl, re.S).group(1)
TOP = re.search(r"(<body>.*?)\s*<section class=\"post-hero\">", tpl, re.S).group(1)
BOTTOM = tpl[tpl.index("  <footer>"):]

EXTRA_CSS = """
    .post-tag.brain { color: #7A4E8C; background: #F1E8F5; }
    .game-wrap { max-width: 760px; margin: 0 auto; padding: 1.6rem 1rem 1rem; }
    .post-body.below { padding-top: 1.5rem; }
    details.howto { background: var(--green-pale); border-radius: var(--radius); padding: 0.9rem 1.2rem; margin: 0 0 1.6rem; }
    details.howto summary { font-weight: 700; cursor: pointer; }
    details.howto ul { margin: 0.8rem 0 0.2rem 1.3rem; }
    .read-more { background: var(--green-pale); border-radius: var(--radius); padding: 1.1rem 1.4rem; margin: 2rem 0; }
    .read-more p { margin: 0 0 0.4rem !important; font-weight: 600; }
    .read-more ul { margin: 0 0 0 1.2rem !important; }
    .read-more a { color: var(--green); font-weight: 600; text-decoration: underline; }
    .small-note { font-size: 0.85rem; color: var(--text-muted); }
    .page-hero { background: linear-gradient(160deg, var(--green-pale) 0%, var(--cream) 100%); padding: 2.4rem 1.5rem 2rem; text-align: center; }
    .page-hero h1 { font-size: clamp(1.7rem, 3.6vw, 2.2rem); font-weight: 700; margin-bottom: 0.5rem; }
    .page-hero p { color: var(--text-muted); max-width: 560px; margin: 0 auto; }
    .puzzle-grid { max-width: 820px; margin: 0 auto; padding: 2.5rem 1.5rem 3rem; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.3rem; }
    .puzzle-card { border: 1px solid var(--border); border-radius: var(--radius); padding: 1.4rem 1.5rem; background: var(--white); }
    .puzzle-card h2 { font-size: 1.2rem; margin: 0.6rem 0 0.4rem; }
    .puzzle-card p { color: var(--text-muted); font-size: 0.93rem; margin-bottom: 1rem; }
    .puzzle-card .btn { display: inline-block; background: var(--cta); color: #fff; padding: 0.6rem 1.3rem; border-radius: 6px; font-weight: 600; }
    .puzzle-card .btn:hover { background: var(--cta-hover); }
    .puzzle-card.soon { background: var(--green-pale); border-style: dashed; }
    .puzzle-icon { width: 52px; height: 52px; border-radius: 12px; background: var(--green-light, #EAF3DE); color: var(--green); display: flex; align-items: center; justify-content: center; }
    .puzzle-card.soon .puzzle-icon { background: #fff; color: var(--text-muted); }
    @media (max-width: 640px) { .puzzle-grid { grid-template-columns: 1fr; } .game-wrap { padding: 1.1rem 0.6rem 0.5rem; } }
"""


def head(title, desc, url, extra_links=""):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="canonical" href="{url}" />
  <title>{title} – Over 40 Wellness</title>
  <meta name="description" content="{desc}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{url}" />
  <meta name="twitter:card" content="summary" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap" rel="stylesheet" />
  <style>{STYLE}{EXTRA_CSS}  </style>{AFTER_STYLE_HEAD}{extra_links}</head>
"""


sudoku = head(
    "Daily Sudoku: a New Puzzle Every Day",
    "A free daily Sudoku with four levels, from Easy to Expert. A new puzzle every day, no sign-up, works on your phone. A daily challenge to keep your mind busy.",
    "https://over40wellness.com/puzzles/sudoku.html",
    '  <link rel="stylesheet" href="/assets/sudoku.css?v=2" />\n',
) + TOP + """

  <section class="post-hero" style="padding: 2rem 1.5rem 1.4rem;">
    <div class="post-hero-inner">
      <span class="post-tag brain">Puzzles · Brain &amp; Clarity</span>
      <h1>Daily Sudoku</h1>
      <p class="post-meta" style="margin-top:0.4rem">A new puzzle every day at four levels. Free, no sign-up.</p>
    </div>
  </section>

  <div class="game-wrap">
    <div id="sudoku-app"><p style="text-align:center;color:var(--text-muted)">Loading today's puzzle…</p></div>
    <noscript><p style="text-align:center">The puzzle needs JavaScript switched on in your browser.</p></noscript>
  </div>

  <article class="post-body below">
    <a href="/puzzles/" class="back-link">← All puzzles</a>

    <details class="howto">
      <summary>How to play</summary>
      <ul>
        <li>Fill every row, every column and every 3×3 box with the numbers 1 to 9, using each number once.</li>
        <li>Tap a square, then tap a number. Tap the same number again to remove it.</li>
        <li><strong>Notes:</strong> switch Notes on to pencil in small numbers you're considering.</li>
        <li>Numbers that clash turn red. <strong>Check</strong> shows any mistakes so far.</li>
        <li>On a computer you can type numbers, use the arrow keys, and press N for notes.</li>
        <li>Your progress is saved on this device, so you can come back to it later today.</li>
      </ul>
    </details>

    <h2>Which level should I try?</h2>
    <ul>
      <li><strong>Easy and Medium</strong> can be solved step by step without guessing: find the one square where a number must go.</li>
      <li><strong>Hard</strong> needs a cleverer step, like using notes to rule numbers out.</li>
      <li><strong>Expert</strong> needs advanced techniques and plenty of patience.</li>
    </ul>
    <p>Everyone gets the same puzzles each day, and a fresh set arrives at midnight (UK time).</p>

    <h2>Why a daily puzzle?</h2>
    <p>A few quiet minutes with a puzzle is a nice break in the day, and a daily challenge is a good way to keep your mind busy. For the bigger picture of looking after your brain after 40 (sleep, movement, food and staying social), have a look at these:</p>

    <div class="read-more">
      <p>Read more:</p>
      <ul>
        <li><a href="/blog/brain-sharp-habits-over-40.html">Daily habits to keep your brain sharp after 40</a></li>
        <li><a href="/blog/brain-fog-after-40.html">Brain fog after 40: common causes</a></li>
        <li><a href="/recipes/smoked-mackerel-beetroot-salad.html">Recipe: smoked mackerel, beetroot &amp; walnut salad</a></li>
      </ul>
    </div>

    <div class="cta-box">
      <p>Want a simple plan to reset your health after 40?</p>
      <a href="/optin-page.html">Get the Free Guide →</a>
    </div>
  </article>

""" + BOTTOM.replace("</body>", '  <script src="/assets/sudoku-engine.js?v=1"></script>\n  <script src="/assets/sudoku.js?v=2"></script>\n</body>', 1)

balance = head(
    "Daily Balance: a New Logic Puzzle Every Day",
    "A free daily logic puzzle: fill the grid with green and orange so every row and column balances. Three levels, a new puzzle every day, no sign-up.",
    "https://over40wellness.com/puzzles/balance.html",
    '  <link rel="stylesheet" href="/assets/sudoku.css?v=2" />\n  <link rel="stylesheet" href="/assets/balance.css?v=1" />\n',
) + TOP + """

  <section class="post-hero" style="padding: 2rem 1.5rem 1.4rem;">
    <div class="post-hero-inner">
      <span class="post-tag brain">Puzzles · Brain &amp; Clarity</span>
      <h1>Daily Balance</h1>
      <p class="post-meta" style="margin-top:0.4rem">A new logic puzzle every day at three levels. Free, no sign-up.</p>
    </div>
  </section>

  <div class="game-wrap">
    <div id="balance-app"><p style="text-align:center;color:var(--text-muted)">Loading today's puzzle…</p></div>
    <noscript><p style="text-align:center">The puzzle needs JavaScript switched on in your browser.</p></noscript>
  </div>

  <article class="post-body below">
    <a href="/puzzles/" class="back-link">← All puzzles</a>

    <details class="howto" open>
      <summary>How to play</summary>
      <ul>
        <li>Fill every square with <strong>green</strong> or <strong>orange</strong>.</li>
        <li>Every row and every column must have the <strong>same number</strong> of each colour.</li>
        <li><strong>No three in a row:</strong> never three of the same colour next to each other, across or down.</li>
        <li>Tap a square once for green, twice for orange, three times to clear it. Squares that break a rule turn red.</li>
        <li>There's always exactly one answer, and you never need to guess.</li>
      </ul>
    </details>

    <h2>Tips to get started</h2>
    <ul>
      <li><strong>Look for pairs:</strong> two greens side by side means the squares at each end must be orange.</li>
      <li><strong>Look for gaps:</strong> green, empty, green means the middle must be orange.</li>
      <li><strong>Count:</strong> once a row has all the greens it needs, the rest of that row is orange.</li>
    </ul>
    <p>Everyone gets the same puzzles each day, and a fresh set arrives at midnight (UK time).</p>

    <div class="read-more">
      <p>More puzzles and reading:</p>
      <ul>
        <li><a href="/puzzles/sudoku.html">Today's Daily Sudoku</a></li>
        <li><a href="/puzzles/garden-plots.html">Today's Daily Garden Plots</a></li>
        <li><a href="/blog/brain-sharp-habits-over-40.html">Daily habits to keep your brain sharp after 40</a></li>
      </ul>
    </div>

    <div class="cta-box">
      <p>Want a simple plan to reset your health after 40?</p>
      <a href="/optin-page.html">Get the Free Guide →</a>
    </div>
  </article>

""" + BOTTOM.replace("</body>", '  <script src="/assets/balance.js?v=1"></script>\n</body>', 1)

garden = head(
    "Daily Garden Plots: a New Logic Puzzle Every Day",
    "A free daily logic puzzle: plant one flower in every row, column and coloured plot, with no two flowers touching. Three levels, a new puzzle every day, no sign-up.",
    "https://over40wellness.com/puzzles/garden-plots.html",
    '  <link rel="stylesheet" href="/assets/sudoku.css?v=2" />\n  <link rel="stylesheet" href="/assets/garden.css?v=1" />\n',
) + TOP + """

  <section class="post-hero" style="padding: 2rem 1.5rem 1.4rem;">
    <div class="post-hero-inner">
      <span class="post-tag brain">Puzzles · Brain &amp; Clarity</span>
      <h1>Daily Garden Plots</h1>
      <p class="post-meta" style="margin-top:0.4rem">A new logic puzzle every day at three levels. Free, no sign-up.</p>
    </div>
  </section>

  <div class="game-wrap">
    <div id="garden-app"><p style="text-align:center;color:var(--text-muted)">Loading today's puzzle…</p></div>
    <noscript><p style="text-align:center">The puzzle needs JavaScript switched on in your browser.</p></noscript>
  </div>

  <article class="post-body below">
    <a href="/puzzles/" class="back-link">← All puzzles</a>

    <details class="howto" open>
      <summary>How to play</summary>
      <ul>
        <li>Plant <strong>one flower 🌼</strong> in every <strong>row</strong>, every <strong>column</strong> and every <strong>coloured plot</strong>.</li>
        <li>Flowers need room to grow: <strong>no two flowers can touch</strong>, not even corner to corner.</li>
        <li>Tap a square once to mark it ✕ (no flower here), twice to plant a flower, three times to clear it.</li>
        <li>Flowers that break a rule get a red ring. There's always exactly one answer.</li>
      </ul>
    </details>

    <h2>Tips to get started</h2>
    <ul>
      <li><strong>Start with the smallest plots.</strong> A plot that's a single square must hold a flower.</li>
      <li><strong>Cross out the neighbours.</strong> Once you plant a flower, mark ✕ on its row, its column, its plot and the 8 squares around it.</li>
      <li><strong>Look for plots in a line.</strong> If a plot sits entirely in one row, its flower takes that row, so cross out the rest of the row.</li>
    </ul>
    <p>Everyone gets the same puzzles each day, and a fresh set arrives at midnight (UK time).</p>

    <div class="read-more">
      <p>More puzzles and reading:</p>
      <ul>
        <li><a href="/puzzles/sudoku.html">Today's Daily Sudoku</a></li>
        <li><a href="/puzzles/balance.html">Today's Daily Balance</a></li>
        <li><a href="/blog/brain-sharp-habits-over-40.html">Daily habits to keep your brain sharp after 40</a></li>
      </ul>
    </div>

    <div class="cta-box">
      <p>Want a simple plan to reset your health after 40?</p>
      <a href="/optin-page.html">Get the Free Guide →</a>
    </div>
  </article>

""" + BOTTOM.replace("</body>", '  <script src="/assets/garden.js?v=1"></script>\n</body>', 1)

# Puzzles home page. Redesigned 4 Dec 2026 (Simon: "the most bland looking page").
# Dark festive hero with the brain character, colourful preview tiles, a "why puzzles" strip.
# The Santa brain + snow only show 1 Dec - 6 Jan (puzzles-home.js); the rest of the year the hero is plain green.
def mini_sudoku():
    rows = ["53..7....","6..195...",".98....6.","8...6...3","4..8.3..1","7...2...6",".6....28.","...419..5","....8..79"]
    boxes = []
    for br in range(3):
        for bc in range(3):
            cells = "".join(f'<span>{rows[br*3+r][bc*3+c].replace(".", "")}</span>' for r in range(3) for c in range(3))
            boxes.append(f'<div>{cells}</div>')
    return '<div class="pv-sudoku">' + "".join(boxes) + "</div>"
def mini_balance():
    g = "g o g o o g o g g g o o o o g g".split()
    shown = {0,3,5,6,9,12,15}
    return '<div class="pv-balance">' + "".join(f'<span class="{c if i in shown else "e"}"></span>' for i, c in enumerate(g)) + "</div>"
def mini_garden():
    plots = "a a b b b a c c b d c c c d d e e c d d e e e e d".split()
    flowers = {1, 9, 12, 15, 23}
    return '<div class="pv-garden">' + "".join(f'<span class="p{c}">{"🌼" if i in flowers else ""}</span>' for i, c in enumerate(plots)) + "</div>"

INDEX_CSS = """
  <style>
    .ph { position: relative; overflow: hidden; background: radial-gradient(120% 140% at 80% 0%, #2E6B3A 0%, #17432A 45%, #0F2E1D 100%); color: #fff; }
    .ph.plain { background: linear-gradient(150deg, #3B6D11 0%, #27500A 100%); }
    .ph-inner { max-width: 1000px; margin: 0 auto; padding: 3rem 1.5rem 3.2rem; display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 1.5rem; align-items: center; position: relative; z-index: 2; }
    .ph .date { display: inline-block; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.25); border-radius: 999px; padding: 0.3rem 0.9rem; font-size: 0.85rem; font-weight: 600; letter-spacing: 0.02em; margin-bottom: 1rem; }
    .ph h1 { font-size: clamp(2rem, 4.6vw, 3rem); line-height: 1.12; font-weight: 800; margin: 0 0 0.8rem; color: #fff; }
    .ph h1 em { font-style: normal; color: #FFD66B; }
    .ph p.lead { font-size: 1.1rem; color: rgba(255,255,255,0.88); max-width: 520px; margin: 0 0 1.4rem; }
    .ph .chips { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.6rem; }
    .ph .chips span { background: rgba(255,255,255,0.1); border-radius: 8px; padding: 0.35rem 0.75rem; font-size: 0.88rem; }
    .ph .go { display: inline-block; background: #FFD66B; color: #17432A; font-weight: 800; padding: 0.85rem 1.6rem; border-radius: 10px; font-size: 1.02rem; box-shadow: 0 6px 18px rgba(0,0,0,0.25); }
    .ph .go:hover { background: #FFE08E; }
    .ph .char { text-align: center; }
    .ph .char img { width: 100%; max-width: 300px; height: auto; filter: drop-shadow(0 18px 22px rgba(0,0,0,0.35)); animation: bob 4s ease-in-out infinite; }
    @keyframes bob { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-10px) rotate(2deg); } }
    .snow { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
    .snow i { position: absolute; top: -20px; color: rgba(255,255,255,0.75); font-style: normal; animation: fall linear infinite; }
    @keyframes fall { to { transform: translateY(520px) rotate(200deg); } }
    @media (prefers-reduced-motion: reduce) { .ph .char img, .snow i { animation: none; } .snow { display: none; } }

    .pz-wrap { max-width: 1000px; margin: -1.6rem auto 0; padding: 0 1.5rem 2.5rem; position: relative; z-index: 3; }
    .pz-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.2rem; }
    .pz { background: #fff; border-radius: 16px; box-shadow: 0 10px 30px rgba(20,50,30,0.12); overflow: hidden; display: flex; flex-direction: column; transition: transform .15s, box-shadow .15s; color: inherit; }
    .pz:hover { transform: translateY(-4px); box-shadow: 0 16px 36px rgba(20,50,30,0.18); }
    .pz .pv { height: 170px; display: flex; align-items: center; justify-content: center; }
    .pz.s .pv { background: linear-gradient(135deg, #E7EEF8, #C9D8F0); }
    .pz.b .pv { background: linear-gradient(135deg, #FBEADB, #F4D3B5); }
    .pz.g .pv { background: linear-gradient(135deg, #EAF3DE, #CFE6B8); }
    .pz .body { padding: 1.1rem 1.25rem 1.3rem; display: flex; flex-direction: column; flex: 1; }
    .pz .kind { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    .pz.s .kind { color: #3E5C8A; } .pz.b .kind { color: #A35F31; } .pz.g .kind { color: #3B6D11; }
    .pz h2 { font-size: 1.3rem; margin: 0.25rem 0 0.4rem; }
    .pz p { color: var(--text-muted); font-size: 0.93rem; margin: 0 0 0.9rem; flex: 1; }
    .pz .meta { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .pz .meta span { font-size: 0.78rem; background: #F2F4F1; border-radius: 6px; padding: 0.2rem 0.55rem; color: #444; }
    .pz .btn { text-align: center; color: #fff; font-weight: 700; padding: 0.7rem 1rem; border-radius: 10px; }
    .pz.s .btn { background: #3E5C8A; } .pz.b .btn { background: #C2662A; } .pz.g .btn { background: var(--green); }

    .pv-sudoku { display: grid; grid-template-columns: repeat(3, auto); gap: 3px; background: #3E5C8A; padding: 3px; border-radius: 8px; transform: rotate(-4deg); box-shadow: 0 8px 16px rgba(30,50,90,0.25); }
    .pv-sudoku div { display: grid; grid-template-columns: repeat(3, 14px); gap: 1px; background: #9DB1D3; }
    .pv-sudoku span { width: 14px; height: 14px; background: #fff; font: 700 9px/14px 'Open Sans', sans-serif; text-align: center; color: #3E5C8A; }
    .pv-balance { display: grid; grid-template-columns: repeat(4, 24px); gap: 5px; background: #fff; padding: 9px; border-radius: 12px; transform: rotate(3deg); box-shadow: 0 8px 16px rgba(120,60,20,0.2); }
    .pv-balance span { width: 24px; height: 24px; border-radius: 50%; background: #F1EEE9; }
    .pv-balance .g { background: #4E8A1E; } .pv-balance .o { background: #E8772E; border-radius: 6px; }
    .pv-garden { display: grid; grid-template-columns: repeat(5, 26px); gap: 2px; padding: 5px; background: #fff; border-radius: 10px; transform: rotate(-3deg); box-shadow: 0 8px 16px rgba(40,80,20,0.2); }
    .pv-garden span { width: 26px; height: 26px; border-radius: 4px; font-size: 15px; line-height: 26px; text-align: center; }
    .pa { background: #F9D9E0; } .pb { background: #D6E9F7; } .pc { background: #FFF0B8; } .pd { background: #DDEFD0; } .pe { background: #E8DDF5; }

    .why { max-width: 1000px; margin: 0 auto 2.5rem; padding: 0 1.5rem; }
    .why-card { background: #F1E8F5; border-radius: 16px; padding: 1.6rem 1.8rem; display: grid; grid-template-columns: auto 1fr; gap: 1.4rem; align-items: center; }
    .why-card .big { font-size: 2.6rem; font-weight: 800; color: #7A4E8C; line-height: 1; text-align: center; }
    .why-card .big small { display: block; font-size: 0.8rem; font-weight: 600; letter-spacing: 0.04em; margin-top: 0.3rem; }
    .why-card h2 { font-size: 1.2rem; margin: 0 0 0.35rem; }
    .why-card p { margin: 0; color: #4a3d52; font-size: 0.95rem; }
    .why-card a { color: #7A4E8C; font-weight: 600; text-decoration: underline; }
    .soon-line { text-align: center; color: var(--text-muted); font-size: 0.92rem; margin: -1rem auto 2rem; padding: 0 1.5rem; }
    @media (max-width: 860px) { .pz-grid { grid-template-columns: 1fr; } .pz { flex-direction: row; } .pz .pv { width: 42%; height: auto; min-height: 170px; }  }
    @media (max-width: 640px) { .ph-inner { grid-template-columns: 1fr; text-align: center; padding: 2.2rem 1.2rem 3rem; } .ph p.lead { margin-left: auto; margin-right: auto; } .ph .chips { justify-content: center; } .ph .char { order: -1; } .ph .char img { max-width: 170px; }
      .pz { flex-direction: column; } .pz .pv { width: auto; min-height: 150px; height: 150px; } .why-card { grid-template-columns: 1fr; text-align: center; } }
  </style>
"""

index = head(
    "Puzzles",
    "Free daily puzzles for grown-ups: a new Sudoku, Balance and Garden Plots logic puzzle every day. No sign-up, works on your phone.",
    "https://over40wellness.com/puzzles/",
) + TOP + """

  <section class="ph" id="puzzlesHero">
    <div class="snow" id="snow" aria-hidden="true"></div>
    <div class="ph-inner">
      <div>
        <span class="date" id="todayDate">Today's puzzles</span>
        <h1>Your daily <em>brain workout</em></h1>
        <p class="lead">Three fresh puzzles every day, from gentle to properly tough. A few minutes with a cup of tea to keep your mind busy.</p>
        <div class="chips"><span>✔ Free</span><span>✔ No sign-up</span><span>✔ Works on your phone</span><span>✔ New every day</span></div>
        <a class="go" href="/puzzles/sudoku.html">Start with today's Sudoku →</a>
      </div>
      <div class="char"><img id="heroChar" src="/images/puzzles-brain-santa.png" alt="A cheerful cartoon brain in a Santa hat, waving" width="300" height="288" /></div>
    </div>
  </section>

  <div class="pz-wrap">
    <div class="pz-grid">
      <a class="pz s" href="/puzzles/sudoku.html">
        <div class="pv" aria-hidden="true">""" + mini_sudoku() + """</div>
        <div class="body">
          <span class="kind">Numbers</span>
          <h2>Daily Sudoku</h2>
          <p>The classic. Fill every row, column and box with 1 to 9.</p>
          <div class="meta"><span>4 levels</span><span>Easy to Expert</span><span>5–20 min</span></div>
          <span class="btn">Play today's Sudoku →</span>
        </div>
      </a>
      <a class="pz b" href="/puzzles/balance.html">
        <div class="pv" aria-hidden="true">""" + mini_balance() + """</div>
        <div class="body">
          <span class="kind">Logic</span>
          <h2>Daily Balance</h2>
          <p>Fill the grid with green and orange so every row and column balances.</p>
          <div class="meta"><span>3 levels</span><span>Pure logic</span><span>3–10 min</span></div>
          <span class="btn">Play today's Balance →</span>
        </div>
      </a>
      <a class="pz g" href="/puzzles/garden-plots.html">
        <div class="pv" aria-hidden="true">""" + mini_garden() + """</div>
        <div class="body">
          <span class="kind">Logic</span>
          <h2>Daily Garden Plots</h2>
          <p>One flower in every row, column and coloured plot, with no two touching.</p>
          <div class="meta"><span>3 levels</span><span>6×6 to 9×9</span><span>5–15 min</span></div>
          <span class="btn">Play today's Garden Plots →</span>
        </div>
      </a>
    </div>
  </div>

  <p class="soon-line">More daily puzzles are on the way, including a weekly crossword.</p>

  <section class="why">
    <div class="why-card">
      <div class="big">19,000<small>ADULTS AGED 50+</small></div>
      <div>
        <h2>Why puzzles?</h2>
        <p>In a large UK study, people who did word and number puzzles more often tended to score better on memory and thinking tests. It doesn't prove puzzles are the reason, and they're no magic cure, but they're an easy daily habit to enjoy alongside moving more, good sleep and a decent diet. <a href="/blog/brain-sharp-habits-over-40.html">More brain-friendly habits</a></p>
      </div>
    </div>
  </section>

  <script src="/assets/puzzles-home.js?v=1" defer></script>
""" + BOTTOM

# Friday Puzzle Pack sign-up box (added 4 Dec 2026). The PDF is made by tools/make_puzzle_pack.js.
PACK_BOX = """
  <section class="pack-box" id="puzzle-pack">
    <div class="pack-card">
      <img src="/images/puzzle-pack-cover.png" alt="The Friday Puzzle Pack cover" width="130" height="115" loading="lazy" />
      <div>
        <div class="pack-intro">
          <span class="tag">Free every Friday</span>
          <h2>Get the Friday Puzzle Pack</h2>
          <ul>
            <li><b>7 printable puzzles</b> in big print, easy to hard</li>
            <li>Puzzles you <b>won't find</b> on the website</li>
            <li>This week's <b>Myth Buster</b>, and all the answers</li>
          </ul>
        </div>
        <form class="pack-form" id="packForm">
          <input name="fname" type="text" placeholder="First name" autocomplete="given-name" aria-label="First name" />
          <input name="email" type="email" placeholder="Email address" required autocomplete="email" aria-label="Email address" />
          <button type="submit">Send me the puzzle pack</button>
          <p class="pack-small">One email a week. Unsubscribe any time. <a href="/privacy.html">Privacy</a></p>
        </form>
        <div class="pack-done" id="packDone">
          <h2>You're in! 🎉</h2>
          <p>Here's this week's pack. Print it out, grab a pen and enjoy. The next one arrives on Friday.</p>
          <a class="dl" href="/puzzle-pack/latest.pdf" download>Download this week's pack</a>
        </div>
      </div>
    </div>
  </section>
"""
PACK_HEAD = '  <link rel="stylesheet" href="/assets/puzzle-pack.css?v=1" />\n'
PACK_JS = '  <script src="/assets/puzzle-pack.js?v=1" defer></script>\n'
def add_pack(page):
    page = page.replace("</head>", PACK_HEAD + "</head>", 1)
    page = page.replace("  <footer>", PACK_BOX + "\n  <footer>", 1)
    return page.replace("</body>", PACK_JS + "</body>", 1)
index = index.replace("</head>", INDEX_CSS + "</head>", 1)
sudoku, index, balance, garden = (add_pack(x) for x in (sudoku, index, balance, garden))

os.makedirs(os.path.join(SITE, "puzzles"), exist_ok=True)
open(os.path.join(SITE, "puzzles", "sudoku.html"), "w").write(sudoku)
open(os.path.join(SITE, "puzzles", "index.html"), "w").write(index)
open(os.path.join(SITE, "puzzles", "balance.html"), "w").write(balance)
open(os.path.join(SITE, "puzzles", "garden-plots.html"), "w").write(garden)
print("built puzzles/index.html, sudoku.html, balance.html and garden-plots.html")
