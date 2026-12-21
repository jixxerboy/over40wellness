// Puzzles home page: today's date in the hero, plus festive snow + Santa brain from 1 Dec to 6 Jan.
(function () {
  var d = new Date();
  var el = document.getElementById('todayDate');
  if (el) el.textContent = "Today's puzzles · " + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  var m = d.getMonth(), day = d.getDate();
  var festive = m === 11 || (m === 0 && day <= 6);
  var hero = document.getElementById('puzzlesHero');
  if (!festive) {
    if (hero) hero.classList.add('plain');
    var c = document.querySelector('.ph .char'); if (c) c.style.display = 'none';
    return;
  }
  var snow = document.getElementById('snow');
  if (!snow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (var i = 0; i < 28; i++) {
    var f = document.createElement('i');
    f.textContent = Math.random() < 0.5 ? '❄' : '•';
    f.style.left = (Math.random() * 100) + '%';
    f.style.fontSize = (8 + Math.random() * 12) + 'px';
    f.style.animationDuration = (7 + Math.random() * 9) + 's';
    f.style.animationDelay = (-Math.random() * 14) + 's';
    f.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
    snow.appendChild(f);
  }
})();
