#!/usr/bin/env node
// Recipe swap swipe posts for TikTok (1080x1920). DEMO, 8 Dec 2026.
//   node tools/make_recipe_tiktok.js breakfast-pot  -> social/recipe-tiktok-demo/breakfast-pot/
//   node tools/make_recipe_tiktok.js breakfast-pot --feed  -> social/recipe-tiktok-demo/breakfast-pot/feed/  (1080x1350, Facebook + Instagram)
// Same fonts/greens as the Myth Buster slides, plain (not festive) look so the food photo stays the star.
// Words kept out of TikTok's bottom ~380px and right ~150px (caption + buttons sit there).
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const P = require("./make_puzzle_posts.js");
const FEED = process.argv.includes("--feed"), H = FEED ? 1350 : 1920;
const ROOT = path.join(__dirname, "..", "..");
const img = (f) => "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");

const RECIPES = {
  "breakfast-pot": {
    photo: "social/photo-posts-dec-2026/6-breakfast-pot.jpg",
    slides: [
      { pill: "After 40? Read this 👀", h2: `Your breakfast could be <span class="r">letting your muscles down</span>`,
        swap: { bad: ["🥣", "Sugary cereal", "or toast &amp; jam · only 5–10 g protein"], good: ["The 5-minute swap", "About 25 g protein · no cooking"] },
        sub: `<b>Swipe 👉</b> to see why it matters` },
      { pill: "The bit nobody tells you", stat: ["3–8%", `of our muscle can quietly disappear <b>every 10 years</b> from our 30s onwards`],
        list: [["🔥", "Less muscle can mean a <b>slower metabolism</b>, so the weight creeps on"], ["🦵", "Muscle <b>supports your knees, hips and back</b>"], ["🛍️", "It's what keeps the stairs, the shopping and the garden <b>easy</b>"]],
        small: `Source: Volpi et al., 2004` },
      { pill: "Cereal vs the pot", cmp: [["", "🥣 Cereal", "✅ The pot"], ["Protein", "5–10 g", "~25 g"], ["Fibre", "Low", "Oats, chia, berries"], ["Added sugar", "Often lots", "None*"], ["Keeps you full", "Till about 10:30", "Till lunch"]],
        small: `*Add honey if you like. Figures are typical, not exact.` },
      { pill: "Benefit 1 · Muscles", big: "💪", h2: `<span class="g">25 g of protein</span> to help protect your muscles`,
        sub: `Many experts suggest <b>20–30 g of protein at each meal</b> after 40. Breakfast is where most of us fall short. This pot gets you there.` },
      { pill: "Benefit 2 · Energy", big: "⚡", h2: `No more <span class="g">10:30 slump</span>`,
        sub: `Protein and fibre slow down how fast breakfast is digested, so many people say they get <b>steadier energy</b> and <b>fewer cravings</b>. Bye-bye biscuit tin 🍪` },
      { pill: "Benefit 3 · Heart, gut &amp; bones", h2: `Small pot, <span class="g">big helping</span>`,
        list: [["❤️", "<b>Oats</b> contain beta-glucan, a fibre linked with healthy cholesterol"], ["🧠", "<b>Walnuts &amp; chia</b>: plant omega-3s, linked with heart and brain health"], ["🦴", "<b>Greek yoghurt</b>: calcium to help keep bones strong"], ["🌱", "<b>Fibre</b> that feeds the friendly bacteria in your gut"], ["🫐", "<b>Berries</b>: vitamin C and natural sweetness"]] },
      { pill: "Make it in 5 minutes", photo: true,
        steps: ["200 g plain Greek yoghurt in a bowl or jar", "Stir in 2 tbsp oats + 1 tsp chia", "Top with berries + chopped walnuts", "Eat now, or leave in the fridge overnight"] },
      { pill: "Your turn", h2: `What's <span class="g">YOUR</span> usual breakfast? Be honest 😄👇`,
        sub: `Full recipe, with swaps:`, site: "over40wellness.com/recipes", small: `Link in our bio · Save this for tomorrow morning 🥣` },
    ],
    caption:
`Your breakfast could be letting your muscles down after 40 💪 What's YOUR usual breakfast? Be honest 😄👇

Swap the sugary cereal for this 5-minute pot: about 25 g of protein, fibre, omega-3s and calcium, no cooking. Swipe to see why it matters 👉

Full recipe: over40wellness.com/recipes

#over40 #healthybreakfast #highprotein #musclehealth #over40health #easyrecipes #foodswap`,
  },
  "salmon-traybake": {
    photo: "social/photo-posts-dec-2026/7-salmon-traybake.jpg",
    slides: [
      { pill: "Stiff knees? Read this 👀", h2: `Is your weeknight tea doing your <span class="r">joints</span> any favours?`,
        swap: { bad: ["🍟", "Breaded fish &amp; chips", "or nuggets · fried coating, little veg"], good: ["The one-tray swap", "About 30 g protein · one tray to wash"] },
        sub: `<b>Swipe 👉</b> to see why it matters` },
      { pill: "The bit nobody tells you", stat: ["4×", `Every 1 kg of extra weight can put about <b>4 kg more pressure</b> on your knees with each step`],
        list: [["🦵", "Joints get stiffer and creakier for many of us after 40"], ["🍟", "Diets heavy in fried, processed food are often <b>linked with more inflammation</b>"], ["💪", "Strong muscles <b>take pressure off</b> your knees and hips"]],
        small: `Source: Messier et al., 2005` },
      { pill: "Freezer tea vs the tray", cmp: [["", "🍟 Freezer tea", "✅ The tray"], ["Protein", "Often low", "~30 g"], ["Omega-3", "Very little", "Rich (salmon)"], ["Veg", "Hardly any", "Broccoli, sweet potato, onion"], ["Cooked in", "Fried coating", "Olive oil"]],
        small: `Figures are typical, not exact.` },
      { pill: "Benefit 1 · Joints", big: "🐟", h2: `<span class="g">Omega-3</span> for stiff, achy joints`,
        sub: `Salmon is an oily fish rich in omega-3. Research suggests it <b>may help ease joint stiffness</b>. The NHS suggests <b>2 portions of fish a week, 1 of them oily</b>.` },
      { pill: "Benefit 2 · Muscles", big: "💪", h2: `<span class="g">30 g of protein</span> to protect your knees`,
        sub: `From our 40s we tend to lose a little muscle each year. Keeping your legs strong <b>takes the strain off your joints</b> on the stairs and the school run.` },
      { pill: "Benefit 3 · Bones &amp; cartilage", h2: `One tray, <span class="g">lots of goodness</span>`,
        list: [["☀️", "<b>Salmon</b>: vitamin D to help keep bones strong"], ["🥦", "<b>Broccoli</b>: vitamin C, which your body needs to make collagen for cartilage"], ["🍠", "<b>Sweet potato</b>: slow-release carbs and fibre for steady energy"], ["🫒", "<b>Olive oil</b>: the heart of Mediterranean-style eating"]] },
      { pill: "Make it in 40 minutes", photo: true,
        steps: ["Roast sweet potato + red onion with oil and paprika, 200°C, 15 min", "Add broccoli and the rest of the oil", "Lay 2 salmon fillets on top, squeeze of lemon", "Roast 12–15 min more until it flakes"] },
      { pill: "Your turn", h2: `What's <span class="g">YOUR</span> go-to weeknight tea? 👇`,
        sub: `Full recipe, with swaps:`, site: "over40wellness.com/recipes", small: `Link in our bio · Save this for tonight's tea 🐟` },
    ],
    caption:
`Is your weeknight tea doing your joints any favours? 🦵 What's YOUR go-to weeknight tea? 👇

Swap the freezer tea for this one-tray salmon bake: omega-3, about 30 g of protein, vitamin C and vitamin D. Swipe to see why it matters 👉

Full recipe: over40wellness.com/recipes

#over40 #jointhealth #healthydinner #salmonrecipe #traybake #over40health #foodswap`,
  },
  "lentil-soup": {
    photo: "social/photo-posts-dec-2026/8-lentil-soup.jpg",
    slides: [
      { pill: "Waking at 3am? Read this 👀", h2: `Is your late dinner <span class="r">keeping you awake</span>?`,
        swap: { bad: ["🍛", "A big 9pm dinner", "takeaway, pie &amp; chips, seconds"], good: ["The early, light swap", "About 13 g protein · ready in 35 min"] },
        sub: `<b>Swipe 👉</b> to see why it matters` },
      { pill: "The bit nobody tells you", stat: ["3–4 hrs", `is how long the NHS suggests leaving <b>between eating and bed</b> if heartburn keeps you up`],
        list: [["🛌", "A big, rich meal late means your body is <b>still digesting</b> when you lie down"], ["🔥", "Many people over 40 find it brings on <b>heartburn</b>"], ["⏰", "Hello, restless night and the <b>3am wake-up</b>"]],
        small: `Source: NHS, heartburn and acid reflux` },
      { pill: "Late dinner vs the soup", cmp: [["", "🍛 Late dinner", "✅ The soup"], ["When", "8–9pm", "3+ hrs before bed"], ["Feels", "Heavy, rich", "Light but filling"], ["Veg", "Not much", "Carrot, celery, tomato, spinach"], ["Night", "Many say restless", "Time to digest"]],
        small: `Figures are typical, not exact.` },
      { pill: "Benefit 1 · Sleep", big: "😴", h2: `Give your body <span class="g">time to digest</span>`,
        sub: `It's the <b>"3"</b> in our 10-3-2-1-0 sleep rule: <b>no big meals in the 3 hours before bed</b>. A lighter, earlier supper means you're not lying down on a full stomach.` },
      { pill: "Benefit 2 · Full, not heavy", big: "🫘", h2: `<span class="g">Plant protein</span> and fibre`,
        sub: `Red lentils give you protein and fibre, so a bowl <b>fills you up without that stuffed feeling</b>, and you're not raiding the kitchen at 10pm.` },
      { pill: "Benefit 3 · Veg, heart &amp; gut", h2: `One pot, <span class="g">lots of goodness</span>`,
        list: [["🥕", "<b>Carrots, celery and tomatoes</b>: plenty of veg in one bowl"], ["🥬", "<b>Spinach</b>: extra greens, plus folate and iron"], ["🌱", "<b>Lentil fibre</b> to feed the friendly bacteria in your gut"], ["🍋", "<b>Lemon and cumin</b>: big flavour without much salt"]] },
      { pill: "Make it in 35 minutes", photo: true,
        steps: ["Soften onion, carrot + celery in oil, 5 min", "Add garlic, cumin, 200 g red lentils, tomatoes + 1 L stock", "Simmer 20 min until the lentils break down", "Stir in spinach + lemon. Serves 4, freezes well"] },
      { pill: "Your turn", h2: `What time do <span class="g">YOU</span> eat your evening meal? 👇`,
        sub: `Full recipe, with swaps:`, site: "over40wellness.com/recipes", small: `Link in our bio · Save this for a cosy early supper 🍲` },
    ],
    caption:
`Is your late dinner keeping you awake? 😴 What time do YOU eat your evening meal? 👇

Swap the big 9pm meal for this light red lentil soup, eaten early: plant protein, fibre, lots of veg, and time to digest before bed. Swipe to see why it matters 👉

Full recipe: over40wellness.com/recipes

#over40 #sleepbetter #healthydinner #lentilsoup #souprecipe #over40health #foodswap`,
  },
  "mackerel-salad": {
    photo: "social/photo-posts-dec-2026/9-mackerel-salad.jpg",
    slides: [
      { pill: "Foggy afternoons? Read this 👀", h2: `Is your meal deal <span class="r">fogging up your afternoon</span>?`,
        swap: { bad: ["🥪", "The meal deal", "white sandwich, crisps, fizzy drink"], good: ["The 10-minute swap", "About 20 g protein · no cooking"] },
        sub: `<b>Swipe 👉</b> to see why it matters` },
      { pill: "The bit nobody tells you", stat: ["1 a week", `portion of <b>oily fish</b> is what the NHS suggests, and <b>most of us don't eat enough fish</b>`],
        list: [["🥪", "A meal deal is mostly <b>refined carbs, salt and sugar</b>"], ["🌫️", "Many of us feel <b>foggy by mid-afternoon</b>"], ["🍫", "…and end up reaching for <b>something sweet</b>"]],
        small: `Source: NHS, fish and shellfish` },
      { pill: "Meal deal vs the salad", cmp: [["", "🥪 Meal deal", "✅ The salad"], ["Omega-3", "Hardly any", "Rich (mackerel, walnuts)"], ["Veg &amp; fibre", "Little", "Beetroot, leaves, apple"], ["Sugar", "Fizzy drink", "No added sugar"], ["Afternoon", "Many say foggy", "Fuller for longer"]],
        small: `Figures are typical, not exact.` },
      { pill: "Benefit 1 · Brain", big: "🧠", h2: `<span class="g">Omega-3</span> for your brain`,
        sub: `Smoked mackerel is one of the richest sources of omega-3. Diets with <b>regular oily fish are linked with healthy brain ageing</b>, and it's ready to eat straight from the pack.` },
      { pill: "Benefit 2 · Energy", big: "⚡", h2: `<span class="g">20 g of protein</span>, no 3pm slump`,
        sub: `Protein keeps you <b>fuller for longer</b> than a sandwich and crisps, so many people say they get <b>steadier energy</b> through the afternoon.` },
      { pill: "Benefit 3 · Colour &amp; fibre", h2: `One plate, <span class="g">lots of goodness</span>`,
        list: [["🥗", "<b>Beetroot</b>: fibre and a big hit of colour"], ["🌰", "<b>Walnuts</b>: plant omega-3s and a good crunch"], ["🥬", "<b>Rocket or watercress</b>: more greens in your day"], ["🍎", "<b>Apple</b>: crunch and natural sweetness, not a fizzy drink"]] },
      { pill: "Make it in 10 minutes", photo: true,
        steps: ["Mix yoghurt, lemon, horseradish + dill", "Leaves on 2 plates, add beetroot + apple", "Flake 2 smoked mackerel fillets on top", "Scatter walnuts, spoon over the dressing"] },
      { pill: "Your turn", h2: `What's <span class="g">YOUR</span> usual lunch? Be honest 😄👇`,
        sub: `Full recipe, with swaps:`, site: "over40wellness.com/recipes", small: `Link in our bio · Save this for tomorrow's lunch 🐟` },
    ],
    caption:
`Is your meal deal fogging up your afternoon? 🧠 What's YOUR usual lunch? Be honest 😄👇

Swap it for this 10-minute smoked mackerel, beetroot and walnut salad: omega-3, about 20 g of protein, no cooking. Swipe to see why it matters 👉

Full recipe: over40wellness.com/recipes

#over40 #brainhealth #healthylunch #omega3 #lunchideas #over40health #foodswap`,
  },
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;background:linear-gradient(170deg,#EAF3DE 0%,#F7F5EE 55%,#FBF8F1 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:250px 120px 400px;text-align:center}
.top{position:absolute;top:170px;left:0;right:0;justify-content:center;display:flex;align-items:center;gap:14px}.top img{height:58px}
.brand{font-size:36px;font-weight:800;color:#3B6D11;letter-spacing:-0.5px}.brand span{color:#1A1A1A;font-weight:400}
.pill{margin-top:0;background:#3B6D11;color:#fff;font-weight:800;font-size:30px;letter-spacing:2px;text-transform:uppercase;padding:14px 34px;border-radius:40px}
h2{margin-top:36px;font-size:80px;line-height:1.1;font-weight:800;letter-spacing:-1.5px}
h2 .g{color:#3B6D11}h2 .r{color:#B3261E}
.sub{margin-top:36px;font-size:42px;line-height:1.38;color:#3c4043}.sub b{color:#1A1A1A}
.small{margin-top:32px;font-size:32px;color:#5F6368;line-height:1.4}
.list{margin-top:40px;text-align:left;width:100%}
.list div{background:#fff;border-radius:24px;padding:26px 32px;margin-bottom:20px;font-size:44px;line-height:1.3;box-shadow:0 8px 24px rgba(40,60,20,.10);display:flex;gap:22px;align-items:flex-start}
.list i{font-style:normal;flex:0 0 auto}
.steps{margin-top:40px;text-align:left;width:100%}
.steps div{background:#fff;border-radius:24px;padding:26px 32px;margin-bottom:20px;font-size:42px;line-height:1.3;box-shadow:0 8px 24px rgba(40,60,20,.10);display:flex;gap:26px;align-items:center}
.steps b{flex:0 0 72px;height:72px;border-radius:50%;background:#3B6D11;color:#fff;font-size:40px;display:flex;align-items:center;justify-content:center}
.photo{margin-top:36px;width:100%;height:360px;border-radius:30px;background-size:cover;background-position:center;box-shadow:0 18px 50px rgba(40,60,20,.22)}
.swap{margin-top:40px;width:100%;display:flex;flex-direction:column;gap:22px}
.card{position:relative;background:#fff;border-radius:30px;box-shadow:0 14px 40px rgba(40,60,20,.14);overflow:hidden;text-align:left}
.card .t{font-size:46px;font-weight:800;line-height:1.15}.card .s{margin-top:8px;font-size:34px;color:#5F6368}
.bad{padding:34px 140px 34px 150px;opacity:.9}.bad .e{position:absolute;left:36px;top:50%;transform:translateY(-50%);font-size:84px;filter:grayscale(.6)}
.bad .t{text-decoration:line-through;text-decoration-color:#B3261E;text-decoration-thickness:6px}
.good{border:6px solid #3B6D11}.good .pic{height:340px;background-size:cover;background-position:center}.good .tx{padding:26px 40px 32px}.good .s{color:#3B6D11;font-weight:700}
.tag{position:absolute;top:22px;right:22px;width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:50px;font-weight:800;color:#fff}
.tag.x{background:#B3261E;top:50%;transform:translateY(-50%)}.tag.v{background:#3B6D11}
.stat{margin-top:36px;background:#fff;border-radius:34px;padding:44px 46px;box-shadow:0 18px 50px rgba(40,60,20,.14);width:100%}
.stat .n{font-size:150px;font-weight:800;color:#B3261E;letter-spacing:-3px;line-height:1}
.stat .t{margin-top:14px;font-size:44px;line-height:1.35;color:#3c4043}.stat b{color:#1A1A1A}
.big{margin-top:36px;width:200px;height:200px;border-radius:50%;background:#fff;box-shadow:0 14px 40px rgba(40,60,20,.16);font-size:120px;display:flex;align-items:center;justify-content:center}
table.cmp{margin-top:40px;width:100%;border-collapse:separate;border-spacing:0;background:#fff;border-radius:30px;overflow:hidden;box-shadow:0 14px 40px rgba(40,60,20,.14);font-size:40px}
.cmp td{padding:30px 22px;border-bottom:2px solid #EEF0E8;line-height:1.25}.cmp tr:last-child td{border-bottom:0}
.cmp td:first-child{text-align:left;font-weight:700;color:#5F6368;width:30%}
.cmp td:nth-child(2){color:#B3261E;background:#FCF1F0}.cmp td:nth-child(3){color:#3B6D11;font-weight:800;background:#EEF6E6}
.cmp tr:first-child td{font-weight:800;font-size:40px;color:#1A1A1A}
.site{margin-top:30px;background:#3B6D11;color:#fff;font-size:46px;font-weight:800;padding:30px 44px;border-radius:26px}`
  + (FEED ? `
html{width:1080px;height:1350px;background:#F8F6EF}body{zoom:.8;width:1350px;height:1687px;padding:200px 150px 110px}.top{top:120px}` : "");
const HEAD = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet"><style>${CSS}</style></head><body>`;
const TOP = `<div class="top"><img src="${P.LOGO}"><div class="brand">Over40<span>Wellness</span></div></div>`;

function slideHTML(s, r) {
  const pic = img(r.photo);
  let b = s.pill ? `<div class="pill">${s.pill}</div>` : "";
  if (s.big) b += `<div class="big">${s.big}</div>`;
  if (s.stat) b += `<div class="stat"><div class="n">${s.stat[0]}</div><div class="t">${s.stat[1]}</div></div>`;
  if (s.cmp) b += `<table class="cmp">${s.cmp.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  if (s.h2) b += `<h2>${s.h2}</h2>`;
  if (s.swap) b += `<div class="swap"><div class="card bad"><span class="e">${s.swap.bad[0]}</span><div class="t">${s.swap.bad[1]}</div><div class="s">${s.swap.bad[2]}</div><span class="tag x">✕</span></div>` +
    `<div class="card good"><div class="pic" style="background-image:url(${pic})"></div><div class="tx"><div class="t">${s.swap.good[0]}</div><div class="s">${s.swap.good[1]}</div></div><span class="tag v">✓</span></div></div>`;
  if (s.photo) b += `<div class="photo" style="background-image:url(${pic})"></div>`;
  if (s.sub) b += `<p class="sub">${s.sub}</p>`;
  if (s.list) b += `<div class="list">${s.list.map(([e, t]) => `<div><i>${e}</i><span>${t}</span></div>`).join("")}</div>`;
  if (s.steps) b += `<div class="steps">${s.steps.map((t, i) => `<div><b>${i + 1}</b><span>${t}</span></div>`).join("")}</div>`;
  if (s.site) b += `<div class="site">${s.site}</div>`;
  if (s.small) b += `<p class="small">${FEED ? s.small.replace("Link in our bio · ", "") : s.small}</p>`;
  return `${HEAD}${TOP}${b}</body></html>`;
}

const key = process.argv.slice(2).find((a) => !a.startsWith("--")) || "breakfast-pot", r = RECIPES[key];
if (!r) { console.error("No recipe called", key, "- choose from:", Object.keys(RECIPES).join(", ")); process.exit(1); }
const out = path.join(ROOT, "social", "recipe-tiktok-demo", key, FEED ? "feed" : "");
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^slide-\d+\.png$/.test(f)) fs.rmSync(path.join(out, f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "o40-recipe-"));
r.slides.forEach((s, i) => {
  const html = path.join(tmp, `s${i + 1}.html`), png = path.join(tmp, `s${i + 1}.png`);
  fs.writeFileSync(html, slideHTML(s, r));
  execFileSync(P.CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--user-data-dir=" + path.join(tmp, "chrome"), "--window-size=1080," + H, "--virtual-time-budget=6000",
    "--screenshot=" + png, "file://" + html], { stdio: "ignore" });
  fs.copyFileSync(png, path.join(out, `slide-${i + 1}.png`));
});
fs.writeFileSync(path.join(out, "caption.txt"), r.caption + "\n");
console.log("made", out, `(${r.slides.length} slides)`);
