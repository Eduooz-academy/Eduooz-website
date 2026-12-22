/* eduooz.com/qbank: sliding cards, reveal on scroll, gentle 3D lean on the hero picture */
(function () {
  var track = document.querySelector(".qb-track"), nav = document.querySelectorAll(".qb-nav button");
  var step = function () { return track.children[1].offsetLeft - track.children[0].offsetLeft; };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var go = function (n) { track.scrollBy({ left: n * step(), behavior: calm ? "auto" : "smooth" }); };
  var update = function () { nav[0].disabled = track.scrollLeft < 5; nav[1].disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 5; };
  nav[0].addEventListener("click", function () { go(-1); });
  nav[1].addEventListener("click", function () { go(1); });
  track.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(e.key === "ArrowLeft" ? -1 : 1); } });
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update); update();
  if (calm || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("qb-anim");
  var io = new IntersectionObserver(function (es) {
    es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) { e.target.style.setProperty("--d", i * 90 + "ms"); e.target.classList.add("in"); io.unobserve(e.target); });
  }, { threshold: 0.08 });
  document.querySelectorAll(".qb-q, .qb-faq > *, .qb-end .in").forEach(function (el) { el.classList.add("rv"); io.observe(el); });
  var stage = document.querySelector(".qb-stage"), hero = document.querySelector(".qb-hero");
  if (window.matchMedia("(hover: hover)").matches) hero.addEventListener("mousemove", function (e) {
    var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
    stage.style.transform = "perspective(900px) rotateX(" + (-y * 4).toFixed(1) + "deg) rotateY(" + (x * 5).toFixed(1) + "deg)";
  });
})();
