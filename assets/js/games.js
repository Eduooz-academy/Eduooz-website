/* Play & Learn – three 60-second games (Rapid Fire 60, True or False, Match the Pair).
   Markup: <div class="gm" id="gm" data-src="…/games/nursing.json" data-exam="AIIMS NORCET">
   Questions load on the first Play tap. Best scores stay on the student's own phone. */
(function () {
  var root = document.getElementById("gm");
  if (!root) return;
  var lobby = root.querySelector(".gm-lobby"), stage = root.querySelector(".gm-stage");
  if (!lobby || !stage) return;
  var EXAM = root.dataset.exam || "Nursing", KEY = "edz-gm-" + (root.dataset.bank || "nursing") + "-";
  var DATA = null, active = null, timers = [];

  var GAMES = {
    rapid: { name: "Rapid Fire 60", icon: "fa-bolt", how: ["60 seconds on the clock.", "Tap the right answer as fast as you can.", "3 right in a row = double points. 6 in a row = triple."] },
    tf: { name: "True or False", icon: "fa-right-left", how: ["10 quick statements.", "Swipe right for True, left for False.", "Or just tap the buttons."] },
    match: { name: "Match the Pair", icon: "fa-puzzle-piece", how: ["3 rounds, 4 pairs in each.", "Tap one on the left, then its match on the right.", "Fastest time wins. Each wrong match adds 3 seconds."] }
  };

  function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function every(fn, ms) { var id = setInterval(fn, ms); timers.push(id); return id; }
  function stopAll() { timers.forEach(function (id) { clearTimeout(id); clearInterval(id); }); timers = []; }
  function best(g) { try { var v = localStorage.getItem(KEY + g); return v == null ? null : +v; } catch (e) { return null; } }
  function saveBest(g, v) { try { localStorage.setItem(KEY + g, String(v)); } catch (e) {} }
  function bestText(g) { var b = best(g); if (b == null) return ""; return g === "match" ? "Best: " + b + "s" : g === "tf" ? "Best: " + b + "/10" : "Best: " + b; }
  function toTop() {
    var y = root.getBoundingClientRect().top + window.scrollY - 90;
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
  }
  function paintBest() {
    Array.prototype.forEach.call(lobby.querySelectorAll("[data-best]"), function (el) {
      var t = bestText(el.getAttribute("data-best")); el.textContent = t; el.hidden = !t;
    });
  }

  /* ---------- shell ---------- */
  function shell(g, hud) {
    stage.innerHTML =
      '<div class="gm-bar"><button type="button" class="gm-exit" aria-label="Back to all games"><i class="fa-solid fa-arrow-left"></i> Back</button>' +
      '<span class="gm-name"><i class="fa-solid ' + GAMES[g].icon + '"></i> ' + GAMES[g].name + "</span></div>" +
      (hud || "") + '<div class="gm-body"></div>';
    stage.className = "gm-stage gm-" + g;
    return stage.querySelector(".gm-body");
  }
  function showLobby() {
    stopAll(); active = null;
    stage.hidden = true; stage.innerHTML = ""; lobby.hidden = false; root.classList.remove("gm-playing");
    paintBest();
  }
  function goBack() {
    if (history.state && history.state.gm) history.back();
    else { showLobby(); toTop(); }
  }
  function open(g) {
    lobby.hidden = true; stage.hidden = false; root.classList.add("gm-playing");
    active = g;
    try { history.pushState({ gm: g }, ""); } catch (e) {}
    intro(g); toTop();
  }
  function intro(g) {
    stopAll();
    var body = shell(g), b = bestText(g);
    body.innerHTML =
      '<div class="gm-intro"><span class="gm-big-ic"><i class="fa-solid ' + GAMES[g].icon + '"></i></span><h3>' + GAMES[g].name + "</h3><ul>" +
      GAMES[g].how.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>" +
      (b ? '<p class="gm-best-line"><i class="fa-solid fa-trophy"></i> ' + b + "</p>" : "") +
      '<button type="button" class="gm-go"><i class="fa-solid fa-play"></i> Start</button></div>';
    body.querySelector(".gm-go").addEventListener("click", function () { load(function () { ({ rapid: rapid, tf: trueFalse, match: match })[g](); }); });
  }
  function load(cb) {
    if (DATA) return cb();
    var go = stage.querySelector(".gm-go");
    if (go) { go.disabled = true; go.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading'; }
    fetch(root.dataset.src).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { DATA = d; cb(); })
      .catch(function () { if (go) { go.disabled = false; go.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Try again'; } });
  }

  /* ---------- result ---------- */
  function result(g, o) {
    stopAll();
    var prev = best(g), isBest = prev == null || (g === "match" ? o.value < prev : o.value > prev);
    if (isBest) saveBest(g, o.value);
    var body = shell(g);
    var share = "https://wa.me/?text=" + encodeURIComponent(o.share + " " + location.origin + location.pathname + "#games");
    body.innerHTML =
      '<div class="gm-result"><span class="gm-medal"><i class="fa-solid ' + (isBest ? "fa-trophy" : "fa-star") + '"></i></span>' +
      '<p class="gm-res-tag">' + esc(o.tag) + '</p><div class="gm-res-score">' + o.big + "</div>" +
      '<p class="gm-res-sub">' + esc(o.sub) + "</p>" +
      '<p class="gm-best-line">' + (isBest ? '<i class="fa-solid fa-trophy"></i> New best score!' : '<i class="fa-solid fa-trophy"></i> ' + bestText(g)) + "</p>" +
      '<div class="gm-res-btns"><button type="button" class="gm-go gm-again"><i class="fa-solid fa-rotate-right"></i> Play again</button>' +
      '<a class="gm-wa" href="' + share + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Challenge a friend</a>' +
      '<button type="button" class="gm-other"><i class="fa-solid fa-gamepad"></i> Other games</button></div>' +
      (o.review && o.review.length
        ? '<div class="gm-review"><h4>Quick revision: what you missed</h4>' + o.review.slice(0, 8).map(function (r) {
            return "<p><span>" + esc(r[0]) + "</span><b><i class=\"fa-solid fa-check\"></i> " + esc(r[1]) + "</b></p>";
          }).join("") + "</div>"
        : "") +
      '<a class="gm-cta" href="#practice"><span>Ready for the real thing?</span><b>Take a free 25-question practice test <i class="fa-solid fa-arrow-right"></i></b></a></div>';
    body.querySelector(".gm-again").addEventListener("click", function () { ({ rapid: rapid, tf: trueFalse, match: match })[g](); toTop(); });
    body.querySelector(".gm-other").addEventListener("click", goBack);
    body.querySelector(".gm-cta").addEventListener("click", function () { showLobby(); });
    toTop();
  }

  /* ---------- 1. Rapid Fire 60 ---------- */
  function rapid() {
    stopAll();
    var SECS = 60, pool = shuffle(DATA.rapid), i = 0, score = 0, right = 0, total = 0, streak = 0, top = 0, missed = [], locked = false;
    var body = shell("rapid",
      '<div class="gm-hud"><span class="gm-time"><i class="fa-regular fa-clock"></i> <b>60</b>s</span><span class="gm-streak" hidden></span><span class="gm-score">Score <b>0</b></span></div><div class="gm-track"><i></i></div>');
    var tEl = stage.querySelector(".gm-time b"), sEl = stage.querySelector(".gm-score b"), kEl = stage.querySelector(".gm-streak"), bar = stage.querySelector(".gm-track i");
    var end = Date.now() + SECS * 1000;
    function mult() { return streak >= 6 ? 3 : streak >= 3 ? 2 : 1; }
    function show() {
      if (i >= pool.length) { pool = shuffle(DATA.rapid); i = 0; }
      var q = pool[i++], order = shuffle([0, 1, 2, 3]);
      locked = false;
      body.innerHTML = '<p class="gm-q">' + esc(q.q) + '</p><div class="gm-opts">' + order.map(function (k) {
        return '<button type="button" data-k="' + k + '">' + esc(q.o[k]) + "</button>";
      }).join("") + "</div>";
      Array.prototype.forEach.call(body.querySelectorAll(".gm-opts button"), function (b) {
        b.addEventListener("click", function () {
          if (locked) return; locked = true; total++;
          var ok = +b.dataset.k === q.a;
          if (ok) { streak++; right++; top = Math.max(top, streak); score += mult(); b.classList.add("ok"); }
          else { streak = 0; b.classList.add("bad"); missed.push([q.q, q.o[q.a]]); var c = body.querySelector('[data-k="' + q.a + '"]'); if (c) c.classList.add("ok"); }
          sEl.textContent = score;
          var m = mult();
          kEl.hidden = m < 2; kEl.innerHTML = '<i class="fa-solid fa-fire"></i> x' + m;
          later(show, ok ? 320 : 900);
        });
      });
    }
    every(function () {
      var left = Math.max(0, end - Date.now());
      tEl.textContent = Math.ceil(left / 1000);
      bar.style.transform = "scaleX(" + left / (SECS * 1000) + ")";
      stage.classList.toggle("gm-hurry", left < 10000);
      if (left <= 0) {
        result("rapid", {
          value: score, big: score + "<small>points</small>",
          tag: score >= 30 ? "Rank-holder speed!" : score >= 18 ? "Great going!" : score >= 8 ? "Good start!" : "Warm-up done. Go again!",
          sub: right + " correct out of " + total + " · best streak " + top,
          share: "I scored " + score + " in " + EXAM + " Rapid Fire 60 at Eduooz. Can you beat me?",
          review: missed
        });
      }
    }, 100);
    show();
  }

  /* ---------- 2. True or False ---------- */
  function trueFalse() {
    stopAll();
    var N = 10, list = shuffle(DATA.tf).slice(0, N), i = 0, score = 0, missed = [], locked = false;
    var body = shell("tf", '<div class="gm-hud"><span class="gm-count">Card <b>1</b> of ' + N + '</span><span class="gm-score">Score <b>0</b></span></div><div class="gm-track"><i></i></div>');
    var cEl = stage.querySelector(".gm-count b"), sEl = stage.querySelector(".gm-score b"), bar = stage.querySelector(".gm-track i");
    function show() {
      if (i >= list.length) {
        return result("tf", {
          value: score, big: score + "<small>out of " + N + "</small>",
          tag: score === N ? "Perfect score!" : score >= 8 ? "Excellent!" : score >= 5 ? "Good effort!" : "Keep practising!",
          sub: "True or False · " + EXAM + " basics",
          share: "I got " + score + "/" + N + " in " + EXAM + " True or False at Eduooz. Can you beat me?",
          review: missed
        });
      }
      var s = list[i]; locked = false;
      cEl.textContent = i + 1; bar.style.transform = "scaleX(" + i / N + ")";
      body.innerHTML =
        '<div class="gm-deck"><div class="gm-card"><span class="gm-stamp"></span><p>' + esc(s.t) + '</p><div class="gm-note" hidden></div></div></div>' +
        '<div class="gm-tfb"><button type="button" class="gm-f" data-v="0"><i class="fa-solid fa-xmark"></i> False</button><button type="button" class="gm-t" data-v="1"><i class="fa-solid fa-check"></i> True</button></div>' +
        '<p class="gm-hint"><i class="fa-solid fa-arrows-left-right"></i> Swipe the card or tap a button</p>';
      var card = body.querySelector(".gm-card"), note = body.querySelector(".gm-note"), stamp = body.querySelector(".gm-stamp");
      function answer(v) {
        if (locked) return; locked = true;
        var ok = v === s.a;
        if (ok) score++; else missed.push([s.t, s.a ? "True" : "False. " + s.n]);
        sEl.textContent = score;
        card.style.transform = ""; card.classList.add(ok ? "ok" : "bad");
        stamp.innerHTML = ok ? '<i class="fa-solid fa-circle-check"></i> Correct' : '<i class="fa-solid fa-circle-xmark"></i> It is ' + (s.a ? "True" : "False");
        if (!ok && s.n) { note.textContent = s.n; note.hidden = false; }
        Array.prototype.forEach.call(body.querySelectorAll(".gm-tfb button"), function (b) { b.disabled = true; });
        var wait = ok ? 650 : s.n ? 2400 : 1300, done = false;
        function next() { if (done) return; done = true; i++; show(); }
        later(next, wait);
        if (!ok) later(function () { card.addEventListener("click", next); }, 350);
      }
      Array.prototype.forEach.call(body.querySelectorAll(".gm-tfb button"), function (b) { b.addEventListener("click", function () { answer(b.dataset.v === "1"); }); });
      // swipe
      var sx = 0, sy = 0, dx = 0, drag = false;
      card.addEventListener("pointerdown", function (e) { if (locked) return; drag = true; sx = e.clientX; sy = e.clientY; dx = 0; card.classList.add("drag"); try { card.setPointerCapture(e.pointerId); } catch (x) {} });
      card.addEventListener("pointermove", function (e) {
        if (!drag || locked) return;
        dx = e.clientX - sx;
        card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)";
        card.dataset.lean = dx > 40 ? "t" : dx < -40 ? "f" : "";
      });
      function up() {
        if (!drag) return; drag = false; card.classList.remove("drag"); card.dataset.lean = "";
        if (Math.abs(dx) > 70) answer(dx > 0); else card.style.transform = "";
      }
      card.addEventListener("pointerup", up); card.addEventListener("pointercancel", up);
    }
    show();
  }

  /* ---------- 3. Match the Pair ---------- */
  function match() {
    stopAll();
    var ROUNDS = 3, PER = 4, sets = shuffle(DATA.pairs).slice(0, ROUNDS), r = 0, miss = 0, start = Date.now();
    var body = shell("match", '<div class="gm-hud"><span class="gm-time"><i class="fa-regular fa-clock"></i> <b>0</b>s</span><span class="gm-count">Round <b>1</b> of ' + ROUNDS + '</span><span class="gm-score">Wrong <b>0</b></span></div>');
    var tEl = stage.querySelector(".gm-time b"), cEl = stage.querySelector(".gm-count b"), mEl = stage.querySelector(".gm-score b");
    function secs() { return Math.round((Date.now() - start) / 1000) + miss * 3; }
    every(function () { tEl.textContent = secs(); }, 250);
    function round() {
      if (r >= sets.length) {
        var t = secs();
        return result("match", {
          value: t, big: t + "<small>seconds</small>",
          tag: t <= 30 ? "Lightning fast!" : t <= 45 ? "Great speed!" : t <= 70 ? "Nicely done!" : "Done. Now beat your time!",
          sub: ROUNDS * PER + " pairs matched · " + miss + " wrong " + (miss === 1 ? "match" : "matches") + " (+3s each)",
          share: "I matched " + ROUNDS * PER + " pairs in " + t + "s in " + EXAM + " Match the Pair at Eduooz. Can you beat me?"
        });
      }
      var set = sets[r], pairs = shuffle(set.p).slice(0, PER), left = shuffle(pairs.map(function (p, k) { return k; })), right = shuffle(left), pick = null, done = 0, busy = false;
      cEl.textContent = r + 1;
      body.innerHTML = '<p class="gm-cat">' + esc(set.name) + '</p><div class="gm-cols"><div class="gm-col">' +
        left.map(function (k) { return '<button type="button" data-side="l" data-k="' + k + '">' + esc(pairs[k][0]) + "</button>"; }).join("") + '</div><div class="gm-col">' +
        right.map(function (k) { return '<button type="button" data-side="r" data-k="' + k + '">' + esc(pairs[k][1]) + "</button>"; }).join("") + "</div></div>";
      Array.prototype.forEach.call(body.querySelectorAll(".gm-cols button"), function (b) {
        b.addEventListener("click", function () {
          if (busy || b.classList.contains("ok")) return;
          if (!pick || pick.dataset.side === b.dataset.side) { if (pick) pick.classList.remove("sel"); pick = pick === b ? null : b; if (pick) pick.classList.add("sel"); return; }
          var a = pick; pick = null; a.classList.remove("sel");
          if (a.dataset.k === b.dataset.k) {
            a.classList.add("ok"); b.classList.add("ok"); a.disabled = b.disabled = true; done++;
            if (done === PER) { r++; later(round, 550); }
          } else {
            miss++; mEl.textContent = miss; busy = true; a.classList.add("bad"); b.classList.add("bad");
            later(function () { a.classList.remove("bad"); b.classList.remove("bad"); busy = false; }, 450);
          }
        });
      });
    }
    round();
  }

  /* ---------- wiring ---------- */
  lobby.addEventListener("click", function (e) { var b = e.target.closest("[data-game]"); if (b && GAMES[b.dataset.game]) open(b.dataset.game); });
  stage.addEventListener("click", function (e) { if (e.target.closest(".gm-exit")) goBack(); });
  // Phone back key: leave the game, stay on the page.
  window.addEventListener("popstate", function (e) {
    if (active && !(e.state && e.state.gm)) { showLobby(); setTimeout(toTop, 60); }
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && active === "rapid" && stage.querySelector(".gm-opts")) intro("rapid"); });
  paintBest();
})();
