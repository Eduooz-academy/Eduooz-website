/* How To Prepare v2: draws the road as you scroll, lights milestones, read-more on cards */
(function () {
  function init() {
    var root = document.querySelector(".prep2");
    if (!root) return;
    var road = root.querySelector(".prep2-road"), fill = root.querySelector(".prep2-line-fill");
    var stops = Array.prototype.slice.call(root.querySelectorAll(".prep2-step, .prep2-finish"));
    root.querySelectorAll(".prep2-card").forEach(function (card) {
      var p = card.querySelector(".prep2-text p"), b = card.querySelector(".prep2-more");
      if (!p || !b) return;
      function check() { if (!card.classList.contains("open")) b.hidden = p.scrollHeight <= p.clientHeight + 2; }
      check(); window.addEventListener("resize", check);
      b.addEventListener("click", function () { var o = card.classList.toggle("open"); b.textContent = o ? "Show less" : "Read more"; });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { root.classList.add("in"); io.disconnect(); } }, { threshold: 0.2 }).observe(root.querySelector(".prep2-plan") || root);
    } else root.classList.add("in");
    var ticking = false;
    function update() {
      ticking = false;
      var r = road.getBoundingClientRect(), mark = window.innerHeight * 0.62;
      var p = Math.max(0, Math.min(1, (mark - r.top) / Math.max(1, r.height - 60)));
      if (fill) fill.parentNode.style.setProperty("--p", p.toFixed(3)), fill.style.setProperty("--p", p.toFixed(3));
      stops.forEach(function (s) {
        var n = s.querySelector(".prep2-node, .prep2-trophy") || s;
        var nr = n.getBoundingClientRect();
        s.classList.toggle("lit", nr.top + nr.height / 2 < mark);
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
