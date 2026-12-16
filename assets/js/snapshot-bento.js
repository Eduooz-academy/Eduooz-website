/* Exam Overview: bento pop-in, number count-up, and the demo class player (YouTube loads only on tap) */
(function () {
  function onView(el, fn) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) return fn();
    new IntersectionObserver(function (en, io) {
      if (en[0].isIntersecting) { fn(); io.disconnect(); }
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" }).observe(el);
  }
  function countUp(box) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.querySelectorAll("b[data-to]").forEach(function (b) {
      var to = +b.dataset.to, pre = b.dataset.pre || "", suf = b.dataset.suf || "";
      if (reduce) return;
      var t0 = null, dur = 1400;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        b.textContent = pre + v.toLocaleString("en-IN") + suf;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  function player() {
    var list = document.getElementById("snb-vlist"), facade = document.getElementById("snb-facade");
    if (!list || !facade) return;
    var items = [].slice.call(list.querySelectorAll(".snb-v"));
    if (!items.length) { document.getElementById("snb-demo").style.display = "none"; return; }
    if (items.length < 2) list.classList.add("single");
    var thumb = document.getElementById("snb-thumb"), title = document.getElementById("snb-vtitle"), box = facade.parentNode, cur = items[0];
    items.forEach(function (it) {
      var img = document.createElement("img");
      img.src = "https://i.ytimg.com/vi/" + it.dataset.yt + "/mqdefault.jpg"; img.alt = ""; img.loading = "lazy";
      it.insertBefore(img, it.firstChild);
      it.addEventListener("click", function () { select(it, true); });
    });
    function select(it, play) {
      cur = it;
      items.forEach(function (x) { x.classList.toggle("on", x === it); });
      var f = box.querySelector("iframe"); if (f) f.remove();
      facade.style.display = "";
      thumb.src = "https://i.ytimg.com/vi/" + it.dataset.yt + "/hqdefault.jpg";
      thumb.alt = it.dataset.title || "";
      title.textContent = it.dataset.title || "";
      facade.setAttribute("aria-label", "Play: " + (it.dataset.title || "video"));
      if (play) start();
    }
    function start() {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + cur.dataset.yt + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      f.title = cur.dataset.title || "Eduooz demo class";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      facade.style.display = "none";
      box.appendChild(f);
    }
    facade.addEventListener("click", start);
    select(items[0], false);
  }
  function init() {
    var g = document.getElementById("snapshot-bento");
    onView(g, function () { g.classList.add("in"); });
    var st = document.getElementById("snb-stats");
    onView(st, function () { countUp(st); });
    player();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
/* Eligibility v3: reveal requirement cards on scroll */
(function () {
  function init() {
    var s = document.querySelector(".elig3");
    if (!s) return;
    var grid = s.querySelector(".elig3-grid") || s;
    if (!("IntersectionObserver" in window)) { s.classList.add("in"); return; }
    new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { s.classList.add("in"); io.disconnect(); } }, { threshold: 0, rootMargin: "0px 0px -12% 0px" }).observe(grid);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
