#!/usr/bin/env python3
"""Adds (or refreshes) the "Follow us" social icon row at the bottom of every page's footer.
Change the links below, then run it again:

    python3 tools/add_social.py

The look lives in assets/site-social.css. optin-page.html is skipped on purpose
(a sign-up page converts better without links leading away).
"""
import glob, os, re

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKIP = {"optin-page.html", "google180f05ff848d90d3.html"}
CSS_TAG = '<link rel="stylesheet" href="/assets/site-social.css?v=2" />'

ICONS = {
    "Facebook": ("https://www.facebook.com/profile.php?id=61591034260795",
        "M9.1 23.7v-8H6.6V12h2.5v-1.6c0-4.1 1.9-6 5.9-6 .8 0 2.1.2 2.7.3v3.4h-1.5c-1.9 0-2.7.7-2.7 2.6V12h3.9l-.7 3.7h-3.2v8.1A12 12 0 1 0 9.1 23.7z"),
    "Instagram": ("https://www.instagram.com/over40wellness_/",
        "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"),
    "TikTok": ("https://www.tiktok.com/@over40wellness_",
        "M12.5 0h4c.2 1.6.8 3.1 1.9 4.2 1.1 1.1 2.7 1.7 4.2 1.8v4.1c-1.5 0-3-.4-4.3-1-.6-.3-1.1-.6-1.6-.9v8.9c0 1.4-.4 2.8-1.2 4-1.3 1.9-3.5 3.1-5.8 3.2-1.4.1-2.8-.3-4-1C3.7 22.1 2.4 20 2.2 17.7v-1.5c.2-1.9 1.1-3.6 2.6-4.8 1.6-1.4 3.9-2.1 6-1.7v4.4c-1-.3-2.1-.2-2.9.3-.6.4-1.1 1-1.3 1.7-.2.5-.2 1-.1 1.5.3 1.6 1.8 2.9 3.4 2.8 1.1 0 2.1-.6 2.7-1.6.2-.3.4-.7.4-1.1.1-1.8.1-3.6.1-5.5V0z"),
    "YouTube": ("https://www.youtube.com/channel/UCfOrkrncjyGKKaMgbvNME-g",
        "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"),
}

links = "\n".join(
    f'      <a href="{url}" target="_blank" rel="noopener" aria-label="Over 40 Wellness on {name}" title="{name}">'
    f'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="{path}"/></svg></a>'
    for name, (url, path) in ICONS.items())
BLOCK = f'<div class="footer-social">\n      <span class="fs-label">Follow us</span>\n{links}\n    </div>'

changed = []
for path in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
    rel = os.path.relpath(path, SITE)
    if os.path.basename(rel) in SKIP or "netlify" in rel.split(os.sep):
        continue
    s = open(path).read()
    if "</footer>" not in s:
        print("no footer, skipped:", rel); continue
    before = s
    s = re.sub(r'\s*<div class="footer-social">.*?</div>', "", s, flags=re.S)   # remove an old copy
    s = s.replace("</footer>", "  " + BLOCK + "\n  </footer>", 1)
    if CSS_TAG not in s:
        s = s.replace("</head>", "  " + CSS_TAG + "\n</head>", 1)
    if s != before:
        open(path, "w").write(s); changed.append(rel)

print(f"updated {len(changed)} pages")
