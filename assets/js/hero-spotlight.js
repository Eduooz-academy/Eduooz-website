/* Mobile / touch: plays the desktop hover effect of the hero "What's Included" card automatically,
   one tile at a time: 3 stat chips, then the 4 tiles of each slide, then loops. */
(function () {
  var STEP = 1200;
  function start() {
    var card = document.getElementById("vital-card");
    var api = window.__vfc;
    if (!card || !api) return;
    var mq = window.matchMedia("(hover: none), (max-width: 1024px)");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var chips = Array.prototype.slice.call(card.querySelectorAll(".vfc-stat-chip"));
    var slides = Array.prototype.slice.call(card.querySelectorAll(".vfc-slide"));
    var seq = [];
    chips.forEach(function (c) { seq.push({ el: c, slide: null }); });
    slides.forEach(function (s, si) {
      s.querySelectorAll(".vfc-card").forEach(function (c) { seq.push({ el: c, slide: si }); });
    });
    if (!seq.length) return;
    var i = -1, timer = null, visible = false, running = false;

    function clear() {
      card.querySelectorAll(".vfc-spot").forEach(function (e) { e.classList.remove("vfc-spot"); });
      card.querySelectorAll(".vfc-has-spot").forEach(function (e) { e.classList.remove("vfc-has-spot"); });
    }
    function step() {
      i = (i + 1) % seq.length;
      var it = seq[i];
      if (it.slide !== null && api.current() !== it.slide) api.goTo(it.slide);
      clear();
      it.el.classList.add("vfc-spot");
      if (it.el.parentElement) it.el.parentElement.classList.add("vfc-has-spot");
    }
    function run() {
      var should = mq.matches && visible && !document.hidden;
      if (should === running) return;
      running = should;
      clearInterval(timer);
      if (should) { api.hold(true); step(); timer = setInterval(step, STEP); }
      else { api.hold(false); clear(); }
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; run(); }, { threshold: 0.3 }).observe(card);
    } else { visible = true; }
    document.addEventListener("visibilitychange", run);
    if (mq.addEventListener) mq.addEventListener("change", run);
    // a tap pauses the show for a few seconds
    var pauseT = null;
    card.addEventListener("touchstart", function () {
      if (!running) return;
      clearInterval(timer); clearTimeout(pauseT);
      pauseT = setTimeout(function () { if (running) timer = setInterval(step, STEP); }, 4000);
    }, { passive: true });
    run();
  }
  if (window.__vfc) start(); else document.addEventListener("vfc:ready", start);
})();
