/* Department landing page: course finder (category tabs, qualification chips, search) */
(function () {
  var grid = document.getElementById("hb-grid"); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll(".hb-card")), q = document.getElementById("hb-q"),
      count = document.getElementById("hb-count"), empty = document.getElementById("hb-empty"), cat = "all", qual = "all";
  function apply() {
    var term = (q.value || "").trim().toLowerCase(), n = 0;
    cards.forEach(function (c) {
      var ok = (cat === "all" || c.dataset.cat === cat) && (qual === "all" || (" " + c.dataset.tags + " ").indexOf(" " + qual + " ") > -1) && (!term || c.dataset.name.indexOf(term) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    [].slice.call(grid.querySelectorAll(".hb-group")).forEach(function (g) {
      var shown = [].slice.call(g.querySelectorAll(".hb-card")).filter(function (c) { return !c.hidden; });
      g.hidden = !shown.length; g.querySelector(".hb-gn").textContent = shown.length;
      if (apply.done) shown.forEach(function (c, i) { c.classList.remove("hb-pop-in"); void c.offsetWidth; c.style.setProperty("--d", Math.min(i, 8) * 60 + "ms"); c.classList.add("hb-pop-in"); });
    });
    count.textContent = n + (n === 1 ? " course" : " courses"); empty.hidden = n > 0;
  }
  function group(sel, attr, set) {
    var bs = [].slice.call(document.querySelectorAll(sel));
    bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { x.classList.toggle("on", x === b); }); set(b.getAttribute(attr)); apply(); }); });
    return bs;
  }
  var tabs = group(".hb-tabs button", "data-cat", function (v) { cat = v; });
  group(".hb-quals button", "data-q", function (v) { qual = v; });
  q.addEventListener("input", apply);
  [].slice.call(document.querySelectorAll("[data-jump]")).forEach(function (a) {
    a.addEventListener("click", function () { var t = tabs.filter(function (b) { return b.getAttribute("data-cat") === a.getAttribute("data-jump"); })[0]; if (t) t.click(); });
  });
  apply(); apply.done = true;
})();

/* Exam helper: three questions, then up to three suggested courses */
(function () {
  var quiz = document.getElementById("hb-quiz"), grid = document.getElementById("hb-grid"); if (!quiz || !grid) return;
  var ans = {}, out = document.getElementById("hb-result"), cards = [].slice.call(grid.querySelectorAll(".hb-card"));
  function qn() { var b = quiz.querySelector('.hb-q[data-k="qual"] button.on'); return b ? b.textContent.trim() : ""; }
  function show() {
    if (!(ans.qual && ans.where && ans.exp)) return;
    var fit = cards.filter(function (c) { return (" " + c.dataset.tags + " ").indexOf(" " + ans.qual + " ") > -1 && (ans.where === "all" || c.dataset.cat === ans.where); });
    var pick = [];
    if (ans.where === "all") ["kerala", "central", "gcc"].forEach(function (k) { var f = fit.filter(function (c) { return c.dataset.cat === k; })[0]; if (f) pick.push(f); });
    else pick = fit.slice(0, 3);
    var qb = quiz.querySelector('.hb-q[data-k="qual"] button.on'), notes = [];
    var hasG = pick.some(function (c) { return c.dataset.cat === "gcc"; }), hasC = pick.some(function (c) { return c.dataset.cat === "central"; });
    if (hasG && qb && qb.getAttribute("data-note-gcc")) notes.push(qb.getAttribute("data-note-gcc"));
    if (hasG && ans.exp !== "2") notes.push("Some Gulf authorities ask for work experience. Open the course page and use its eligibility checker before you pay any fee.");
    if (hasC && ans.exp !== "2" && qb && qb.getAttribute("data-note-central")) notes.push(qb.getAttribute("data-note-central"));
    var h = "<h3>" + (pick.length ? "With " + qn() + ", start with these" : "No direct match") + "</h3>";
    if (!pick.length) h += "<p>We do not have a course in that group for " + qn() + ". Try “Not sure yet”, or talk to us in the form below.</p>";
    h += '<div class="hb-picks">' + pick.map(function (c) { return '<a href="' + c.getAttribute("href") + '"><small>' + c.querySelector(".hb-badge").textContent.trim() + "</small><b>" + c.querySelector("h4").textContent + '</b><span>View course <i class="fa-solid fa-arrow-right"></i></span></a>'; }).join("") + "</div>";
    notes.forEach(function (t) { h += '<p class="hb-warn"><i class="fa-solid fa-circle-info"></i> ' + t + "</p>"; });
    if (fit.length > pick.length) h += '<button type="button" class="hb-btn hb-ghost" id="hb-seeall">See all ' + fit.length + " matching courses</button>";
    out.innerHTML = h; out.hidden = false;
    var b = document.getElementById("hb-seeall");
    if (b) b.addEventListener("click", function () {
      var q = document.querySelector('.hb-quals button[data-q="' + ans.qual + '"]'), t = document.querySelector('.hb-tabs button[data-cat="' + ans.where + '"]');
      if (q) q.click(); if (t) t.click(); document.getElementById("find").scrollIntoView({ behavior: "smooth" });
    });
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  [].slice.call(quiz.querySelectorAll(".hb-q")).forEach(function (q) {
    var bs = [].slice.call(q.querySelectorAll("button"));
    bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { x.classList.toggle("on", x === b); }); ans[q.dataset.k] = b.dataset.v; q.classList.add("done"); show(); }); });
  });
})();

/* Student videos: open in a pop-up player */
(function () {
  var vids = [].slice.call(document.querySelectorAll(".hb-vid")); if (!vids.length) return;
  var m = null;
  function close() { if (m) { m.classList.remove("on"); m.querySelector(".hb-frame").innerHTML = ""; } }
  vids.forEach(function (v) {
    v.addEventListener("click", function () {
      if (!m) {
        m = document.createElement("div"); m.className = "hb-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Video");
        m.innerHTML = '<div class="hb-mbox"><button type="button" class="hb-x" aria-label="Close video"><i class="fa-solid fa-xmark"></i></button><div class="hb-frame"></div></div>';
        document.body.appendChild(m);
        m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".hb-x")) close(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
      }
      m.querySelector(".hb-frame").innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.dataset.yt) + '?autoplay=1&rel=0&playsinline=1" title="Student video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      m.classList.add("on");
    });
  });
})();

/* Scroll animations: cards, headings and blocks rise into view as you scroll */
(function () {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("hb-anim");
  var sel = ".hb-find .hb-kicker, .hb-find h2, .hb-find .hb-sub, .hb-tools, .hb-gh, .hb-card, .hb-sec .hb-kicker, .hb-sec h2, .hb-sec .hb-sub, .hb-q, .hb-steps li, .hb-freegrid a, .hb-appbox > div, .hb-faqlist details";
  var els = [].slice.call(document.querySelectorAll(sel));
  var io = new IntersectionObserver(function (es) {
    var batch = es.filter(function (e) { return e.isIntersecting; });
    batch.forEach(function (e, i) {
      var el = e.target;
      el.style.setProperty("--d", Math.min(i, 6) * 90 + "ms");
      el.classList.add("in"); io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (el) { el.classList.add("rv"); io.observe(el); });
})();
