/* Blog filters, table-of-contents highlight and scroll animations for the Blog, Privacy Policy and Terms pages */
(function () {
  var chips = [].slice.call(document.querySelectorAll(".bl-chips button")), cards = [].slice.call(document.querySelectorAll(".bl-card"));
  chips.forEach(function (b) {
    b.addEventListener("click", function () {
      chips.forEach(function (x) { x.classList.toggle("on", x === b); });
      var f = b.getAttribute("data-f");
      cards.forEach(function (c) { c.hidden = !(f === "all" || c.getAttribute("data-c") === f); });
    });
  });
  var links = [].slice.call(document.querySelectorAll(".lg-toc a"));
  if (links.length && "IntersectionObserver" in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("on"); });
        var a = map[e.target.id]; if (!a) return; a.classList.add("on");
        var nav = a.parentNode; if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    [].slice.call(document.querySelectorAll(".lg-sec")).forEach(function (s) { spy.observe(s); });
  }
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("pg-anim");
  var io = new IntersectionObserver(function (es) {
    es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
      e.target.style.setProperty("--d", Math.min(i, 6) * 80 + "ms"); e.target.classList.add("in"); io.unobserve(e.target);
    });
  }, { threshold: 0.1 });
  [].slice.call(document.querySelectorAll(".bl-card, .bl-list li, .lg-sec, .lg-end, .pg-intro")).forEach(function (el) { el.classList.add("rv"); io.observe(el); });
})();

/* Success stories: "show more" reviews */
(function () {
  [].slice.call(document.querySelectorAll("[data-more]")).forEach(function (b) {
    b.addEventListener("click", function () {
      var hidden = [].slice.call(document.querySelectorAll(b.getAttribute("data-more"))).filter(function (c) { return c.hidden; });
      hidden.slice(0, 12).forEach(function (c) { c.hidden = false; });
      if (hidden.length <= 12) b.hidden = true;
    });
  });
})();

/* Rank holders: filters, show more, full-size viewer */
(function () {
  var grid = document.getElementById("rk-grid"); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll(".rk-card")), more = document.getElementById("rk-more"), count = document.getElementById("rk-count");
  var chips = [].slice.call(document.querySelectorAll("[data-rk]")), f = "all", shown = 24;
  function match(c) { if (f === "all") return true; var p = f.split(":"); return c.getAttribute(p[0] === "b" ? "data-b" : "data-e") === p[1]; }
  function apply() {
    var list = cards.filter(match);
    cards.forEach(function (c) { c.hidden = true; });
    list.slice(0, shown).forEach(function (c) { c.hidden = false; });
    more.hidden = list.length <= shown;
    count.textContent = list.length + (list.length === 1 ? " rank holder" : " rank holders");
  }
  chips.forEach(function (b) { b.addEventListener("click", function () { chips.forEach(function (x) { x.classList.toggle("on", x === b); }); f = b.getAttribute("data-rk"); shown = 24; apply(); }); });
  more.addEventListener("click", function () { shown += 24; apply(); });
  var box = document.createElement("div"); box.className = "rk-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
  box.innerHTML = '<img alt=""><button type="button" aria-label="Close">&times;</button>'; document.body.appendChild(box);
  var big = box.querySelector("img");
  function close() { box.classList.remove("on"); big.removeAttribute("src"); }
  box.addEventListener("click", function (e) { if (e.target !== big) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  grid.addEventListener("click", function (e) {
    var a = e.target.closest(".rk-card"); if (!a) return; e.preventDefault();
    big.src = a.getAttribute("href"); big.alt = a.querySelector("img").alt; box.classList.add("on");
  });
  apply();
})();

/* All courses: department tabs, place chips, search */
(function () {
  var grid = document.getElementById("ac-grid"); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll(".hb-card")), q = document.getElementById("ac-q"), dept = "all", cat = "all";
  function apply() {
    var t = (q.value || "").trim().toLowerCase(), n = 0;
    cards.forEach(function (c) {
      var ok = (dept === "all" || c.getAttribute("data-dept") === dept) && (cat === "all" || c.getAttribute("data-cat") === cat) && (!t || c.getAttribute("data-name").indexOf(t) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    [].slice.call(grid.querySelectorAll(".ac-dept")).forEach(function (g) {
      var k = [].slice.call(g.querySelectorAll(".hb-card")).filter(function (c) { return !c.hidden; }).length;
      g.hidden = !k; g.querySelector(".hb-gn").textContent = k;
    });
    document.getElementById("ac-count").textContent = n + (n === 1 ? " course" : " courses");
    document.getElementById("ac-empty").hidden = n > 0;
  }
  function group(attr, set) {
    var bs = [].slice.call(document.querySelectorAll("[" + attr + "]"));
    bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { x.classList.toggle("on", x === b); }); set(b.getAttribute(attr)); apply(); }); });
  }
  group("data-ad", function (v) { dept = v; });
  group("data-ac", function (v) { cat = v; });
  q.addEventListener("input", apply);
  apply();
})();
