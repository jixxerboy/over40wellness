/* "New on the site" for over40wellness.com
   ONE list to update: when something new goes on the site, add a line at the TOP of NEW_ITEMS.
     date  – the day it went live (YYYY-MM-DD)
     icon  – one emoji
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
    { date: "2026-12-02", icon: "🔢", title: "Daily Sudoku: a new puzzle every day", url: "/puzzles/sudoku.html", menu: "/puzzles/sudoku.html" },
    { date: "2026-12-02", icon: "🍽️", title: "4 easy recipes for the over-40s", url: "/recipes/", menu: "/recipes/" },
    { date: "2026-11-08", icon: "🦵", title: "Knee pain on the stairs after 40", url: "/blog/knee-pain-stairs-after-40.html" }
  ];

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
        '<span class="wn-icon" aria-hidden="true">' + it.icon + "</span>" +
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
