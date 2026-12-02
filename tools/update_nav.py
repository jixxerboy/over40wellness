#!/usr/bin/env python3
"""Copies the home page's menu (desktop menu + mobile hamburger menu) onto every other page,
so the menus always match. Run it again after changing the menu in index.html:

    python3 tools/update_nav.py

The look of the menu lives in assets/site-nav.css, the mobile open/close in assets/site-nav.js.
optin-page.html is skipped on purpose: a sign-up page converts better without a full menu.
"""
import glob, os, re

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKIP = {"index.html", "optin-page.html", "google180f05ff848d90d3.html"}
CSS_TAG = '<link rel="stylesheet" href="/assets/site-nav.css?v=2" />'
JS_TAG = '<script src="/assets/site-nav.js" defer></script>'

home = open(os.path.join(SITE, "index.html")).read()
NAV = re.search(r"<nav\b.*?</nav>", home, re.S).group(0)
MOBILE = re.search(r'<div class="mobile-menu" id="mobileMenu">.*?</div>', home, re.S).group(0)
BLOCK = NAV + "\n\n  " + MOBILE

changed = []
for path in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
    rel = os.path.relpath(path, SITE)
    if os.path.basename(rel) in SKIP and os.path.dirname(rel) == "":
        continue
    s = open(path).read()
    before = s
    # remove an old copy of the mobile menu, then replace the <nav> with the home page's menu
    s = re.sub(r'\s*<div class="mobile-menu" id="mobileMenu">.*?</div>', "", s, flags=re.S)
    s, n = re.subn(r"<nav\b.*?</nav>", lambda m: BLOCK, s, count=1, flags=re.S)
    if n == 0:
        print("no <nav> found, skipped:", rel)
        continue
    if CSS_TAG not in s:
        s = s.replace("</head>", "  " + CSS_TAG + "\n</head>", 1)   # after the page's own styles, so it wins
    if JS_TAG not in s:
        s = s.replace("</body>", "  " + JS_TAG + "\n</body>", 1)
    if s != before:
        open(path, "w").write(s)
        changed.append(rel)

print(f"updated {len(changed)} pages:")
for c in changed:
    print("  ", c)
