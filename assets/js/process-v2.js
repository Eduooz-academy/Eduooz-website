/* Exam Process v2: metro stations + story autoplay, tap/swipe/keys, pauses while reading or off-screen */
(function () {
  function init() {
    var root = document.getElementById("pm");
    if (!root) return;
    var stops = Array.prototype.slice.call(root.querySelectorAll(".pm-stop"));
    var cards = Array.prototype.slice.call(root.querySelectorAll(".pm-card"));
    var n = cards.length; if (!n) return;
    var bar = root.querySelector(".pm-bar"), fill = root.querySelector(".pm-track-fill");
    var now = root.querySelector(".pm-now"), cnt = root.querySelector(".pm-count b");
    var stage = root.querySelector(".pm-stage");
    var DUR = 3000, idx = 0, timer = null, visible = false, hold = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.style.setProperty("--dur", DUR / 1000 + "s");

    function show(k) {
      k = ((k % n) + n) % n;
      var fwd = k > idx || (idx === n - 1 && k === 0);
      cards.forEach(function (c, j) {
        c.classList.toggle("back", j !== k && fwd);
        c.classList.toggle("on", j === k);
        c.setAttribute("aria-hidden", j === k ? "false" : "true");
      });
      stops.forEach(function (s, j) { s.classList.toggle("on", j === k); s.classList.toggle("done", j < k); });
      if (fill) fill.style.setProperty("--p", n > 1 ? k / (n - 1) : 1);
      if (now) now.textContent = stops[k] ? stops[k].querySelector(".pm-lab").textContent : "";
      if (cnt) cnt.textContent = k + 1;
      idx = k;
      restart();
    }
    function restart() {
      clearTimeout(timer);
      bar.classList.remove("run"); void bar.offsetWidth;
      if (reduce || !visible) return;
      bar.classList.add("run");
      bar.classList.toggle("paused", hold);
      if (!hold) timer = setTimeout(function () { show(idx + 1); }, DUR);
    }
    function setHold(h) {
      hold = h;
      if (h) { clearTimeout(timer); bar.classList.add("paused"); }
      else restart();
    }

    stops.forEach(function (s, j) { s.querySelector(".pm-dot").addEventListener("click", function () { show(j); }); });
    stage.addEventListener("mouseenter", function () { setHold(true); });
    stage.addEventListener("mouseleave", function () { setHold(false); });
    var sx = 0, sy = 0, tracking = false;
    stage.addEventListener("touchstart", function (e) { tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; setHold(true); }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
      setTimeout(function () { setHold(false); }, 1500);
    }, { passive: true });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; restart(); }, { threshold: 0.35 }).observe(root);
    } else visible = true;
    document.addEventListener("visibilitychange", function () { if (document.hidden) setHold(true); else setHold(false); });
    show(0);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
