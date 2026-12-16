/* Exam Snapshot -> circular card carousel.
   Reads the existing .snapshot-card items (kept in the HTML for SEO / no-JS) and builds the stage.
   The page pins while you scroll; vertical scroll, sideways scroll/swipe, arrow keys, dots and clicks all move it. */
(function () {
  function init() {
    var sec = document.getElementById("exam-snapshot");
    if (!sec || sec.querySelector(".snc")) return;
    var cards = Array.prototype.slice.call(sec.querySelectorAll(".snapshot-card"));
    if (cards.length < 2) return;
    var items = cards.map(function (c) {
      var i = c.querySelector(".snap-icon i");
      return {
        icon: i ? i.className : "fa-solid fa-circle-info",
        label: (c.querySelector(".snap-label") || {}).textContent || "",
        html: (c.querySelector(".snap-value") || {}).innerHTML || "",
      };
    });
    var n = items.length, idx = -1;
    var root = document.createElement("div");
    root.className = "snc";
    root.style.setProperty("--n", n);
    root.innerHTML =
      '<div class="snc-pin"><div class="snc-wrap"><div class="snc-stage" tabindex="0" aria-label="Exam snapshot. Use the arrows, swipe or the left and right arrow keys."></div>' +
      '<button class="snc-arrow snc-arrow-l" type="button" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button>' +
      '<button class="snc-arrow snc-arrow-r" type="button" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button></div>' +
      '<div class="snc-dots"></div><div class="snc-hint"><i class="fa-solid fa-hand-pointer"></i> Swipe or use the arrows</div></div>';
    var grid = sec.querySelector(".snapshot-grid");
    grid.parentNode.insertBefore(root, grid.nextSibling);
    sec.classList.add("snap-enhanced");

    var stage = root.querySelector(".snc-stage"), dotsBox = root.querySelector(".snc-dots");
    var discs = items.map(function (it, k) {
      var d = document.createElement("div");
      d.className = "snc-disc";
      d.innerHTML =
        '<div class="snc-body"><span class="snc-label"></span><div class="snc-ic"><i class="' + it.icon + '"></i></div><p class="snc-val">' + it.html + "</p>" +
        "</div>";
      d.querySelector(".snc-label").textContent = it.label;
      d.addEventListener("click", function (e) { if (k !== idx && !moved) { e.preventDefault(); go(k); } });
      stage.appendChild(d);
      return d;
    });
    var dots = items.map(function (_, k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "snc-dot"; b.setAttribute("aria-label", "Go to item " + (k + 1));
      b.addEventListener("click", function () { go(k); });
      dotsBox.appendChild(b);
      return b;
    });

    function dx() { return parseFloat(getComputedStyle(root).getPropertyValue("--dx")) || 300; }
    function layout() {
      var step = dx();
      discs.forEach(function (d, k) {
        var o = ((k - idx + n + Math.floor(n / 2)) % n) - Math.floor(n / 2), a = Math.abs(o);
        var hidden = a > 2;
        var scale = a === 0 ? 1 : a === 1 ? 0.74 : 0.56;
        var x = o * step * (a === 2 ? 0.82 : 1);
        d.style.transform = "translateX(" + x + "px) scale(" + scale + ")";
        d.style.opacity = hidden ? 0 : a === 0 ? 1 : a === 1 ? 0.8 : 0.45;
        d.style.filter = a === 0 ? "none" : "blur(" + (a === 1 ? 3 : 5) + "px)";
        d.style.zIndex = String(10 - a);
        d.classList.toggle("is-side", a === 1);
        d.classList.toggle("is-hidden", hidden);
        d.setAttribute("aria-hidden", a === 0 ? "false" : "true");
      });
    }
    function set(k) {
      if (k === idx) return;
      idx = k;
      dots.forEach(function (d, j) { d.classList.toggle("on", j === k); });
      layout();
    }

    function go(k) { set(((k % n) + n) % n); restart(); }
    var aL = root.querySelector(".snc-arrow-l"), aR = root.querySelector(".snc-arrow-r");
    aL.addEventListener("click", function () { go(idx - 1); });
    aR.addEventListener("click", function () { go(idx + 1); });

    // sideways: drag / swipe
    var sx = 0, sy = 0, down = false, moved = false;
    stage.addEventListener("pointerdown", function (e) { down = true; moved = false; sx = e.clientX; sy = e.clientY; });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - sx) > 8 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) { moved = true; stage.classList.add("snc-drag"); }
    });
    function endDrag(e) {
      if (!down) return;
      down = false; stage.classList.remove("snc-drag");
      var dX = e.clientX - sx;
      if (moved && Math.abs(dX) > 40) go(idx + (dX < 0 ? 1 : -1));
      setTimeout(function () { moved = false; }, 0);
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", function () { down = false; stage.classList.remove("snc-drag"); });
    // sideways: trackpad / horizontal wheel
    var wheelLock = 0;
    stage.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 14) {
        e.preventDefault();
        var now = Date.now();
        if (now - wheelLock > 450) { wheelLock = now; go(idx + (e.deltaX > 0 ? 1 : -1)); }
      }
    }, { passive: false });
    // keyboard
    document.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var r = root.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) return;
      go(idx + (e.key === "ArrowRight" ? 1 : -1));
    });

    // continuous auto-rotation (wraps 11 -> 1); pauses while the visitor is interacting or the section is off-screen
    var timer = null, hold = false, visible = true, resumeT = null, INTERVAL = 3200;
    function tick() { if (!hold && visible && !document.hidden) set((idx + 1) % n); }
    function restart() { clearInterval(timer); timer = setInterval(tick, INTERVAL); }
    function pauseFor(ms) { hold = true; clearTimeout(resumeT); resumeT = setTimeout(function () { hold = false; }, ms); }
    stage.addEventListener("mouseenter", function () { hold = true; clearTimeout(resumeT); });
    stage.addEventListener("mouseleave", function () { pauseFor(1200); });
    stage.addEventListener("touchstart", function () { pauseFor(4500); }, { passive: true });
    stage.addEventListener("pointerdown", function () { pauseFor(4500); });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.35 }).observe(root);
    window.addEventListener("resize", layout);
    set(0); restart();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
