#!/usr/bin/env python3
"""Add "hidden labels" (schema.org structured data, JSON-LD) to the website.

- Every blog article gets a BlogPosting label (headline, description, picture,
  date, topic, publisher) plus a breadcrumb (Home > Blog > article).
- Articles listed in tools/faqs.json also get a visible "Quick answers" Q&A
  section (before Sources/notes/CTA) plus a matching FAQPage label.
- The home page gets WebSite + Organization labels.

Safe to run again: it replaces its own block (id="o40-schema") each time.
Run from the website folder:  python3 tools/add_structured_data.py
The site stays anonymous: the author is "Over 40 Wellness", never a person.
"""
import html, json, re
from datetime import datetime
from pathlib import Path

SITE = "https://over40wellness.com"
ROOT = Path(__file__).resolve().parent.parent
ORG = {
    "@type": "Organization",
    "@id": SITE + "/#org",
    "name": "Over 40 Wellness",
    "url": SITE + "/",
    "logo": {"@type": "ImageObject", "url": SITE + "/images/logo.png"},
}
BLOCK_RE = re.compile(r'\s*<script type="application/ld\+json" id="o40-schema">.*?</script>', re.S)


def grab(pattern, text):
    m = re.search(pattern, text, re.S)
    return html.unescape(m.group(1)).strip() if m else None


def insert(page, data):
    tag = ('  <script type="application/ld+json" id="o40-schema">\n'
           + json.dumps(data, indent=2, ensure_ascii=False) + "\n  </script>\n")
    page = BLOCK_RE.sub("", page)
    return page.replace("</head>", tag + "</head>", 1)


FAQS = json.loads((ROOT / "tools" / "faqs.json").read_text(encoding="utf-8"))
FAQ_RE = re.compile(r"\n    <!-- o40-faq -->.*?<!-- /o40-faq -->", re.S)
# The Q&A goes after the last main section, before any of these end pieces.
END_MARKERS = ['>Sources<', 'class="disclaimer"', "general information", "Try it on a plate",
               "Fancy a challenge", "Looking for a melatonin-free", "For more, see our",
               "Want to go deeper?", 'class="cta-box"']


def add_faq_section(page, qa):
    page = FAQ_RE.sub("", page)
    start = page.index('<article class="post-body"')
    end = page.index("</article>", start)
    h2s = [m.start() for m in re.finditer(r"<h2>", page[start:end])]
    after = start + h2s[-1]
    hits = [page.find(m, after, end) for m in END_MARKERS]
    hits = [h for h in hits if h != -1]
    pos = min(hits) if hits else end
    pos = page.rfind("\n    <", after, pos)  # start of that top-level block
    items = "\n".join(
        f'      <h3>{html.escape(q, quote=False)}</h3>\n      <p>{html.escape(a, quote=False)}</p>'
        for q, a in qa)
    block = ("\n    <!-- o40-faq -->\n"
             '    <section class="faq" id="faq">\n'
             "      <style>.faq{margin:2.6rem 0 1rem;padding-top:1.6rem;border-top:1px solid var(--border)}"
             ".faq h2{margin-top:0}.faq h3{font-size:1.05rem;font-weight:700;margin:1.4rem 0 .4rem}"
             ".faq p{margin-bottom:.8rem}</style>\n"
             "      <h2>Quick answers</h2>\n" + items + "\n    </section>\n    <!-- /o40-faq -->")
    return page[:pos] + block + page[pos:]


def article(path):
    page = path.read_text(encoding="utf-8")
    url = grab(r'<link rel="canonical" href="([^"]+)"', page) or f"{SITE}/blog/{path.name}"
    title = grab(r"<title>(.*?)</title>", page) or ""
    headline = re.sub(r"\s*[–-]\s*Over 40 Wellness\s*$", "", title)
    h1 = grab(r"<h1[^>]*>(.*?)</h1>", page)
    if h1:
        headline = re.sub(r"<[^>]+>", "", h1).strip()
    desc = grab(r'<meta name="description" content="([^"]*)"', page)
    image = grab(r'<meta property="og:image" content="([^"]+)"', page)
    if not image:  # first picture that isn't the logo
        for src in re.findall(r'<img[^>]*src="([^"]+)"', page):
            if "logo" not in src:
                image = src if src.startswith("http") else SITE + src
                break
    meta = grab(r'class="post-meta">(.*?)<', page) or ""
    d = re.search(r"(\d{1,2} [A-Z][a-z]+ \d{4})", meta)
    date = datetime.strptime(d.group(1), "%d %B %Y").date().isoformat() if d else None
    topic = grab(r'class="post-tag">(.*?)<', page)

    post = {
        "@type": "BlogPosting",
        "@id": url + "#article",
        "mainEntityOfPage": url,
        "headline": headline[:110],
        "description": desc,
        "image": image,
        "datePublished": date,
        "dateModified": date,
        "articleSection": topic,
        "inLanguage": "en",
        "author": {"@id": SITE + "/#org"},
        "publisher": {"@id": SITE + "/#org"},
    }
    post = {k: v for k, v in post.items() if v}

    graph_extra = []
    qa = FAQS.get(path.name)
    if qa:
        page = add_faq_section(page, qa)
        graph_extra.append({
            "@type": "FAQPage",
            "@id": url + "#faq",
            "mainEntity": [{"@type": "Question", "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qa],
        })
    crumbs = {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": SITE + "/blog/"},
            {"@type": "ListItem", "position": 3, "name": headline},
        ],
    }
    path.write_text(insert(page, {"@context": "https://schema.org", "@graph": [ORG, post, crumbs] + graph_extra}),
                    encoding="utf-8")
    return path.name, date, bool(image)


def home():
    path = ROOT / "index.html"
    page = path.read_text(encoding="utf-8")
    site = {
        "@type": "WebSite",
        "@id": SITE + "/#website",
        "name": "Over 40 Wellness",
        "url": SITE + "/",
        "description": grab(r'<meta name="description" content="([^"]*)"', page),
        "inLanguage": "en",
        "publisher": {"@id": SITE + "/#org"},
    }
    path.write_text(insert(page, {"@context": "https://schema.org", "@graph": [ORG, site]}),
                    encoding="utf-8")


if __name__ == "__main__":
    for f in sorted((ROOT / "blog").glob("*.html")):
        if f.name != "index.html":
            print(*article(f))
    home()
    print("index.html (home) done")
