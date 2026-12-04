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

index = head(
    "Puzzles",
    "Free daily puzzles for grown-ups: a new Sudoku, Balance and Garden Plots logic puzzle every day. No sign-up, works on your phone.",
    "https://over40wellness.com/puzzles/",
) + TOP + """

  <div class="page-hero">
    <h1>Puzzles</h1>
    <p>A daily challenge to keep your mind busy. Free, no sign-up, and it works on your phone.</p>
  </div>

  <div class="puzzle-grid">
    <div class="puzzle-card">
      <div class="puzzle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/></svg></div>
      <h2>Daily Sudoku</h2>
      <p>A new puzzle every day at four levels, from Easy to a properly tough Expert.</p>
      <a class="btn" href="/puzzles/sudoku.html">Play today's Sudoku →</a>
    </div>
    <div class="puzzle-card">
      <div class="puzzle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="8.6" cy="8.6" r="2.4" fill="currentColor" stroke="none"/><rect x="13" y="13" width="4.6" height="4.6" rx="1" fill="#E8772E" stroke="none"/><circle cx="15.3" cy="8.6" r="2.2"/><rect x="6.4" y="13" width="4.6" height="4.6" rx="1"/></svg></div>
      <h2>Daily Balance</h2>
      <p>Fill the grid with green and orange so every row and column balances. Pure logic, three levels.</p>
      <a class="btn" href="/puzzles/balance.html">Play today's Balance →</a>
    </div>
    <div class="puzzle-card">
      <div class="puzzle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 3.5v8.5h8.5M3.5 12H8v8.5"/><circle cx="16.2" cy="16.2" r="1.3" fill="currentColor"/><path d="M16.2 13.3v.6M16.2 18.5v.6M13.3 16.2h.6M18.5 16.2h.6"/></svg></div>
      <h2>Daily Garden Plots</h2>
      <p>Plant one flower in every row, column and coloured plot, with no two touching. Three levels.</p>
      <a class="btn" href="/puzzles/garden-plots.html">Play today's Garden Plots →</a>
    </div>
    <div class="puzzle-card soon">
      <div class="puzzle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg></div>
      <h2>More coming soon</h2>
      <p>New daily puzzles are on the way, including a weekly crossword.</p>
    </div>
  </div>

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
sudoku, index, balance, garden = (add_pack(x) for x in (sudoku, index, balance, garden))

os.makedirs(os.path.join(SITE, "puzzles"), exist_ok=True)
open(os.path.join(SITE, "puzzles", "sudoku.html"), "w").write(sudoku)
open(os.path.join(SITE, "puzzles", "index.html"), "w").write(index)
open(os.path.join(SITE, "puzzles", "balance.html"), "w").write(balance)
open(os.path.join(SITE, "puzzles", "garden-plots.html"), "w").write(garden)
print("built puzzles/index.html, sudoku.html, balance.html and garden-plots.html")
