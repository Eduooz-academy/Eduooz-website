/* Free Practice Tests – "Start a Test" wizard (all screen sizes) (subject -> topic -> test -> focus mode).
   Drives the existing practice-test.js controls, so scoring, lead gate and results stay the same. */
(function () {
  var MQ = window.matchMedia("all");
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }

  function start() {
    var wrap = document.getElementById("mts-wrapper");
    if (!wrap || wrap.dataset.wiz) return;
    wrap.dataset.wiz = "1";
    var exam = document.getElementById("mts-exam");
    var wiz = document.createElement("div");
    wiz.className = "pw";
    wiz.innerHTML =
      '<div class="pw-steps"><span data-s="1">1 · Subject</span><span data-s="2">2 · Topic</span><span data-s="3">3 · Test</span></div>' +
      '<div class="pw-pane" data-p="1"><p class="pw-lead">Pick a subject, then a topic, and start a free 25-question test.</p><div class="pw-subjects"></div></div>' +
      '<div class="pw-pane" data-p="2" hidden><button type="button" class="pw-back" data-to="1"><i class="fa-solid fa-arrow-left"></i> Change subject</button><h3 class="pw-h"></h3><div class="pw-topics"></div></div>' +
      '<div class="pw-pane" data-p="3" hidden><button type="button" class="pw-back" data-to="2"><i class="fa-solid fa-arrow-left"></i> Change topic</button><h3 class="pw-h"></h3><div class="pw-tests"></div><button type="button" class="pw-start"><i class="fa-solid fa-play"></i> Start Test</button></div>';
    wrap.insertBefore(wiz, wrap.firstChild);
    var bar = document.createElement("div");
    bar.className = "pw-bar";
    bar.innerHTML = '<button type="button" class="pw-exit" aria-label="Go back to test selection"><i class="fa-solid fa-arrow-left"></i> Back</button><span class="pw-crumb"></span>';
    exam.insertBefore(bar, exam.firstChild);

    var sub = -1, topic = -1, test = 0, cur = 1;
    // Each forward step adds a browser-history entry, so the phone's Back button
    // goes one step back inside the test instead of leaving the page.
    function push(n) { try { history.pushState({ pw: n }, ""); } catch (e) {} }
    function toTop() {
      var y = wrap.getBoundingClientRect().top + window.scrollY - 90;
      if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
    }
    function goBack() {
      if (history.state && history.state.pw === cur) history.back();
      else { step(Math.max(1, cur - 1)); toTop(); }
    }
    function step(n) {
      cur = n;
      wrap.classList.add("pw-on"); wrap.classList.remove("pw-quiz");
      $$(".pw-pane", wiz).forEach(function (p) { p.hidden = p.dataset.p !== String(n); });
      $$(".pw-steps span", wiz).forEach(function (s) { var k = +s.dataset.s; s.className = k < n ? "done" : k === n ? "on" : ""; });
      if (n === 1) buildSubjects();
      if (n === 2) buildTopics();
      if (n === 3) buildTests();
    }
    function subjectBtns() { return $$("#mts-cat-nav .mts-left-cat"); }
    function buildSubjects() {
      var box = $(".pw-subjects", wiz);
      box.innerHTML = subjectBtns().map(function (b) {
        var i = b.dataset.subIdx, ic = (b.querySelector("i") || {}).className || "fa-solid fa-book";
        var n = $$('#mts-cat-nav .mts-topic-item[data-sub-idx="' + i + '"]').length;
        var name = (b.querySelector("span") || b).textContent.trim();
        return '<button type="button" class="pw-sub" data-i="' + i + '"' + (b.disabled ? " disabled" : "") + ' style="--c:' + (b.style.getPropertyValue("--cat-col") || "#10ad93") + '">' +
          '<span class="pw-sub-ic"><i class="' + ic + '"></i></span><b>' + esc(name) + "</b><small>" + (b.disabled ? "Coming soon" : n + " topics") + "</small></button>";
      }).join("");
      $$(".pw-sub", box).forEach(function (b) { b.addEventListener("click", function () { sub = +b.dataset.i; step(2); push(2); }); });
    }
    function buildTopics() {
      var sb = subjectBtns().filter(function (b) { return +b.dataset.subIdx === sub; })[0];
      $('[data-p="2"] .pw-h', wiz).textContent = sb ? (sb.querySelector("span") || sb).textContent.trim() : "Topics";
      var items = $$('#mts-cat-nav .mts-topic-item[data-sub-idx="' + sub + '"]');
      $(".pw-topics", wiz).innerHTML = items.map(function (it, k) {
        var name = (it.querySelector(".mts-topic-item-name") || it).textContent.trim();
        var sc = it.querySelector(".mts-topic-item-score");
        return '<button type="button" class="pw-topic" data-t="' + it.dataset.topicIdx + '"><span class="pw-num">' + (k + 1) + '</span><span class="pw-tn"><b>' + esc(name) + '</b><small>5 tests · 25 questions each</small></span>' +
          (sc ? '<span class="pw-sc">' + esc(sc.textContent) + "</span>" : '<i class="fa-solid fa-chevron-right"></i>') + "</button>";
      }).join("");
      $$(".pw-topic", wiz).forEach(function (b) {
        b.addEventListener("click", function () {
          topic = +b.dataset.t;
          var it = $('#mts-cat-nav .mts-topic-item[data-sub-idx="' + sub + '"][data-topic-idx="' + topic + '"]');
          if (it) it.click();
          setTimeout(function () { step(3); push(3); }, 30);
        });
      });
    }
    function buildTests() {
      var it = $('#mts-cat-nav .mts-topic-item[data-sub-idx="' + sub + '"][data-topic-idx="' + topic + '"]');
      $('[data-p="3"] .pw-h', wiz).textContent = it ? (it.querySelector(".mts-topic-item-name") || it).textContent.trim() : "Choose a test";
      var tabs = $$("#mts-tabs-scroll .mts-tab");
      test = Math.max(0, tabs.findIndex(function (t) { return t.classList.contains("mts-tab-active"); }));
      $(".pw-tests", wiz).innerHTML = tabs.map(function (t, i) {
        var lock = t.classList.contains("mts-tab-locked"), done = t.classList.contains("mts-tab-done");
        var sc = t.querySelector(".mts-tab-score");
        return '<button type="button" class="pw-test' + (i === test ? " sel" : "") + (done ? " done" : "") + '" data-i="' + i + '"' + (lock ? " disabled" : "") + "><b>Test " + (i + 1) + "</b><small>" +
          (lock ? "Coming soon" : sc ? esc(sc.textContent) + " answered" : "25 questions") + "</small></button>";
      }).join("");
      $$(".pw-test", wiz).forEach(function (b) {
        b.addEventListener("click", function () { test = +b.dataset.i; $$(".pw-test", wiz).forEach(function (x) { x.classList.toggle("sel", x === b); }); });
      });
    }
    function quiz() {
      cur = 4;
      var tabs = $$("#mts-tabs-scroll .mts-tab");
      if (tabs[test]) tabs[test].click();
      var sb = subjectBtns().filter(function (b) { return +b.dataset.subIdx === sub; })[0];
      var it = $('#mts-cat-nav .mts-topic-item[data-sub-idx="' + sub + '"][data-topic-idx="' + topic + '"]');
      $(".pw-crumb", bar).innerHTML = "<b>" + esc(sb ? (sb.querySelector("span") || sb).textContent.trim() : "") + "</b> › " +
        esc(it ? (it.querySelector(".mts-topic-item-name") || it).textContent.trim() : "") + " › Test " + (test + 1);
      wrap.classList.add("pw-quiz");
      var y = wrap.getBoundingClientRect().top + window.scrollY - 80;
      if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
    }
    $(".pw-start", wiz).addEventListener("click", function () { quiz(); push(4); });
    $$(".pw-back", wiz).forEach(function (b) { b.addEventListener("click", goBack); });
    $(".pw-exit", bar).addEventListener("click", goBack);
    window.addEventListener("popstate", function (e) {
      if (!wrap.classList.contains("pw-on")) return;
      var to = (e.state && e.state.pw) || 1;
      if (to === cur) return;
      if (to === 4 && sub >= 0 && topic >= 0) quiz();
      else if (to === 3 && topic < 0) step(sub >= 0 ? 2 : 1);
      else if (to >= 2 && sub < 0) step(1);
      else step(Math.min(to, 3));
      setTimeout(toTop, 60);
    });
    // swipe left on the question card = Next (when Next is available)
    var qc = document.getElementById("mts-question-card"), sx = 0, sy = 0;
    if (qc) {
      exam.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      exam.addEventListener("touchend", function (e) {
        if (!wrap.classList.contains("pw-quiz")) return;
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        var nav = document.getElementById("mts-nav-bar");
        if (!nav || nav.classList.contains("mts-hidden")) return;
        var btn = document.getElementById(dx < 0 ? "mts-next-btn" : "mts-prev-btn");
        if (btn && !btn.disabled) btn.click();
      }, { passive: true });
    }
    function apply() { if (MQ.matches) { if (!wrap.classList.contains("pw-on")) step(1); } else wrap.classList.remove("pw-on", "pw-quiz"); }
    if (MQ.addEventListener) MQ.addEventListener("change", apply);
    apply();
  }
  function wait() {
    if (document.querySelector("#mts-cat-nav .mts-left-cat")) return start();
    var n = 0, t = setInterval(function () { if (document.querySelector("#mts-cat-nav .mts-left-cat") || ++n > 120) { clearInterval(t); if (n <= 120) start(); } }, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wait); else wait();
})();
