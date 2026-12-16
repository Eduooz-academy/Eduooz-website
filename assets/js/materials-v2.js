/* Free Study Materials: handbook preview reader + question bank reader (2 free sets per subject), app CTA, lead gate after 5 questions */
(function () {
  var PLAY = "https://play.google.com/store/apps/details?id=co.diy.yleuu", IOS = "https://apps.apple.com/us/app/eduooz/id6758535369";
  var GATE_AT = 5;
  function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : String(t); return d.innerHTML; }
  function lead() { try { return JSON.parse(localStorage.getItem("eduoozLead") || "null"); } catch (e) { return null; } }
  function appBox(msg) {
    return '<div class="fm-lock"><span class="fm-lock-ic"><i class="fa-solid fa-lock"></i></span><h4>' + msg + '</h4><p>Download the Eduooz app to unlock everything.</p>' +
      '<div class="fm-stores"><a href="' + PLAY + '" target="_blank" rel="noopener"><i class="fa-brands fa-google-play"></i> Google Play</a><a href="' + IOS + '" target="_blank" rel="noopener"><i class="fa-brands fa-apple"></i> App Store</a></div></div>';
  }
  function init() {
    var root = document.getElementById("fm"), modal = document.getElementById("fm-modal");
    if (!root || !modal) return;
    document.body.appendChild(modal);
    var body = modal.querySelector(".fm-body"), title = modal.querySelector(".fm-title"), back = modal.querySelector(".fm-back");
    var QB = root.getAttribute("data-qbank") || "/assets/data/qbank/", QB_TITLE = root.getAttribute("data-qb-title") || "2500+ Scenario-Based Questions", QB_NOTE = root.getAttribute("data-qb-note") || "2 sets free in every subject.";
    var stack = [], hbIndex = null, qbIndex = null, subjCache = {}, answered = Number(sessionStorage.getItem("fmAnswered") || 0);
    modal.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    modal.addEventListener("dragstart", function (e) { e.preventDefault(); });
    function open() { modal.hidden = false; document.documentElement.style.overflow = "hidden"; if (window.lenis && window.lenis.stop) window.lenis.stop(); }
    function close() { modal.hidden = true; document.documentElement.style.overflow = ""; stack = []; if (window.lenis && window.lenis.start) window.lenis.start(); }
    modal.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });
    function view(t, html, after) { title.textContent = t; body.innerHTML = html; body.scrollTop = 0; back.hidden = stack.length < 2; if (after) after(); }
    function push(fn) { stack.push(fn); fn(); }
    back.addEventListener("click", function () { stack.pop(); var f = stack[stack.length - 1]; if (f) f(); });
    function getJSON(u) { return fetch(u).then(function (r) { return r.json(); }); }

    /* ---------- handbook ---------- */
    function hbList() {
      view("Last-Week Revision Handbook", '<p class="fm-intro">Must-read core points, 1–2 weeks before the exam. Pick a subject.</p><div class="fm-list">' +
        hbIndex.map(function (c, i) { return '<button type="button" class="fm-row" data-i="' + i + '"><span class="fm-num">' + c.n + '</span><span class="fm-rt"><b>' + esc(c.title) + '</b><small>' + c.pages + ' pages · 2 pages free</small></span><i class="fa-solid fa-chevron-right"></i></button>'; }).join("") + "</div>",
        function () { body.querySelectorAll(".fm-row").forEach(function (b) { b.addEventListener("click", function () { var c = hbIndex[+b.dataset.i]; push(function () { hbRead(c); }); }); }); });
    }
    function hbRead(c) {
      view(c.title, '<div class="fm-pages">' + c.img.map(function (src, k) { return '<figure class="fm-page"><img src="' + src + '" alt="' + esc(c.title) + ' handbook page ' + (k + 1) + '" draggable="false" loading="lazy"/><span class="fm-wm">Eduooz · Free preview</span><figcaption>Page ' + (k + 1) + ' of ' + c.pages + '</figcaption></figure>'; }).join("") +
        '<div class="fm-page fm-page-blur"><img src="' + c.img[c.img.length - 1] + '" alt="" draggable="false"/>' + appBox("Read all " + c.pages + " pages of " + esc(c.title) + " in the app") + "</div></div>");
    }

    /* ---------- question bank ---------- */
    function qbList() {
      var tq = qbIndex.reduce(function (n, s) { return n + s.questions; }, 0);
      view(QB_TITLE, '<p class="fm-intro">' + tq.toLocaleString("en-IN") + ' questions across ' + qbIndex.length + ' subjects. ' + esc(QB_NOTE) + '</p><div class="fm-grid">' +
        qbIndex.map(function (s, i) { return '<button type="button" class="fm-subj" data-i="' + i + '"><span class="fm-subj-ic"><i class="fa-solid ' + s.icon + '"></i></span><b>' + esc(s.name) + '</b><small>' + s.questions + ' Qs · ' + s.sets + ' sets</small></button>'; }).join("") + "</div>",
        function () { body.querySelectorAll(".fm-subj").forEach(function (b) { b.addEventListener("click", function () { var s = qbIndex[+b.dataset.i]; push(function () { qbSubject(s); }); }); }); });
    }
    function qbSubject(s) {
      function render(d) {
        var html = '<div class="fm-list">';
        d.topics.forEach(function (t, ti) {
          html += '<div class="fm-topic"><h4>' + esc(t.name) + "</h4>";
          t.sets.forEach(function (st, si) {
            html += st.free
              ? '<button type="button" class="fm-row fm-set" data-t="' + ti + '" data-s="' + si + '"><span class="fm-num fm-free"><i class="fa-solid fa-play"></i></span><span class="fm-rt"><b>' + esc(st.name) + '</b><small>' + st.q.length + ' questions · Free</small></span><i class="fa-solid fa-chevron-right"></i></button>'
              : '<a class="fm-row fm-locked" href="' + PLAY + '" target="_blank" rel="noopener"><span class="fm-num"><i class="fa-solid fa-lock"></i></span><span class="fm-rt"><b>' + esc(st.name) + '</b><small>' + (st.count || 25) + ' questions · In the Eduooz app</small></span><span class="fm-app-pill">Get app</span></a>';
          });
          html += "</div>";
        });
        html += "</div>" + appBox("For the rest of the " + s.questions + " " + esc(s.name) + " questions, download our app");
        view(s.name, html, function () {
          body.querySelectorAll(".fm-set").forEach(function (b) { b.addEventListener("click", function () { var st = d.topics[+b.dataset.t].sets[+b.dataset.s]; push(function () { qbSet(s, d.topics[+b.dataset.t], st); }); }); });
        });
      }
      if (subjCache[s.slug]) return render(subjCache[s.slug]);
      view(s.name, '<p class="fm-intro">Loading…</p>');
      getJSON(QB + s.slug + ".json").then(function (d) { subjCache[s.slug] = d; if (title.textContent === s.name) render(d); });
    }
    function qbSet(s, t, st) {
      var i = 0, picks = new Array(st.q.length).fill(null);
      function gate(cb) {
        if (lead() || answered < GATE_AT) return cb();
        if (modal.querySelector(".fm-gate")) return;
        modal.querySelector(".fm-box").insertAdjacentHTML("beforeend", '<div class="fm-gate"><div class="fm-gate-box"><span class="fm-lock-ic"><i class="fa-solid fa-user-check"></i></span><h4>Continue the test for free</h4><p>Just your name and mobile number to continue.</p>' +
          '<form novalidate><input name="name" placeholder="Your full name" autocomplete="name"/><input name="mobile" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number" autocomplete="tel"/><span class="fm-err"></span><button type="submit">Continue test <i class="fa-solid fa-arrow-right"></i></button></form></div></div>');
        var g = modal.querySelector(".fm-gate"), f = g.querySelector("form");
        f.mobile.addEventListener("input", function () { f.mobile.value = f.mobile.value.replace(/\D/g, "").slice(0, 10); });
        f.addEventListener("submit", function (e) {
          e.preventDefault();
          var n = f.name.value.trim(), m = f.mobile.value.trim();
          if (n.length < 2 || !/^[6-9]\d{9}$/.test(m)) { f.querySelector(".fm-err").textContent = "Please enter your name and a valid 10-digit mobile number."; return; }
          try { localStorage.setItem("eduoozLead", JSON.stringify({ name: n, mobile: m })); } catch (x) {}
          if (window.EDUOOZ_LEADS_URL) fetch(window.EDUOOZ_LEADS_URL, { method: "POST", mode: "no-cors", body: new URLSearchParams({ name: n, mobile: m, result: "Question bank", reason: s.name + " / " + t.name + " / " + st.name, course: ((document.querySelector("h1") || {}).textContent || "").replace(/\s+/g, " ").trim(), page: location.href }) }).then(function () { if (window.eduoozConversion) window.eduoozConversion({ result: "question bank" }); }).catch(function () {});
          g.remove(); cb();
        });
      }
      function draw() {
        var q = st.q[i], p = picks[i], done = p !== null;
        var html = '<div class="fm-qhead"><span>' + esc(t.name) + " · " + esc(st.name) + '</span><b>' + (i + 1) + " / " + st.q.length + '</b></div><div class="fm-qbar"><span style="width:' + ((i + 1) / st.q.length * 100) + '%"></span></div>' +
          '<p class="fm-q">' + esc(q.q) + '</p><div class="fm-opts">' +
          q.o.map(function (o, k) {
            var cls = "fm-opt"; if (done) { if (k === q.a) cls += " ok"; else if (k === p) cls += " no"; }
            return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (done ? " disabled" : "") + '><span>' + "ABCDEF"[k] + "</span>" + esc(o) + "</button>";
          }).join("") + "</div>" +
          (!done && q.h ? '<button type="button" class="fm-hint-btn"><i class="fa-regular fa-lightbulb"></i> Show hint</button><p class="fm-hint" hidden>' + esc(q.h) + "</p>" : "") +
          (done ? '<div class="fm-exp ' + (p === q.a ? "ok" : "no") + '"><b>' + (p === q.a ? "✅ Correct!" : "❌ Not quite. Correct answer: " + "ABCDEF"[q.a]) + "</b><p>" + esc(q.e) + "</p></div>" : "") +
          '<div class="fm-qnav"><button type="button" class="fm-prev"' + (i ? "" : " disabled") + '><i class="fa-solid fa-chevron-left"></i> Previous</button>' +
          (i < st.q.length - 1 ? '<button type="button" class="fm-next">Next <i class="fa-solid fa-chevron-right"></i></button>' : '<button type="button" class="fm-finish">Finish set <i class="fa-solid fa-flag-checkered"></i></button>') + "</div>";
        view(st.name, html, function () {
          body.querySelectorAll(".fm-opt").forEach(function (b) {
            b.addEventListener("click", function () {
              gate(function () { picks[i] = +b.dataset.k; answered++; try { sessionStorage.setItem("fmAnswered", answered); } catch (e) {} draw(); });
            });
          });
          var hb = body.querySelector(".fm-hint-btn"); if (hb) hb.addEventListener("click", function () { hb.remove(); body.querySelector(".fm-hint").hidden = false; });
          var pv = body.querySelector(".fm-prev"); if (pv) pv.addEventListener("click", function () { i--; draw(); });
          var nx = body.querySelector(".fm-next"); if (nx) nx.addEventListener("click", function () { gate(function () { i++; draw(); }); });
          var fn = body.querySelector(".fm-finish"); if (fn) fn.addEventListener("click", result);
        });
      }
      function result() {
        var c = picks.filter(function (p, k) { return p === st.q[k].a; }).length, a = picks.filter(function (p) { return p !== null; }).length;
        view(st.name, '<div class="fm-result"><div class="fm-score"><b>' + c + '</b><span>/ ' + st.q.length + '</span></div><h4>' + (c >= st.q.length * 0.7 ? "Great job! 🎉" : "Good practice, keep going 💪") + '</h4><p>' + a + " answered · " + c + " correct · " + (a - c) + " wrong</p></div>" + appBox("Practise all " + s.questions + " " + esc(s.name) + " questions in the app"));
      }
      draw();
    }

    root.querySelectorAll("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        open(); stack = [];
        if (b.dataset.open === "hb") {
          if (hbIndex) return push(hbList);
          view("Handbook", '<p class="fm-intro">Loading…</p>');
          getJSON("/assets/handbook/index.json").then(function (d) { hbIndex = d; push(hbList); });
        } else {
          if (qbIndex) return push(qbList);
          view("Question Bank", '<p class="fm-intro">Loading…</p>');
          getJSON(QB + "index.json").then(function (d) { qbIndex = d; push(qbList); });
        }
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
