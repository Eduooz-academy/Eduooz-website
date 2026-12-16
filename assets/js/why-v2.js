/* Why Choose Eduooz v2: draws the 24-hour clock, rotates through the day's slots, reveals the road */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function pt(h, r) { var a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; }
  function arc(a, b, r) {
    if (b - a >= 24) return "M " + pt(0, r).join(" ") + " A " + r + " " + r + " 0 1 1 " + pt(11.999, r).join(" ") + " A " + r + " " + r + " 0 1 1 " + pt(23.999, r).join(" ");
    var p1 = pt(a, r), p2 = pt(b, r), large = b - a > 12 ? 1 : 0;
    return "M " + p1.join(" ") + " A " + r + " " + r + " 0 " + large + " 1 " + p2.join(" ");
  }
  function init() {
    var root = document.getElementById("why-clock");
    if (!root) return;
    var svg = root.querySelector(".wc-svg"), arcsG = svg.querySelector(".wc-arcs"), ticksG = svg.querySelector(".wc-ticks");
    var hand = svg.querySelector(".wc-hand");
    var slots = Array.prototype.slice.call(root.querySelectorAll(".wc-slot"));
    var face = root.querySelector(".wc-face");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    [0, 6, 12, 18].forEach(function (h) {
      var p = pt(h, 100); var t = el("text", { x: p[0], y: p[1] }); t.textContent = h === 0 ? "12 AM" : h === 12 ? "12 PM" : h < 12 ? h + " AM" : (h - 12) + " PM"; ticksG.appendChild(t);
    });
    for (var h = 0; h < 24; h++) { var a = pt(h, 112), b = pt(h, h % 6 ? 116 : 120); ticksG.appendChild(el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] })); }
    var arcs = slots.map(function (s) {
      var A = +s.dataset.a, B = +s.dataset.b, k = s.dataset.k;
      var p = el("path", { d: arc(A, B, k === "any" ? 142 : 128), class: "wc-arc wc-arc-" + k });
      arcsG.appendChild(p); return p;
    });
    var idx = -1, timer = null, turns = 0, lastDeg = 0;
    function show(k) {
      k = (k + slots.length) % slots.length;
      var s = slots[k];
      slots.forEach(function (x, j) { x.classList.toggle("on", j === k); });
      arcs.forEach(function (x, j) { x.classList.toggle("on", j === k); });
      var A = +s.dataset.a, B = +s.dataset.b;
      var target = s.dataset.k === "any" ? (new Date().getHours() + new Date().getMinutes() / 60) : A + Math.min(1, (B - A)) / 2;
      var deg = (target / 24) * 360;
      while (deg + turns * 360 < lastDeg) turns++;
      lastDeg = deg + turns * 360;
      hand.style.transform = "rotate(" + lastDeg + "deg)";
      face.querySelector("i").className = s.querySelector(".wc-slot-ic i").className;
      face.querySelector(".wc-face-t").textContent = s.querySelector(".wc-slot-time").textContent;
      face.querySelector(".wc-face-l").textContent = s.querySelector("h4").textContent;
      if (!reduce) { face.classList.remove("pop"); void face.offsetWidth; face.classList.add("pop"); }
      idx = k;
    }
    function play() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(idx + 1); }, 3600); }
    slots.forEach(function (s, j) {
      s.addEventListener("click", function () { show(j); play(); });
      s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(j); play(); } });
    });
    var vis = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) play(); else clearInterval(timer); }, { threshold: 0, rootMargin: "-20% 0px -20% 0px" }).observe(root);
    } else play();
    show(0);
    var road = document.getElementById("why-road");
    if (road) {
      if ("IntersectionObserver" in window) new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { road.classList.add("in"); io.disconnect(); } }, { threshold: 0, rootMargin: "0px 0px -15% 0px" }).observe(road);
      else road.classList.add("in");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  function initFaculty() {
    var fl = document.getElementById("faculty-lead");
    if (!fl) return;
    fl.querySelectorAll(".fl-ach").forEach(function (li, i) { li.style.transitionDelay = (i * 70) + "ms"; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { fl.classList.add("in"); io.disconnect(); } }, { threshold: 0, rootMargin: "0px 0px -15% 0px" }).observe(fl);
    else fl.classList.add("in");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initFaculty); else initFaculty();
})();
