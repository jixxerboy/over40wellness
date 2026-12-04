/* Friday Puzzle Pack sign-up: sends name + email to /api/subscribe with source "puzzle-pack",
   then shows the download link for this week's pack. */
(function () {
  var f = document.getElementById("packForm");
  if (!f) return;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = f.querySelector("button"), email = f.querySelector("[name=email]").value.trim(), first = f.querySelector("[name=fname]").value.trim();
    btn.textContent = "Sending…"; btn.disabled = true;
    fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email, firstName: first, source: "puzzle-pack" }) })
      .then(function (r) {
        if (!r.ok) throw new Error("bad");
        f.style.display = "none";
        document.querySelector(".pack-intro").style.display = "none";
        document.getElementById("packDone").style.display = "block";
      })
      .catch(function () { btn.textContent = "Something went wrong, please try again"; btn.disabled = false; });
  });
})();
