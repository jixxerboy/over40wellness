#!/usr/bin/env python3
"""Adds the "New on the site" files to every page (the "New" menu labels need them everywhere),
and the empty strip spot under the home page's top banner.

    python3 tools/add_whats_new.py

The list of new things lives in assets/whats-new.js (edit that, not the pages).
optin-page.html is skipped on purpose (no menu there).
"""
import glob, os

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKIP = {"optin-page.html", "google180f05ff848d90d3.html"}
CSS_TAG = '<link rel="stylesheet" href="/assets/whats-new.css?v=2" />'
JS_TAG = '<script src="/assets/whats-new.js?v=5" defer></script>'
STRIP = '<div id="whats-new" hidden></div>'

changed = []
for path in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
    rel = os.path.relpath(path, SITE)
    if os.path.basename(rel) in SKIP or "netlify" in rel.split(os.sep):
        continue
    s = open(path).read()
    before = s
    if "<nav" not in s:
        continue
    if CSS_TAG not in s:
        s = s.replace("</head>", "  " + CSS_TAG + "\n</head>", 1)
    if JS_TAG not in s:
        s = s.replace("</body>", "  " + JS_TAG + "\n</body>", 1)
    if rel == "index.html" and STRIP not in s:
        i = s.index("</section>", s.index('<section class="hero">')) + len("</section>")
        s = s[:i] + "\n\n  <!-- NEW ON THE SITE (filled in by assets/whats-new.js) -->\n  " + STRIP + s[i:]
    if s != before:
        open(path, "w").write(s)
        changed.append(rel)

print(f"updated {len(changed)} pages")
