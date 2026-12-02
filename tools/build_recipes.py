#!/usr/bin/env python3
"""Builds the recipe pages (recipes/<slug>.html) and the Recipes page (recipes/index.html).

Edit the RECIPES list below, then run:

    python3 tools/build_recipes.py

It borrows the menu, footer and styles from an existing article (blog/chair-test-after-40.html),
so the recipe pages always match the rest of the site. Each recipe page carries Google's
Recipe structured data (hidden labels) so Google can show the picture, time and recipe details.

Pictures: images/recipes/<slug>.jpg (1200 wide) and images/recipes/thumbs/<slug>.jpg (600x400).
Wording rules: soft health wording ("many people find", "a good source of"), no claims that food
treats or cures anything, protein figures marked as approximate.
"""
import html, json, os, re

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEMPLATE = os.path.join(SITE, "blog", "chair-test-after-40.html")
PUBLISHED = "2026-12-02"
PUBLISHED_NICE = "2 December 2026"

PILLARS = {
    "energy": ("Energy &amp; Metabolism", "Energy"),
    "joint": ("Joint &amp; Pain Relief", "Joints"),
    "sleep": ("Sleep &amp; Recovery", "Sleep"),
    "brain": ("Brain &amp; Clarity", "Brain"),
}

RECIPES = [
    {
        "slug": "high-protein-breakfast-pot",
        "pillar": "energy",
        "title": "5-Minute High-Protein Breakfast Pot",
        "short": "Greek yoghurt, berries, oats and walnuts: about 25 g of protein with no cooking.",
        "description": "A 5-minute, no-cook high-protein breakfast for over-40s: Greek yoghurt, berries, oats, walnuts and chia. About 25 g of protein to start the day.",
        "image_alt": "A glass bowl of Greek yoghurt topped with blueberries, raspberries, oats, walnuts and chia seeds",
        "prep": 5, "cook": 0, "serves": 1, "protein": "about 25 g",
        "intro": [
            "If your breakfast is toast or cereal, you might only be getting 5–10 g of protein, and many people notice they're hungry again by mid-morning.",
            "This pot takes five minutes, needs no cooking, and gives you about 25 g of protein. Make it the night before and it's ready when you are.",
        ],
        "ingredients": [
            "200 g plain Greek-style yoghurt (full-fat or 0%)",
            "A handful (about 80 g) of berries, fresh or frozen",
            "2 tbsp (about 30 g) porridge oats",
            "1 tbsp chopped walnuts",
            "1 tsp chia seeds",
            "A small drizzle of honey (optional)",
        ],
        "method": [
            "Spoon the yoghurt into a bowl or jar.",
            "Stir in the oats and chia seeds.",
            "Top with the berries and walnuts. Add a little honey if you like it sweeter.",
            "Eat straight away, or cover and keep it in the fridge overnight. The oats soften and frozen berries thaw into a quick compote.",
        ],
        "tips": [
            "<strong>Plain, not flavoured:</strong> flavoured yoghurts often have a lot of added sugar. Sweeten with fruit instead.",
            "<strong>No walnuts?</strong> Use almonds, pumpkin seeds or a spoon of nut butter.",
            "<strong>Even more protein:</strong> stir in 2 tbsp of skyr or a scoop of unflavoured protein powder.",
        ],
        "why": [
            "Many experts suggest spreading protein across the day, with 20–30 g at each meal, to help keep muscles strong as we get older.",
            "Oats, chia and berries add fibre, which helps you feel full for longer.",
            "Walnuts and chia add plant omega-3 fats.",
        ],
        "related": [
            ("/blog/morning-routine-energy-over-40.html", "A simple morning routine for more energy after 40"),
            ("/blog/muscle-power-longevity-over-40.html", "Why muscle matters more after 40"),
        ],
        "note": "",
        "keywords": "high protein breakfast, over 40, greek yoghurt, no cook breakfast",
        "category": "Breakfast",
    },
    {
        "slug": "salmon-sweet-potato-traybake",
        "pillar": "joint",
        "title": "One-Tray Salmon &amp; Sweet Potato Traybake",
        "short": "An easy anti-inflammatory-style dinner: salmon, sweet potato, broccoli and olive oil in one tray.",
        "description": "An easy one-tray salmon and sweet potato dinner with broccoli, lemon and olive oil. A simple anti-inflammatory-style meal for over-40s, ready in 40 minutes.",
        "image_alt": "Roasted salmon fillets with lemon, sweet potato, broccoli and red onion in a roasting tray",
        "prep": 10, "cook": 30, "serves": 2, "protein": "about 30 g",
        "intro": [
            "This is the kind of meal that comes up again and again in anti-inflammatory and Mediterranean-style eating: oily fish, colourful veg and olive oil.",
            "It's all done in one tray, with very little washing up, and it's on the table in about 40 minutes.",
        ],
        "ingredients": [
            "2 salmon fillets (about 120 g each)",
            "2 medium sweet potatoes, cut into chunks (no need to peel)",
            "1 red onion, cut into wedges",
            "1 head of broccoli, cut into florets",
            "2 tbsp olive oil",
            "1 lemon",
            "1 tsp smoked paprika or dried mixed herbs",
            "Salt and black pepper",
        ],
        "method": [
            "Heat the oven to 200°C (180°C fan, gas 6).",
            "Put the sweet potato and onion in a large roasting tray. Toss with 1 tbsp olive oil, the paprika or herbs and a pinch of salt and pepper. Roast for 15 minutes.",
            "Take the tray out. Add the broccoli, drizzle with the rest of the oil and turn everything over.",
            "Make two spaces and lay the salmon in them, skin-side down. Squeeze over half the lemon and lay a couple of lemon slices on top.",
            "Roast for 12–15 minutes more, until the salmon flakes easily and the vegetables are tender and browned at the edges.",
        ],
        "tips": [
            "<strong>Swap the fish:</strong> trout or mackerel fillets work well too.",
            "<strong>Swap the veg:</strong> peppers, courgettes or cherry tomatoes (add tomatoes with the salmon).",
            "<strong>Cooking for one?</strong> Halve everything, or cook the full tray and have the second portion cold for lunch.",
        ],
        "why": [
            "Salmon is an oily fish, rich in omega-3 fats. The NHS suggests at least two portions of fish a week, one of them oily.",
            "Diets rich in oily fish, olive oil, vegetables and wholegrains are often described as anti-inflammatory, and many people with stiff joints say they feel better eating this way.",
            "It gives you about 30 g of protein per portion, which helps keep muscles strong around your joints.",
        ],
        "related": [
            ("/blog/anti-inflammatory-foods-joint-pain.html", "Anti-inflammatory foods for joint pain"),
            ("/blog/joint-pain-worse-after-40.html", "5 habits that can make joint pain worse after 40"),
        ],
        "note": "",
        "keywords": "salmon traybake, anti-inflammatory dinner, oily fish, joint health over 40",
        "category": "Dinner",
    },
    {
        "slug": "red-lentil-soup-early-supper",
        "pillar": "sleep",
        "title": "Light Red Lentil Soup for an Early Supper",
        "short": "A warming, easy-on-the-stomach supper you can eat 3 hours before bed.",
        "description": "A light red lentil and vegetable soup for an early evening meal. Easy on the stomach, ready in 35 minutes, and a good fit with a calmer bedtime routine after 40.",
        "image_alt": "A bowl of golden red lentil and vegetable soup with a swirl of yoghurt and spinach leaves",
        "prep": 10, "cook": 25, "serves": 4, "protein": "about 13 g",
        "intro": [
            "A big, rich meal late in the evening is one of the things many people over 40 find keeps them awake. That's why the \"3\" in the 10-3-2-1-0 sleep rule is: no big meals in the 3 hours before bed.",
            "This soup is the opposite of a heavy dinner. It's warming and filling but light, and it's easy to make a big pot that lasts a few nights.",
        ],
        "ingredients": [
            "1 tbsp olive oil",
            "1 onion, chopped",
            "2 carrots, chopped",
            "2 celery sticks, chopped",
            "2 garlic cloves, crushed",
            "1 tsp ground cumin",
            "200 g red lentils, rinsed",
            "1 tin (400 g) chopped tomatoes",
            "1 litre low-salt vegetable stock",
            "2 handfuls of spinach",
            "Juice of half a lemon",
            "Plain yoghurt, to serve (optional)",
        ],
        "method": [
            "Warm the oil in a large pan over a medium heat. Add the onion, carrot and celery and cook gently for 5–6 minutes until soft.",
            "Stir in the garlic and cumin and cook for 1 minute.",
            "Add the lentils, tomatoes and stock. Bring to the boil, then turn down and simmer for 20 minutes, stirring now and then, until the lentils have broken down.",
            "Stir in the spinach until it wilts, then add the lemon juice and a little salt and pepper.",
            "Leave it chunky, or blend half for a creamier soup. Serve with a spoon of yoghurt on top.",
        ],
        "tips": [
            "<strong>Make ahead:</strong> it keeps for 3 days in the fridge and freezes well.",
            "<strong>Not too spicy:</strong> if spicy food gives you heartburn at night, leave out the chilli and go easy on the cumin.",
            "<strong>Hungrier?</strong> Add a slice of wholemeal bread on the side.",
        ],
        "why": [
            "Eating earlier and lighter gives your body time to digest before you lie down, which many people find helps with heartburn and restless nights.",
            "Lentils are a good source of plant protein and fibre, so it fills you up without feeling heavy.",
            "Keep caffeine and alcohol out of your evenings too; both can disturb sleep.",
        ],
        "related": [
            ("/blog/wake-up-3am-after-40.html", "Why we wake at 3am after 40"),
            ("/blog/why-you-cant-sleep-after-40.html", "Why you can't sleep after 40"),
        ],
        "note": "",
        "keywords": "red lentil soup, light supper, eating before bed, sleep over 40",
        "category": "Supper",
    },
    {
        "slug": "smoked-mackerel-beetroot-salad",
        "pillar": "brain",
        "title": "Smoked Mackerel, Beetroot &amp; Walnut Salad",
        "short": "A 10-minute oily-fish lunch with beetroot, apple, walnuts and a yoghurt dressing.",
        "description": "A 10-minute smoked mackerel, beetroot and walnut salad with a yoghurt and dill dressing. An easy oily-fish lunch for over-40s, with no cooking.",
        "image_alt": "A plate of flaked smoked mackerel, beetroot, salad leaves, apple slices and walnuts with a yoghurt dressing",
        "prep": 10, "cook": 0, "serves": 2, "protein": "about 20 g",
        "intro": [
            "Oily fish comes up again and again in research on eating for a healthy brain as we age. But not everyone wants to cook fish for lunch.",
            "Smoked mackerel is ready to eat straight from the pack, so this salad takes ten minutes and no cooking.",
        ],
        "ingredients": [
            "2 smoked mackerel fillets (about 160 g), skin removed",
            "2 cooked beetroot (the vacuum-packed kind, not in vinegar), cut into wedges",
            "2 big handfuls of rocket or watercress",
            "1 apple, thinly sliced",
            "2 tbsp walnuts, roughly broken",
            "<em>Dressing:</em> 4 tbsp plain yoghurt, juice of half a lemon, 1 tsp horseradish or Dijon mustard, a little chopped dill (fresh or dried)",
        ],
        "method": [
            "Mix the dressing ingredients in a small bowl with a pinch of black pepper.",
            "Share the leaves between two plates.",
            "Add the beetroot and apple, then flake the mackerel over the top.",
            "Scatter over the walnuts and spoon on the dressing just before eating.",
        ],
        "tips": [
            "<strong>Watch the salt:</strong> smoked fish is quite salty, so you won't need to add any.",
            "<strong>Make it heartier:</strong> add a few cooked new potatoes or a slice of rye bread.",
            "<strong>Swap the fish:</strong> tinned sardines or hot-smoked salmon work too.",
        ],
        "why": [
            "Mackerel is one of the richest sources of omega-3 fats. Diets with regular oily fish are linked in studies with healthy ageing of the brain, though food alone can't prevent memory problems.",
            "Walnuts add plant omega-3s, and beetroot, leaves and apple bring fibre and colour.",
            "It gives you about 20 g of protein per plate.",
        ],
        "related": [
            ("/blog/brain-sharp-habits-over-40.html", "Daily habits to keep your brain sharp after 40"),
            ("/blog/brain-fog-after-40.html", "Brain fog after 40: common causes"),
        ],
        "note": "If you're on a low-salt diet, have smoked fish only now and then, or swap to fresh or tinned fish.",
        "keywords": "smoked mackerel salad, oily fish lunch, brain health food, over 40",
        "category": "Lunch",
    },
]

# ---------------------------------------------------------------- template pieces
tpl = open(TEMPLATE).read()
STYLE = re.search(r"<style>(.*?)</style>", tpl, re.S).group(1)
AFTER_STYLE_HEAD = re.search(r"</style>(.*?)</head>", tpl, re.S).group(1)       # site-nav / site-social css links
TOP = re.search(r"(<body>.*?)\s*<section class=\"post-hero\">", tpl, re.S).group(1)  # nav + mobile menu
BOTTOM = tpl[tpl.index("  <footer>"):]                                          # footer, scripts, analytics

EXTRA_CSS = """
    :root { --sleep: #3E5C8A; --sleep-bg: #E7EEF8; --energy: #A35F31; --energy-bg: #F8EADF; --joint: #3B6D11; --joint-bg: #EAF3DE; --brain: #7A4E8C; --brain-bg: #F1E8F5; }
    .post-tag.sleep { color: var(--sleep); background: var(--sleep-bg); }
    .post-tag.energy { color: var(--energy); background: var(--energy-bg); }
    .post-tag.joint { color: var(--joint); background: var(--joint-bg); }
    .post-tag.brain { color: var(--brain); background: var(--brain-bg); }
    .recipe-img { width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; border-radius: var(--radius); margin: 0.4rem 0 1.6rem; display: block; }
    .facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.6rem; margin: 0 0 2rem; }
    .fact { background: var(--green-pale); border: 1px solid var(--border); border-radius: var(--radius); padding: 0.7rem 0.5rem; text-align: center; }
    .fact b { display: block; font-size: 1.05rem; color: var(--green); }
    .fact span { font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .ingredients { background: var(--cream); border-radius: var(--radius); padding: 1.3rem 1.5rem 0.4rem; margin-bottom: 1.6rem; }
    .ingredients h2 { margin-top: 0 !important; }
    .post-body ol.method li { margin-bottom: 0.8rem; padding-left: 0.2rem; }
    .why { border-left: 4px solid var(--green-mid); padding: 0.2rem 0 0.2rem 1.2rem; margin: 2rem 0; }
    .read-more { background: var(--green-pale); border-radius: var(--radius); padding: 1.1rem 1.4rem; margin: 2rem 0; }
    .read-more p { margin: 0 0 0.4rem !important; font-weight: 600; }
    .read-more ul { margin: 0 0 0 1.2rem !important; }
    .read-more a, .inline-link { color: var(--green); font-weight: 600; text-decoration: underline; }
    .small-note { font-size: 0.85rem; color: var(--text-muted); }
    .print-btn { background: none; border: 1px solid var(--green); color: var(--green); border-radius: 6px; padding: 0.4rem 0.9rem; font: inherit; font-size: 0.85rem; font-weight: 600; cursor: pointer; margin-left: 0.6rem; }
    @media (max-width: 600px) { .facts { grid-template-columns: repeat(2, 1fr); } }
    @media print { nav, .mobile-menu, footer, .cta-box, .back-link, .print-btn, .read-more { display: none !important; } .post-hero { background: none; padding: 0; } }
    /* Recipes page */
    .page-hero { background: linear-gradient(160deg, var(--green-pale) 0%, var(--cream) 100%); padding: 2.4rem 1.5rem 2rem; text-align: center; }
    .page-hero h1 { font-size: clamp(1.7rem, 3.6vw, 2.2rem); font-weight: 700; margin-bottom: 0.5rem; }
    .page-hero p { color: var(--text-muted); max-width: 560px; margin: 0 auto; }
    .recipe-grid { max-width: 960px; margin: 0 auto; padding: 2.5rem 1.5rem 3rem; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.3rem; }
    .recipe-card a { display: block; height: 100%; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: var(--white); transition: box-shadow 0.2s; }
    .recipe-card a:hover { box-shadow: 0 6px 18px rgba(0,0,0,0.08); }
    .recipe-card a:hover h2 { color: var(--green); }
    .recipe-card img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; display: block; }
    .recipe-card .body { padding: 1rem 1.2rem 1.2rem; }
    .recipe-card h2 { font-size: 1.1rem; line-height: 1.3; margin: 0.45rem 0 0.35rem; transition: color 0.2s; }
    .recipe-card p { font-size: 0.9rem; color: var(--text-muted); line-height: 1.5; }
    .recipe-card .meta { font-size: 0.8rem; margin-top: 0.6rem; color: var(--text-muted); }
    .recipes-note { max-width: 720px; margin: 0 auto; padding: 0 1.5rem 3.5rem; }
    @media (max-width: 680px) { .recipe-grid { grid-template-columns: 1fr; } }
"""


def mins(n):
    return f"PT{n}M"


def plain(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s))


def head(title, desc, url, image, og_type="article", extra=""):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="canonical" href="{url}" />
  <title>{title} – Over 40 Wellness</title>
  <meta name="description" content="{desc}" />
  <meta property="og:type" content="{og_type}" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{image}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap" rel="stylesheet" />
{extra}  <style>{STYLE}{EXTRA_CSS}  </style>{AFTER_STYLE_HEAD}</head>
"""


def recipe_page(r):
    url = f"https://over40wellness.com/recipes/{r['slug']}.html"
    img = f"https://over40wellness.com/images/recipes/{r['slug']}.jpg"
    pillar_name, _ = PILLARS[r["pillar"]]
    ld = {
        "@context": "https://schema.org",
        "@type": "Recipe",
        "name": plain(r["title"]),
        "image": [img],
        "description": r["description"],
        "author": {"@type": "Organization", "name": "Over 40 Wellness", "url": "https://over40wellness.com/"},
        "datePublished": PUBLISHED,
        "prepTime": mins(r["prep"]),
        "cookTime": mins(r["cook"]),
        "totalTime": mins(r["prep"] + r["cook"]),
        "recipeYield": f"{r['serves']} serving" + ("s" if r["serves"] > 1 else ""),
        "recipeCategory": r["category"],
        "recipeCuisine": "British",
        "keywords": r["keywords"],
        "recipeIngredient": [plain(i) for i in r["ingredients"]],
        "recipeInstructions": [{"@type": "HowToStep", "text": plain(s)} for s in r["method"]],
        "nutrition": {"@type": "NutritionInformation", "proteinContent": r["protein"].replace("about ", "") + " (approx.)"},
    }
    ld_tag = '  <script type="application/ld+json">\n' + json.dumps(ld, indent=2, ensure_ascii=False) + "\n  </script>\n"
    total = r["prep"] + r["cook"]
    cook_fact = f"{r['cook']} min" if r["cook"] else "No cook"
    body = f"""
  <section class="post-hero">
    <div class="post-hero-inner">
      <span class="post-tag {r['pillar']}">Recipe · {pillar_name}</span>
      <h1>{r['title']}</h1>
      <p class="post-meta">{PUBLISHED_NICE} &nbsp;·&nbsp; Ready in {total} minutes <button class="print-btn" onclick="window.print()">Print recipe</button></p>
    </div>
  </section>

  <article class="post-body">
    <a href="/recipes/" class="back-link">← All recipes</a>

    <p>{r['intro'][0]}</p>
    <img src="/images/recipes/{r['slug']}.jpg" alt="{r['image_alt']}" class="recipe-img" width="1200" height="800" />
    <p>{r['intro'][1]}</p>

    <div class="facts">
      <div class="fact"><b>{r['prep']} min</b><span>Prep</span></div>
      <div class="fact"><b>{cook_fact}</b><span>Cook</span></div>
      <div class="fact"><b>{r['serves']}</b><span>Serves</span></div>
      <div class="fact"><b>~{r['protein'].replace('about ', '')}</b><span>Protein each</span></div>
    </div>

    <div class="ingredients">
      <h2>Ingredients</h2>
      <ul>
{chr(10).join('        <li>' + i + '</li>' for i in r['ingredients'])}
      </ul>
    </div>

    <h2>Method</h2>
    <ol class="method">
{chr(10).join('      <li>' + s + '</li>' for s in r['method'])}
    </ol>

    <h2>Tips and swaps</h2>
    <ul>
{chr(10).join('      <li>' + t + '</li>' for t in r['tips'])}
    </ul>

    <div class="why">
      <h2 style="margin-top:0.4rem">Why it's a good choice after 40</h2>
      <ul>
{chr(10).join('        <li>' + w + '</li>' for w in r['why'])}
      </ul>
    </div>

    <div class="read-more">
      <p>Read more:</p>
      <ul>
{chr(10).join(f'        <li><a href="{u}">{t}</a></li>' for u, t in r['related'])}
      </ul>
    </div>

    <p class="small-note"><em>Protein figures are approximate and depend on the brands you use. {r['note']} If you have a food allergy, a medical condition or a special diet, check with your GP or a dietitian.</em></p>

    <div class="cta-box">
      <p>Want a simple plan to reset your health after 40?</p>
      <a href="/optin-page.html">Get the Free Guide →</a>
    </div>
  </article>

"""
    return head(plain(r["title"]), r["description"], url, img, extra=ld_tag) + TOP + "\n" + body + BOTTOM


def index_page():
    url = "https://over40wellness.com/recipes/"
    cards = []
    for r in RECIPES:
        _, short_tag = PILLARS[r["pillar"]]
        cards.append(f"""    <article class="recipe-card">
      <a href="/recipes/{r['slug']}.html">
        <img src="/images/recipes/thumbs/{r['slug']}.jpg" alt="" width="600" height="400" loading="lazy" />
        <div class="body">
          <span class="post-tag {r['pillar']}">{short_tag}</span>
          <h2>{r['title']}</h2>
          <p>{r['short']}</p>
          <p class="meta">Ready in {r['prep'] + r['cook']} min · Serves {r['serves']} · ~{r['protein'].replace('about ', '')} protein</p>
        </div>
      </a>
    </article>""")
    body = f"""
  <div class="page-hero">
    <h1>Simple Recipes for Over-40s</h1>
    <p>Easy, everyday meals built around what matters after 40: plenty of protein, oily fish, colourful veg and lighter evenings. No fancy ingredients.</p>
  </div>

  <div class="recipe-grid">
{chr(10).join(cards)}
  </div>

  <div class="recipes-note">
    <p class="small-note"><em>Protein figures are approximate. If you have a food allergy, a medical condition or a special diet, check with your GP or a dietitian.</em></p>
  </div>

"""
    return head("Simple Recipes for Over-40s",
                "Easy healthy recipes for over-40s: high-protein breakfasts, oily-fish dinners and light suppers, each linked to our sleep, energy, joint and brain guides.",
                url, f"https://over40wellness.com/images/recipes/{RECIPES[0]['slug']}.jpg", og_type="website") + TOP + "\n" + body + BOTTOM


os.makedirs(os.path.join(SITE, "recipes"), exist_ok=True)
for r in RECIPES:
    open(os.path.join(SITE, "recipes", r["slug"] + ".html"), "w").write(recipe_page(r))
open(os.path.join(SITE, "recipes", "index.html"), "w").write(index_page())
print(f"built {len(RECIPES)} recipes + recipes/index.html")
