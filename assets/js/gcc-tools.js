/* Gulf exam page tools. Config comes from <script type="application/json" id="gcc-config">. */
(function () {
  var el = document.getElementById("gcc-config"); if (!el) return;
  var C; try { C = JSON.parse(el.textContent); } catch (e) { return; }
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }

  /* ---- 1. licence eligibility checker ---- */
  var cf = $("#gx-check");
  if (cf && C.checker) {
    var K = C.checker, q = cf.elements.qual, g = cf.elements.gap, out = $("#gx-check-out");
    K.quals.forEach(function (x, i) { q.add(new Option(x.label, i)); });
    K.gaps.forEach(function (x, i) { g.add(new Option(x.label, i)); });
    cf.addEventListener("submit", function (e) {
      e.preventDefault();
      if (q.value === "" || g.value === "" || cf.elements.reg.value === "") { out.className = "gx-out warn"; out.hidden = false; out.innerHTML = "Please answer all three questions."; return; }
      var Q = K.quals[+q.value], G = K.gaps[+g.value], reg = cf.elements.reg.value === "yes", cls = "ok", lines = [];
      if (!Q.title) { cls = Q.heading ? "warn" : "no"; lines.push("<b class='big'>" + esc(Q.heading || "Not eligible with this qualification alone") + "</b>" + esc(Q.note)); }
      else {
        lines.push("<b class='big'>" + esc(K.prefix || "You can apply as: ") + esc(Q.title) + "</b>" + esc(Q.note));
        if (!reg) { cls = "warn"; lines.push("<br><br><b>Registration:</b> " + esc(K.noReg)); }
        if (G.level === "warn") { cls = "warn"; lines.push("<br><br><b>Gap in practice:</b> " + esc(G.note)); }
        if (G.level === "no") { cls = "no"; lines.push("<br><br><b>Gap in practice:</b> " + esc(G.note)); }
        if (cls === "ok") lines.push("<br><br>" + esc(K.okNext));
      }
      lines.push('<br><br><a href="#enroll">Get a free demo class and licensing guidance →</a>');
      out.className = "gx-out " + cls; out.hidden = false; out.innerHTML = lines.join("");
    });
  }

  /* ---- 2. cost calculator ---- */
  var box = $("#gx-cost");
  if (box && C.cost) {
    var T = C.cost, rows = $("#gx-cost-rows"), tot = $("#gx-cost-total"), att = $("#gx-attempts"), inc = {}, amt = T.items.map(function (it) { return it.amount; }), rate = {};
    var rbox = $("#gx-rates"), fixed = { USD: $("#gx-usd"), AED: $("#gx-aed") };
    Object.keys(T.rates).forEach(function (cur) {
      var inp = fixed[cur];
      if (!inp && rbox) { var l = document.createElement("label"); l.className = "gx-f"; l.innerHTML = "<span>1 " + cur + " in \u20B9</span><input type='number' step='0.1' min='1'>"; rbox.appendChild(l); inp = l.querySelector("input"); }
      if (inp) { inp.value = T.rates[cur]; inp.addEventListener("input", draw); rate[cur] = inp; }
    });
    function draw() {
      var sum = 0, h = "";
      T.items.forEach(function (it, i) {
        if (inc[i] === undefined) inc[i] = !it.optional;
        var r = rate[it.cur] ? (+rate[it.cur].value || 0) : T.rates[it.cur], mult = it.perAttempt ? (+att.value || 1) : 1, v = amt[i] * mult * r;
        if (inc[i]) sum += v;
        var amount = it.edit ? it.cur + ' <input type="number" class="gx-amt" min="0" step="1" data-a="' + i + '" value="' + amt[i] + '">' + (mult > 1 ? " \u00D7 " + mult : "") : it.cur + " " + (amt[i] * mult).toLocaleString("en-IN");
        h += '<div class="gx-row"><span>' + (it.optional ? '<label><input type="checkbox" data-i="' + i + '"' + (inc[i] ? " checked" : "") + "> " + esc(it.label) + "</label>" : esc(it.label)) + (mult > 1 && !it.edit ? " \u00D7 " + mult : "") + "<small>" + esc(it.note) + "</small></span><b>" + amount + " \u2248 " + inr(v) + "</b></div>";
      });
      rows.innerHTML = h; tot.textContent = inr(sum);
    }
    rows.addEventListener("change", function (e) {
      var i = e.target.getAttribute("data-i"), k = e.target.getAttribute("data-a");
      if (i !== null) { inc[i] = e.target.checked; draw(); }
      if (k !== null) { amt[k] = Math.max(0, +e.target.value || 0); draw(); }
    });
    att.addEventListener("input", draw);
    draw();
  }

  /* ---- 3. pattern mock exam ---- */
  var M = C.mock, root = $("#gx-mock");
  if (M && root) {
    var base = M.base, cache = {}, S = null, tick = null;
    function load(f) { return cache[f] ? Promise.resolve(cache[f]) : fetch(base + f + ".json").then(function (r) { return r.json(); }).then(function (j) { var a = []; (j.topics || []).forEach(function (t) { (t.sets || []).forEach(function (s) { (s.q || []).forEach(function (x) { a.push(x); }); }); }); cache[f] = a; return a; }); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function start(mode) {
      var cfg = M.modes[mode]; root.classList.add("on"); root.innerHTML = '<div class="gx-card">Loading questions…</div>';
      Promise.all(M.domains.map(function (d) { return Promise.all(d.files.map(load)).then(function (parts) { return shuffle([].concat.apply([], parts)); }); })).then(function (pools) {
        var qs = [];
        M.domains.forEach(function (d, i) { var n = Math.round(cfg.n * d.share); pools[i].slice(0, n).forEach(function (x) { qs.push({ q: x, d: d.name }); }); });
        qs = qs.slice(0, cfg.n);
        S = { qs: qs, ans: new Array(qs.length).fill(null), i: 0, left: cfg.min * 60, cfg: cfg };
        clearInterval(tick); tick = setInterval(function () { S.left--; var t = $("#gx-time"); if (t) t.textContent = fmt(S.left); if (S.left <= 0) finish(); }, 1000);
        show(); root.scrollIntoView({ behavior: "smooth", block: "start" });
      }).catch(function () { root.innerHTML = '<div class="gx-card">Could not load the questions. Please check your connection and try again.</div>'; });
    }
    function fmt(s) { s = Math.max(0, s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" : "") + String(m).padStart(h ? 2 : 1, "0") + ":" + String(x).padStart(2, "0"); }
    function show() {
      var k = S.i, it = S.qs[k], done = S.ans.filter(function (a) { return a !== null; }).length;
      root.innerHTML = '<div class="gx-card"><div class="gx-bar"><span>Question ' + (k + 1) + " of " + S.qs.length + '</span><span class="gx-timer"><i class="fa-regular fa-clock"></i> <span id="gx-time">' + fmt(S.left) + '</span></span></div><div class="gx-prog"><span style="width:' + (done / S.qs.length * 100) + '%"></span></div><div class="gx-dom">' + esc(it.d) + '</div><p class="gx-q">' + esc(it.q.q) + '</p><div class="gx-opts">' +
        it.q.o.map(function (o, j) { return '<button type="button" class="gx-opt' + (S.ans[k] === j ? " sel" : "") + '" data-o="' + j + '">' + String.fromCharCode(65 + j) + ". " + esc(o) + "</button>"; }).join("") +
        '</div><div class="gx-nav"><button type="button" class="gx-btn ghost" data-go="-1"' + (k === 0 ? " disabled" : "") + '>Back</button><button type="button" class="gx-btn green" data-go="1">' + (k === S.qs.length - 1 ? "Finish exam" : "Next") + '</button></div><p class="gx-note">Answered ' + done + " of " + S.qs.length + '. <a href="#" data-end="1">Submit now</a></p></div>';
    }
    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-o],[data-go],[data-end],[data-mode]"); if (!t) return;
      if (t.hasAttribute("data-mode")) { start(t.getAttribute("data-mode")); return; }
      if (!S) return;
      if (t.hasAttribute("data-o")) { S.ans[S.i] = +t.getAttribute("data-o"); show(); }
      else if (t.hasAttribute("data-end")) { e.preventDefault(); if (confirmEnd()) finish(); }
      else { var d = +t.getAttribute("data-go"); if (d === 1 && S.i === S.qs.length - 1) { if (confirmEnd()) finish(); } else { S.i = Math.max(0, Math.min(S.qs.length - 1, S.i + d)); show(); } }
    });
    function confirmEnd() { var un = S.ans.filter(function (a) { return a === null; }).length; return !un || t2(un); }
    function t2(un) { var b = $("#gx-confirm"); if (b) return true; var n = document.createElement("p"); n.id = "gx-confirm"; n.className = "gx-note"; n.innerHTML = "<b>" + un + " question(s) are unanswered.</b> Tap again to submit anyway."; root.firstChild.appendChild(n); return false; }
    function finish() {
      clearInterval(tick); var ok = 0, dom = {};
      S.qs.forEach(function (it, i) { dom[it.d] = dom[it.d] || [0, 0]; dom[it.d][1]++; if (S.ans[i] === it.q.a) { ok++; dom[it.d][0]++; } });
      var pct = Math.round(ok / S.qs.length * 100), pass = pct >= M.pass;
      root.innerHTML = '<div class="gx-card gx-score' + (pass ? "" : " fail") + '"><div class="n">' + pct + '%</div><div class="gx-verdict">' + (pass ? (M.okLabel || "PASS") : "NOT YET") + "</div><p>You answered " + ok + " of " + S.qs.length + " correctly. " + esc(M.passText) + "</p>" +
        Object.keys(dom).map(function (k) { return '<div class="gx-dom-row"><span>' + esc(k) + "</span><b>" + dom[k][0] + " / " + dom[k][1] + "</b></div>"; }).join("") +
        '<div class="gx-nav"><button type="button" class="gx-btn ghost" data-mode="mini">Try again</button><a class="gx-btn green" style="text-align:center;text-decoration:none" href="#enroll">Get a free demo class</a></div></div>';
      S = null; root.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    document.addEventListener("click", function (e) { var b = e.target.closest(".gx-mode-btn"); if (b) start(b.getAttribute("data-mode")); });
  }
})();
