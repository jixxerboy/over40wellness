#!/usr/bin/env python3
"""Adds the Cloudflare Web Analytics line (cookie-free visitor counting) to every page, just before </body>.

    python3 tools/add_analytics.py <CLOUDFLARE_TOKEN>

The token is the value of "token" in the snippet Cloudflare gives you, e.g.
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "abc123..."}'></script><!-- End Cloudflare Web Analytics -->
Running it again with a new token replaces the old line. .bak files and the Google verification page are skipped.
"""
import glob, os, re, sys

if len(sys.argv) != 2 or not re.fullmatch(r"[0-9a-f]{32}", sys.argv[1]):
    sys.exit("Usage: python3 tools/add_analytics.py <32-character Cloudflare token>")
TOKEN = sys.argv[1]
SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
# Cloudflare's own snippet (Dec 2026 format), with the token filled in
TAG = ("<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' "
       f"data-cf-beacon='{{\"token\": \"{TOKEN}\"}}'></script><!-- End Cloudflare Web Analytics -->")
OLD = re.compile(r"\s*<!-- Cloudflare Web Analytics[^>]*-->.*?(<!-- End Cloudflare Web Analytics -->|</script>)", re.S)

done = []
for path in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
    rel = os.path.relpath(path, SITE)
    if rel.startswith(("google", "tools/")) or "/." in rel:
        continue
    s = open(path).read()
    if "</body>" not in s:
        continue
    new = OLD.sub("", s).replace("</body>", "  " + TAG + "\n</body>", 1)
    if new != s:
        open(path, "w").write(new)
        done.append(rel)
print(f"Added to {len(done)} pages")
