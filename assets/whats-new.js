/* "New on the site" for over40wellness.com
   ONE list to update: when something new goes on the site, add a line at the TOP of NEW_ITEMS.
     date  – the day it went live (YYYY-MM-DD)
     icon  – one of: sudoku, balance, garden, recipe, joints, article (simple drawn icons, see ICONS below)
     title – a few words
     url   – where it lives
     menu  – optional: the menu link that should show a small "New" label (e.g. "/recipes/")
   What it does:
     - the home page shows the 3 newest items in a strip under the top banner
     - menu links get a "New" label for 30 days after the item's date
     - a returning visitor sees "Since your last visit" on anything added after they last came
       (remembered only in their own browser, nothing is sent anywhere) */
(function () {
  "use strict";

  var NEW_ITEMS = [
    { date: "2026-12-02", icon: "garden", title: "New puzzles: Garden Plots and Balance", url: "/puzzles/", menu: "/puzzles/" },
    { date: "2026-12-02", icon: "sudoku", title: "Daily Sudoku: a new puzzle every day", url: "/puzzles/sudoku.html" },
    { date: "2026-12-02", icon: "recipe", title: "4 easy recipes for the over-40s", url: "/recipes/", menu: "/recipes/" },
    { date: "2026-11-08", icon: "joints", title: "Knee pain on the stairs after 40", url: "/blog/knee-pain-stairs-after-40.html" }
  ];

  // simple line icons in the site's green (no emoji)
  var SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
  var ICONS = {
    sudoku:  SVG + '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/></svg>',
    balance: SVG + '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="8.6" cy="8.6" r="2.4" fill="currentColor" stroke="none"/><rect x="13" y="13" width="4.6" height="4.6" rx="1" fill="#E8772E" stroke="none"/><circle cx="15.3" cy="8.6" r="2.2"/><rect x="6.4" y="13" width="4.6" height="4.6" rx="1"/></svg>',
    garden:  SVG + '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 3.5v8.5h8.5M3.5 12H8v8.5"/><circle cx="16.2" cy="16.2" r="1.3" fill="currentColor"/><path d="M16.2 13.3v.6M16.2 18.5v.6M13.3 16.2h.6M18.5 16.2h.6"/></svg>',
    recipe:  SVG + '<circle cx="15" cy="12" r="6.3"/><circle cx="15" cy="12" r="3.3"/><path d="M4 3.5v4.8a1.7 1.7 0 0 0 3.4 0V3.5M5.7 3.5v17"/></svg>',
    joints:  SVG + '<path d="M3 20.5h4.5V16H12v-4.5h4.5V7H21"/><circle cx="17.6" cy="3.6" r="1.3" fill="currentColor" stroke="none"/></svg>',
    article: SVG + '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/></svg>'
  };

  var SHOW_ON_HOME = 3;
  var MENU_LABEL_DAYS = 30;
  var DAY = 86400000;

  function toTime(d) { return new Date(d + "T00:00:00").getTime(); }
  function niceDate(d) {
    try { return new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
    catch (e) { return d; }
  }

  // When did this visitor last come? (a "visit" = a browser session)
  var prevVisit = null;
  try {
    var s = sessionStorage.getItem("o40-prev-visit");
    if (s === null) {
      s = localStorage.getItem("o40-last-seen") || "";
      sessionStorage.setItem("o40-prev-visit", s);
    }
    localStorage.setItem("o40-last-seen", String(Date.now()));
    prevVisit = s ? Number(s) : null;
  } catch (e) { /* private browsing: just skip the "since your last visit" part */ }

  var now = Date.now();
  function sinceLastVisit(item) { return prevVisit !== null && toTime(item.date) + DAY > prevVisit; }

  // 1) home page strip
  var box = document.getElementById("whats-new");
  if (box) {
    var items = NEW_ITEMS.slice(0, SHOW_ON_HOME);
    var html = '<div class="wn-inner"><span class="wn-label">New on the site</span><ul class="wn-list">';
    items.forEach(function (it) {
      var fresh = sinceLastVisit(it);
      html += '<li' + (fresh ? ' class="wn-fresh"' : "") + '><a href="' + it.url + '">' +
        '<span class="wn-icon" aria-hidden="true">' + (ICONS[it.icon] || ICONS.article) + "</span>" +
        '<span class="wn-text"><span class="wn-title">' + it.title + "</span>" +
        '<span class="wn-date">' + niceDate(it.date) + (fresh ? ' · <strong>Since your last visit</strong>' : "") + "</span></span></a></li>";
    });
    html += "</ul></div>";
    box.innerHTML = html;
    box.hidden = false;
  }

  // 2) "New" labels in the menus
  NEW_ITEMS.forEach(function (it) {
    if (!it.menu || now - toTime(it.date) > MENU_LABEL_DAYS * DAY) return;
    var links = document.querySelectorAll('.nav-links a[href="' + it.menu + '"], .mobile-menu a[href="' + it.menu + '"]');
    Array.prototype.forEach.call(links, function (a) {
      if (a.querySelector(".wn-badge")) return;
      var b = document.createElement("span");
      b.className = "wn-badge";
      b.textContent = "New";
      a.appendChild(b);
    });
  });
})();
