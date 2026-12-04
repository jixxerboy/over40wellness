#!/usr/bin/env node
// Myth-busting swipe posts ("poke fun at an old health myth, then give the right advice").
// Same look as the puzzle posts (festive 1 Dec - 6 Jan). One myth per run.
//   node tools/make_myth_post.js carrots           -> social/myth-posts/carrots/tiktok/   (1080x1920)
//   node tools/make_myth_post.js carrots --feed   -> social/myth-posts/carrots/feed/     (1080x1350, FB + IG)
// Rules: soft health wording, no medical claims, every "truth" checked against a real source (shown on the slide).
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const P = require("./make_puzzle_posts.js");

const FEED = process.argv.includes("--feed"), H = FEED ? 1350 : 1920;
const di = process.argv.indexOf("--date"), today = di > 0 ? process.argv[di + 1] : P.ukToday(), m = +today.slice(5, 7), d = +today.slice(8, 10);   // --date = the day it will be posted (snow + candy cane only 1 Dec - 6 Jan; red look always)
const FESTIVE = m === 12 || (m === 1 && d <= 6);

// ---- the myths ----
const MYTHS = {
  carrots: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "🥕", quote: `"Eat your carrots, they'll help you see in the dark!"`, who: "Every gran, ever" }, stamp: "MYTH BUSTED",
        sub: `Your gran said it. So did the British government… and <b>they</b> knew it wasn't true 😏<br>Swipe 👉` },
      { pill: "Where it came from", stat: ["1940", `The RAF had a secret new <b>radar</b> for finding enemy planes at night. To keep it quiet, Britain said its pilots were eating lots of <b>carrots</b>.`],
        small: `Ace pilot John "Cat's Eyes" Cunningham got the carrot credit.<br>He later said it was teamwork, not veg. 🥕✈️` },
      { pill: "Did it work?", h2: `Not sure it fooled the Germans… but it <span class="g">fooled the rest of us</span> for 80 years`,
        list: [["📣", `Posters said: "Carrots keep you healthy and help you see in the blackout"`], ["🥕", "By 1942 Britain had a 100,000-ton carrot surplus"]],
        small: `Sources: Smithsonian Magazine · Live Science` },
      { pill: "The truth", h2: `Carrots are good for you, but they <span class="g">won't</span> give you night vision`,
        sub: `Carrots contain beta-carotene, which your body turns into <b>vitamin A</b>. Your eyes need it, but if you already get enough, eating extra won't help you see better in the dark.` },
      { pill: "What to do instead", h2: `Look after your eyes after 40 👀`,
        list: [["👓", "Get your eyes tested every 2 years, or more often if your optician says"], ["🆓", "NHS eye tests are free at 60+, or 40+ with a close family history of glaucoma (free for everyone in Scotland)"], ["🥦", "Eat a colourful mix: carrots, leafy greens, eggs, oily fish"], ["🚗", "Headlight glare or struggling at night? Mention it at your eye test"]] },
      { pill: "Your turn", h2: `What health myth did <span class="g">YOUR</span> gran swear by? 👇`,
        sub: `Tell us in the comments and we might bust it next.`, site: "over40wellness.com", small: `Follow for a new Myth Buster every week 🥕` },
    ],
    caption:
`🥕 MYTH BUSTER: Do carrots really help you see in the dark? Your gran said so… and so did the British government in WWII, to hide a secret 🤫

Swipe to find out what they were hiding, and what actually helps your eyes after 40 👉

What health myth did YOUR gran swear by? Tell us below 👇
Send this to the friend who still believes it 😂
Follow for a new Myth Buster every week.

More for the over-40s: over40wellness.com
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #ww2history #over40 #over50 #eyehealth #healthyageing`,
  },
  steps: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "👟", quote: `"You need 10,000 steps a day or it doesn't count!"`, who: "Every fitness watch, ever" }, stamp: "MYTH BUSTED",
        sub: `Sounds very scientific… but it started life as a <b>1960s advert</b> 😏<br>Swipe 👉` },
      { pill: "Where it came from", stat: ["1965", `A Japanese company sold a pedometer called <b>"manpo-kei"</b>, which means <b>"10,000-step meter"</b>.`],
        small: `A catchy name, not a study.<br>There was no research behind the number. 📟` },
      { pill: "What the science says", h2: `For over-60s, the benefits <span class="g">levelled off at 6,000–8,000</span> steps`,
        list: [["📊", "A 2022 review pooled 15 studies of about 47,000 adults"], ["🚶", "Under-60s: it levelled off at around 8,000–10,000"], ["📈", "The biggest difference was between doing very little and doing a bit more"]],
        small: `Source: The Lancet Public Health (Paluch et al., 2022)` },
      { pill: "The truth", h2: `10,000 isn't magic, but <span class="g">every extra step counts</span>`,
        sub: `You don't have to hit a big round number to get something out of walking. If you're doing 3,000 now, 5,000 is a great step up.` },
      { pill: "What to do instead", h2: `Move a bit more after 40 🚶`,
        list: [["➕", "Start from what you do now and add about 1,000 steps a day"], ["🍽️", "Short walks count: after meals, to the shops, while on the phone"], ["⏱️", "The NHS suggests 150 minutes of moderate activity a week"], ["💪", "Add strength twice a week: carrying shopping and getting up from a chair count"]] },
      { pill: "Your turn", h2: `How many steps did <span class="g">YOU</span> do yesterday? 👇`,
        sub: `Check your phone and tell us in the comments. No judging!`, site: "over40wellness.com", small: `Follow for a new Myth Buster every week 👟` },
    ],
    caption:
`👟 MYTH BUSTER: Do you really need 10,000 steps a day? That number didn't come from a doctor… it came from a 1960s advert 📟

Swipe to find out where it came from, and what the research actually says for the over-40s 👉

How many steps did YOU do yesterday? Tell us below 👇
Send this to the friend who's glued to their step count 😂
Follow for a new Myth Buster every week.

More for the over-40s: over40wellness.com
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #10000steps #walking #over40 #over50 #healthyageing`,
  },
  water: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "💧", quote: `"Tea and coffee don't count. You need 8 glasses of WATER a day!"`, who: "Your mate with the giant water bottle" }, stamp: "MYTH BUSTED",
        sub: `We've all heard it… but it came from a report nobody read to the end 😏<br>Swipe 👉` },
      { pill: "Where it came from", stat: ["1945", `A US nutrition board said adults need about <b>2.5 litres</b> of water a day…`],
        small: `…then said most of it is already in your food.<br>Everyone forgot that bit. 🙈` },
      { pill: "Does my cuppa count?", h2: `Yes! Tea and coffee <span class="g">count</span> ☕`,
        list: [["✅", "The NHS says water, lower-fat milk and sugar-free drinks, including tea and coffee, all count"], ["🍲", "Food counts too: soup, fruit and veg are full of water"]],
        small: `Sources: NHS Eatwell Guide · Scientific American · The Week` },
      { pill: "The truth", h2: `There's no magic <span class="g">8 glasses of water</span>`,
        sub: `The NHS suggests about <b>6–8 cups or glasses of fluid</b> a day in total, from all your drinks. You may need more in hot weather or when you're active.` },
      { pill: "What to do instead", h2: `Stay topped up after 40 💧`,
        list: [["☕", "Have a drink with every meal and a few in between"], ["🟡", "Check your pee: pale yellow is a good sign"], ["👵", "Many people feel less thirsty as they get older, so keep a drink nearby"], ["🍷", "Go easy on sugary drinks and alcohol"]] },
      { pill: "Your turn", h2: `Tea or coffee: what's <span class="g">YOUR</span> go-to cuppa? ☕👇`,
        sub: `Tell us in the comments (and how many sugars!)`, site: "over40wellness.com", small: `Follow for a new Myth Buster every week 💧` },
    ],
    caption:
`💧 MYTH BUSTER: Do you really need 8 glasses of water a day, and does your cuppa not count? The rule came from a 1945 report… and everyone forgot the most important line ☕

Swipe to see what it really said, and how much the NHS actually suggests 👉

Tea or coffee: what's your go-to? Tell us below 👇
Send this to the friend who carries a 2-litre bottle everywhere 😂
Follow for a new Myth Buster every week.

More for the over-40s: over40wellness.com
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #hydration #cupoftea #over40 #over50 #healthyageing`,
  },
  brain: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "🧠", quote: `"We only use 10% of our brains!"`, who: "Every film trailer, ever" }, stamp: "MYTH BUSTED",
        sub: `Great for a film plot… but brain scans tell a very different story 😏<br>Swipe 👉` },
      { pill: "Where it came from", h2: `Nobody knows exactly who started it 🤷`,
        list: [["📚", `Early 1900s self-help writers turned "we don't use our full potential" into "we use 10% of our brain"`], ["🎬", "Films have kept it going ever since"]],
        small: `Sources: Scientific American · Britannica` },
      { pill: "Think about it", stat: ["20%", `Your brain is about <b>2%</b> of your body weight but uses about <b>20%</b> of your energy. Your body wouldn't waste that on a part you don't use.`] },
      { pill: "The truth", h2: `You use <span class="g">all</span> of your brain, just not all at once`,
        sub: `Brain scans show activity right across the brain over a normal day. And damage to almost any part has an effect, so there's no spare 90% sitting idle.` },
      { pill: "What to do instead", h2: `Keep your brain busy after 40 🧩`,
        list: [["🆕", "Try something new: a puzzle, a recipe, a few words of a language"], ["🚶", "Keep moving: what's good for your heart is good for your brain"], ["😴", "Look after your sleep"], ["☎️", "Keep in touch: chatting with friends is a workout too"]] },
      { pill: "Your turn", h2: `What keeps <span class="g">YOUR</span> brain busy? 👇`,
        sub: `Crosswords? Sudoku? Arguing with the telly? Tell us below.`, site: "over40wellness.com/puzzles", small: `Free daily puzzles, no sign-up · Follow for a new Myth Buster every week 🧠` },
    ],
    caption:
`🧠 MYTH BUSTER: Do we really only use 10% of our brains? Great for a film plot… but your brain is busier than you think 🎬

Swipe to find out where the myth came from, and how to keep your brain busy after 40 👉

What keeps YOUR brain busy? Tell us below 👇
Send this to the friend who says they're "only using 10%" 😂
Follow for a new Myth Buster every week.

Free daily puzzles, no sign-up: over40wellness.com/puzzles
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #brainhealth #brainfacts #over40 #over50 #healthyageing`,
  },
  hat: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "🧢", quote: `"Put a hat on! You lose most of your heat through your head!"`, who: "Every mum, every winter" }, stamp: "MYTH BUSTED",
        sub: `Wear the hat anyway… but the science behind it was a bit <b>wonky</b> 😏<br>Swipe 👉` },
      { pill: "Where it came from", stat: ["1950s", `US Army cold-weather tests put people in Arctic survival suits, with only their <b>heads</b> left uncovered.`],
        small: `So of course that's where the heat escaped! 🙈` },
      { pill: "What the science says", h2: `Your head loses only about <span class="g">7–10%</span> of your heat`,
        list: [["📏", "That's roughly what you'd expect for its size"], ["🥶", "Any bare part loses heat: head, hands or legs"]],
        small: `Sources: BMJ (2008) · Live Science` },
      { pill: "The truth", h2: `Your head isn't special, but a hat <span class="g">still helps</span>`,
        sub: `Your face and head feel the cold more, so a hat makes you <b>feel</b> warmer. Just don't forget the coat!` },
      { pill: "What to do instead", h2: `Keep warm this winter 🧣`,
        list: [["🧥", "Wear layers: they trap warm air better than one thick jumper"], ["🧤", "Cover what's bare: hat, gloves and scarf"], ["🏠", "The NHS suggests heating the rooms you use to at least 18°C"], ["🍲", "Have hot drinks and warm meals through the day"]] },
      { pill: "Your turn", h2: `Team <span class="g">hat</span> or team <span class="g">hood</span>? 👇`,
        sub: `Tell us in the comments. Bobble hats get bonus points.`, site: "over40wellness.com", small: `Follow for a new Myth Buster every week 🧢` },
    ],
    caption:
`🧢 MYTH BUSTER: Do you really lose most of your heat through your head? Your mum said so… and it all started with some very odd Army tests in the 1950s 🙈

Swipe to find out what went wrong, and how to really keep warm this winter 👉

Team hat or team hood? Tell us below 👇
Send this to the friend who won't wear a coat 😂
Follow for a new Myth Buster every week.

More for the over-40s: over40wellness.com
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #winter #keepwarm #over40 #over50 #healthyageing`,
  },
  sleep: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "😴", quote: `"You need less sleep as you get older!"`, who: "Everyone who's up at 5am" }, stamp: "MYTH BUSTED",
        sub: `It's not that you <b>need</b> less… it just gets harder to get 😏<br>Swipe 👉` },
      { pill: "What the experts say", stat: ["7–9", `hours a night is what older adults <b>still need</b>, the same as younger adults.`],
        small: `Source: US National Institute on Aging` },
      { pill: "So why do we sleep less?", h2: `It's the <span class="g">ability</span> to sleep that drops, not the need`,
        list: [["🌅", "Our body clock shifts earlier: sleepy in the evening, awake at dawn"], ["🚽", "More trips to the loo in the night"], ["😣", "Aches, worries and some medicines can wake us up"]],
        small: `Sources: National Institute on Aging · Geriatrics journal review (1997)` },
      { pill: "The truth", h2: `You still need a <span class="g">good night's sleep</span> after 40`,
        sub: `Waking early and feeling fine in the day is normal. Feeling tired <b>all the time</b> isn't something you just have to put up with.` },
      { pill: "What to do instead", h2: `Help your sleep after 40 🛏️`,
        list: [["⏰", "Keep the same bed and wake-up times, even at weekends"], ["☀️", "Get some daylight in the morning"], ["☕", "Try no caffeine after lunchtime"], ["🩺", "Loud snoring or always tired? Have a chat with your GP"]] },
      { pill: "Your turn", h2: `What time do <span class="g">YOU</span> wake up without an alarm? ⏰👇`,
        sub: `Tell us in the comments. Any 5am club members?`, site: "over40wellness.com", small: `Follow for a new Myth Buster every week 😴` },
    ],
    caption:
`😴 MYTH BUSTER: Do you really need less sleep as you get older? It's one of the most common things we hear… but the experts say it's not true 🛏️

Swipe to find out why sleep gets harder after 40, and what can help 👉

What time do YOU wake up without an alarm? Tell us below 👇
Send this to the friend who's always up at 5am 😂
Follow for a new Myth Buster every week.

More for the over-40s: over40wellness.com
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #sleep #sleeptips #over40 #over50 #healthyageing`,
  },
  eggs: {
    slides: [
      { kicker: "Myth Buster", paper: { emo: "🥚", quote: `"Go easy on the eggs, they're bad for your cholesterol!"`, who: "Every 1980s diet book" }, stamp: "MYTH BUSTED",
        sub: `For years we were told to ration eggs… turns out most of us <b>didn't need to</b> 😏<br>Swipe 👉` },
      { pill: "Where it came from", h2: `Egg yolks contain cholesterol, so it <span class="g">seemed</span> to make sense`,
        list: [["🥚", "Egg yolks are naturally high in cholesterol"], ["📋", "For years, people were told to limit how many eggs they ate"]] },
      { pill: "What experts say now", stat: ["No limit", `The NHS and the British Heart Foundation say there's <b>no recommended limit</b> on eggs for most people.`],
        small: `Sources: NHS · British Heart Foundation` },
      { pill: "The truth", h2: `<span class="g">Saturated fat</span> matters more than eggs`,
        sub: `For most people, the saturated fat we eat has a bigger effect on blood cholesterol than the cholesterol in eggs. If you have a cholesterol condition, follow your doctor's advice.` },
      { pill: "What to do instead", h2: `Enjoy eggs the healthy way 🍳`,
        list: [["🍳", "Boil, poach or scramble them without lots of butter"], ["🥓", "Watch what comes with them: bacon, sausages and fry-ups"], ["🥗", "Pair them with veg or wholegrain toast"], ["🩺", "Aged 40–74 in England? Ask about a free NHS Health Check, which includes cholesterol"]] },
      { pill: "Your turn", h2: `How do <span class="g">YOU</span> like your eggs? 🍳👇`,
        sub: `Boiled, poached, scrambled or fried? Tell us below.`, site: "over40wellness.com", small: `Follow for a new Myth Buster every week 🥚` },
    ],
    caption:
`🥚 MYTH BUSTER: Are eggs really bad for your cholesterol? We were told to ration them for years… but the advice has changed 🍳

Swipe to find out what the NHS and the British Heart Foundation say now 👉

How do YOU like your eggs? Tell us below 👇
Send this to the friend who still only allows themselves 3 a week 😂
Follow for a new Myth Buster every week.

More for the over-40s: over40wellness.com
General information, not medical advice.

#mythbuster #healthmyths #didyouknow #eggs #cholesterol #over40 #over50 #healthyageing`,
  },
};
if (require.main !== module) { module.exports = { MYTHS }; return; }   // used by make_puzzle_pack.js

// ---- look (copied from make_puzzle_tiktok.js so the series matches) ----
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:${H}px;overflow:hidden}
body{font-family:'Open Sans',Arial,sans-serif;color:#1A1A1A;background:linear-gradient(170deg,#EAF3DE 0%,#F7F5EE 55%,#FBF8F1 100%);display:flex;flex-direction:column;align-items:center;padding:${FEED ? "150px 110px 0" : "250px 120px 0"};text-align:center}
.top{display:flex;align-items:center;gap:14px}.top img{height:58px}
.brand{font-size:36px;font-weight:800;color:#3B6D11;letter-spacing:-0.5px}.brand span{color:#1A1A1A;font-weight:400}
.pill{margin-top:${FEED ? 30 : 44}px;background:#3B6D11;color:#fff;font-weight:800;font-size:28px;letter-spacing:3px;text-transform:uppercase;padding:12px 30px;border-radius:40px}
h1{margin-top:${FEED ? 20 : 34}px;font-size:${FEED ? 70 : 84}px;line-height:1.08;font-weight:800;letter-spacing:-2px}
h1 .g,h2 .g{color:#3B6D11}
h2{margin-top:${FEED ? 26 : 40}px;font-size:${FEED ? 62 : 70}px;line-height:1.1;font-weight:800;letter-spacing:-1.5px}
.mascot-wrap{position:relative;width:${FEED ? 380 : 500}px;margin:${FEED ? 10 : 20}px auto 0}
.mascot{position:relative;display:block;width:100%;height:auto}
.mascot-shadow{position:absolute;left:50%;bottom:-6px;width:74%;height:56px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(60,40,30,.42) 0%,rgba(60,40,30,.18) 45%,rgba(60,40,30,0) 72%);filter:blur(4px)}
.sub{margin-top:${FEED ? 24 : 36}px;font-size:${FEED ? 38 : 44}px;line-height:1.38;color:#3c4043}.sub b{color:#1A1A1A}
.stat{margin-top:${FEED ? 34 : 50}px;background:#fff;border-radius:34px;padding:50px 46px;box-shadow:0 18px 50px rgba(40,60,20,.14)}
.stat .n{font-size:${FEED ? 110 : 130}px;font-weight:800;color:#3B6D11;letter-spacing:-3px;line-height:1}
.stat .t{margin-top:18px;font-size:${FEED ? 40 : 44}px;line-height:1.35;color:#3c4043}
.small{margin-top:${FEED ? 24 : 36}px;font-size:${FEED ? 28 : 32}px;color:#5F6368;line-height:1.4}
.list{margin-top:${FEED ? 28 : 44}px;text-align:left;width:100%}
.list div{background:#fff;border-radius:24px;padding:${FEED ? "22px 30px" : "28px 34px"};margin-bottom:${FEED ? 16 : 22}px;font-size:${FEED ? 36 : 40}px;line-height:1.3;box-shadow:0 8px 24px rgba(40,60,20,.10);display:flex;gap:22px;align-items:flex-start;color:#1A1A1A}
.list i{font-style:normal;flex:0 0 auto}
.kicker{margin-top:${FEED ? 22 : 34}px;font-size:${FEED ? 56 : 66}px;font-weight:800;letter-spacing:8px;text-transform:uppercase;color:#B3261E}
.paper{position:relative;margin-top:${FEED ? 26 : 44}px;width:${FEED ? 760 : 840}px;background:#FBF5E6;border-radius:10px;padding:${FEED ? "34px 40px 190px" : "44px 50px 250px"};transform:rotate(-2deg);box-shadow:0 22px 50px rgba(0,0,0,.45);text-align:left}
.paper:before{content:"";position:absolute;inset:0;border-radius:10px;background:repeating-linear-gradient(0deg,transparent 0 58px,rgba(120,150,200,.18) 58px 60px);pointer-events:none}
.paper .emo{position:absolute;right:${FEED ? 26 : 34}px;top:${FEED ? -50 : -60}px;font-size:${FEED ? 120 : 150}px;transform:rotate(18deg)}
.paper .q{font-size:${FEED ? 54 : 64}px;line-height:1.15;font-weight:800;color:#2B2B2B;letter-spacing:-1px;padding-right:${FEED ? 90 : 110}px}
.paper .who{margin-top:16px;font-size:${FEED ? 30 : 34}px;color:#7A6F5C;font-style:italic}
.stamp{position:absolute;left:62%;top:auto;bottom:${FEED ? 18 : 26}px;transform:translateX(-50%) rotate(-10deg);border:${FEED ? 10 : 12}px solid #C8102E;outline:${FEED ? 4 : 5}px solid #C8102E;outline-offset:${FEED ? 7 : 9}px;color:#C8102E;background:transparent;font-size:${FEED ? 76 : 96}px;line-height:.98;font-weight:800;letter-spacing:6px;text-align:center;padding:${FEED ? "10px 26px" : "12px 32px"};border-radius:14px;filter:url(#ink);opacity:.95;white-space:nowrap}
.site{margin-top:${FEED ? 30 : 50}px;background:#3B6D11;color:#fff;font-size:42px;font-weight:800;padding:${FEED ? "24px 40px" : "30px 44px"};border-radius:26px}`;
const FESTIVE_CSS = `
body{background:radial-gradient(ellipse at 50% 30%,#A82A2E 0%,#7A171C 55%,#4E0D11 100%)}
h1,h2{color:#FFFFFF}h1 .g,h2 .g{color:#F4C95D!important}.kicker{color:#F4C95D}
.sub,.small{color:#F6E3DF}.sub b{color:#FFFFFF}
.top img{filter:brightness(0) invert(1)}.brand{color:#F4C95D}.brand span{color:#FFFFFF}
.pill{background:#1E5B2A}.stat .n{color:#A82A2E}
.cane{position:absolute;left:0;top:0;width:1080px;height:34px;background:repeating-linear-gradient(-45deg,#FFFFFF 0 28px,#D7262B 28px 56px);box-shadow:0 6px 18px rgba(0,0,0,.35)}
.cane.b{top:auto;bottom:0}
.snow{position:absolute;line-height:0;pointer-events:none;z-index:0}
.top,.pill,.kicker,.paper,h1,h2,.sub,.small,.stat,.list,.site,.mascot-wrap{position:relative;z-index:1}
.list div,.stat{border:3px solid #F4C95D;box-shadow:0 14px 40px rgba(0,0,0,.35)}.site{background:#1E5B2A}
`;
function lightsSVG() {
  const cols = ["#D93A2B", "#F2B632", "#2E8B3A", "#3A7BD5", "#F2B632"];
  let wire = "M0,40", bulbs = "";
  for (let i = 0; i <= 12; i++) {
    const x = i * 90, y = 40 + (i % 2 ? 60 : 0);
    wire += ` Q${x - 45},110 ${x},${y}`;
    if (i > 0 && i < 12) bulbs += `<g transform="translate(${x},${y + 4})"><rect x="-7" y="-4" width="14" height="12" rx="3" fill="#4A4A4A"/>` +
      `<ellipse cx="0" cy="26" rx="15" ry="22" fill="${cols[i % cols.length]}"/><ellipse cx="-5" cy="18" rx="4" ry="7" fill="#fff" opacity=".55"/>` +
      `<ellipse cx="0" cy="26" rx="30" ry="38" fill="${cols[i % cols.length]}" opacity=".12"/></g>`;
  }
  return `<svg class="lights" viewBox="0 0 1080 190"><path d="${wire}" fill="none" stroke="#C9B27A" stroke-width="4"/>${bulbs}</svg>`;
}
function flakeSVG(size, rot, op, kind) {
  const arm = kind === 0
    ? `<line x1="0" y1="0" x2="0" y2="-44"/><polyline points="-10,-24 0,-16 10,-24" fill="none"/><polyline points="-8,-38 0,-31 8,-38" fill="none"/>`
    : kind === 1
      ? `<line x1="0" y1="0" x2="0" y2="-44"/><line x1="0" y1="-20" x2="-11" y2="-30"/><line x1="0" y1="-20" x2="11" y2="-30"/><line x1="0" y1="-32" x2="-7" y2="-39"/><line x1="0" y1="-32" x2="7" y2="-39"/><circle cx="0" cy="-46" r="3" stroke="none"/>`
      : `<line x1="0" y1="0" x2="0" y2="-44"/><path d="M0,-14 l-9,-6 M0,-14 l9,-6 M0,-26 l-12,-9 M0,-26 l12,-9 M0,-37 l-6,-5 M0,-37 l6,-5" fill="none"/>`;
  let arms = ""; for (let i = 0; i < 6; i++) arms += `<g transform="rotate(${i * 60})">${arm}</g>`;
  return `<svg viewBox="-52 -52 104 104" width="${size}" height="${size}" style="transform:rotate(${rot}deg);opacity:${op}">` +
    `<g stroke="#9FBBD6" stroke-width="9" stroke-linecap="round" fill="#9FBBD6" opacity=".55">${arms}</g>` +
    `<g stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="#FFFFFF">${arms}<circle r="6"/></g></svg>`;
}
function snowHTML(seed) {   // flakes only down the two edges, so they never sit on the words
  let h = "", x = seed * 9301 + 49297; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 22; i++) {
    const left = rnd() < 0.5 ? rnd() * 90 : 970 + rnd() * 90, size = 26 + rnd() * 44;
    const top = (210 + rnd() * 1640) * (H - 60) / 1920 + (FEED ? 30 : 0);
    h += `<span class="snow" style="left:${(left - size / 2).toFixed(0)}px;top:${top.toFixed(0)}px">${flakeSVG(size.toFixed(0), (rnd() * 60).toFixed(0), (0.7 + rnd() * 0.3).toFixed(2), Math.floor(rnd() * 3))}</span>`;
  }
  return h;
}
function mascot(pose) {
  let f = path.join(__dirname, `brain-character${FESTIVE ? "-santa" : ""}${pose}.png`);
  if (!fs.existsSync(f)) f = path.join(__dirname, `brain-character${FESTIVE ? "-santa" : ""}.png`);
  if (!fs.existsSync(f)) return `<div style="font-size:200px;margin-top:30px">🧠</div>`;
  return `<div class="mascot-wrap"><div class="mascot-shadow"></div><img class="mascot" src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}"></div>`;
}
const HEAD = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=block" rel="stylesheet"><style>${CSS}</style><style>${FESTIVE_CSS}</style></head><body><svg width="0" height="0" style="position:absolute"><filter id="ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.4 0 0 0 2.9" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="t"/><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="9" result="w"/><feDisplacementMap in="t" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
const TOP = `<div class="top"><img src="${P.LOGO}"><div class="brand">Over40<span>Wellness</span></div></div>`;

function slideHTML(s, i, myth) {
  let b = s.pill ? `<div class="pill">${s.pill}</div>` : "";
  if (s.kicker) b += `<div class="kicker">${s.kicker}</div>`;
  if (s.paper) b += `<div class="paper"><div class="emo">${s.paper.emo}</div><div class="q">${s.paper.quote}</div><div class="who">– ${s.paper.who}</div>${s.stamp ? `<div class="stamp">${s.stamp}</div>` : ""}</div>`;
  if (s.mascot) b += mascot(myth.pose);
  if (s.h1) b += `<h1>${s.h1}</h1>`;
  if (s.h2) b += `<h2>${s.h2}</h2>`;
  if (s.stat) b += `<div class="stat"><div class="n">${s.stat[0]}</div><div class="t">${s.stat[1]}</div></div>`;
  if (s.sub) b += `<p class="sub">${s.sub}</p>`;
  if (s.list) b += `<div class="list">${s.list.map(([e, t]) => `<div><i>${e}</i><span>${t}</span></div>`).join("")}</div>`;
  if (s.site) b += `<div class="site">${s.site}</div>`;
  if (s.small) b += `<p class="small">${s.small}</p>`;
  return `${HEAD}${FESTIVE ? `<div class="cane"></div>` + snowHTML(i + 1) : ""}${TOP}${b}</body></html>`;
}

const key = process.argv.slice(2).find((a) => !a.startsWith("--") && !/^\d{4}-/.test(a)) || "carrots", myth = MYTHS[key];
if (!myth) { console.error("No myth called", key, "- choose from:", Object.keys(MYTHS).join(", ")); process.exit(1); }
const out = path.join(P.OUT_ROOT, "..", "myth-posts", key, FEED ? "feed" : "tiktok");
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^slide-\d+\.png$/.test(f)) fs.rmSync(path.join(out, f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "o40-myth-"));
myth.slides.forEach((s, i) => {
  const html = path.join(tmp, `s${i + 1}.html`), png = path.join(tmp, `s${i + 1}.png`);
  fs.writeFileSync(html, slideHTML(s, i, myth));
  execFileSync(P.CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--user-data-dir=" + path.join(tmp, "chrome"), "--window-size=1080," + H, "--virtual-time-budget=6000",
    "--screenshot=" + png, "file://" + html], { stdio: "ignore" });
  fs.copyFileSync(png, path.join(out, `slide-${i + 1}.png`));
});
fs.writeFileSync(path.join(out, "caption.txt"), myth.caption + "\n");
console.log("made", out, `(${myth.slides.length} slides)`);
