/* How To Prepare – heart mascot that jumps from the heading onto each step of the timeline as you scroll.
   Enable with <div class="prep2" data-mascot="…/assets/images/mascot/red/">. Poses: wave, jump, point, wink, book, trophy (.webp). */
(function () {
  function init() {
    var root = document.querySelector(".prep2[data-mascot]");
    if (!root || !("animate" in document.documentElement)) return;
    var road = root.querySelector(".prep2-road");
    var stops = Array.prototype.slice.call(root.querySelectorAll(".prep2-step, .prep2-finish"));
    if (!road || !stops.length) return;
    var base = root.getAttribute("data-mascot");
    var pick = /[?&]mascot=(red|green)\b/.exec(location.search); // preview the other colour: add ?mascot=green to the page link
    if (pick) base = base.replace(/(red|green)\/$/, pick[1] + "/");
    var section = root.closest("section") || root, title = section.querySelector(".section-title");
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var POSES = ["wave", "jump", "point", "wink", "book", "trophy"];
    var STEP_POSE = ["wave", "wink", "point", "book", "wink", "point", "wink"];
    var SAY = ["Hi! Start here", "Next step!", "Keep going!", "You are doing great!", "Almost there!", "One more!"];

    var el = document.createElement("div");
    el.className = "hmc"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="hmc-hop"><div class="hmc-body">' + POSES.map(function (p) {
      return '<img data-pose="' + p + '" src="' + base + p + '.webp" alt="" width="340" height="340" decoding="async">';
    }).join("") + '</div><span class="hmc-say"></span></div>';
    road.appendChild(el);
    var hop = el.querySelector(".hmc-hop"), body = el.querySelector(".hmc-body"), say = el.querySelector(".hmc-say");
    var cur = -1, busy = false, shown = false, pos = { x: 0, y: 0 }, sayTimer = 0;

    function pose(p, flip) {
      Array.prototype.forEach.call(body.children, function (i) { i.classList.toggle("on", i.getAttribute("data-pose") === p); });
      body.classList.toggle("flip", !!flip);
      el.setAttribute("data-pose", p);
    }
    function nodeOf(i) { return stops[i].querySelector(".prep2-node, .prep2-trophy") || stops[i]; }
    // where the mascot's feet go for stop i (or the heading when i < 0), relative to the road
    function spot(i) {
      var rr = road.getBoundingClientRect(), r;
      if (i < 0) { r = (title || root).getBoundingClientRect(); return { x: r.left + r.width / 2 - rr.left, y: r.bottom - rr.top + 6 }; }
      var card = stops[i].querySelector(".prep2-card");
      if (card) { r = card.getBoundingClientRect(); return { x: r.left + r.width / 2 - rr.left, y: r.top - rr.top + 4 }; } // stands on the top edge of the card, in the middle
      r = nodeOf(i).getBoundingClientRect();
      return { x: r.left + r.width / 2 - rr.left, y: r.bottom - rr.top - 4 };
    }
    function cardSide(i) { // is the card on the left of the timeline? then mirror the pointing pose
      var c = stops[i].querySelector(".prep2-card, .prep2-finish-text"), n = nodeOf(i);
      if (!c) return false;
      var cr = c.getBoundingClientRect(), nr = n.getBoundingClientRect();
      return cr.left + cr.width / 2 < nr.left + nr.width / 2 - 20;
    }
    function place(p) { pos = p; el.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; }
    function speak(i) {
      clearTimeout(sayTimer); say.classList.remove("on");
      var last = i === stops.length - 1, t = last ? "You did it!" : SAY[i];
      if (!t) return;
      say.textContent = t; say.classList.remove("left");
      sayTimer = setTimeout(function () { say.classList.add("on"); sayTimer = setTimeout(function () { say.classList.remove("on"); }, 2600); }, 120);
    }
    function land(i) {
      var last = i === stops.length - 1;
      pose(last ? "trophy" : STEP_POSE[i] || "point", false);
      el.classList.add("idle"); speak(i);
      setTimeout(on, 350); setTimeout(on, 700); // the card slides into place as it lights up; stay on its edge
    }
    function target() { var t = -1; stops.forEach(function (s, i) { if (s.classList.contains("lit")) t = i; }); return t; }

    function go(to) {
      if (busy || to === cur) return;
      busy = true; clearTimeout(sayTimer); say.classList.remove("on"); el.classList.remove("idle");
      var from = shown ? pos : spot(-1), dest = spot(to), leaving = to < 0;
      if (!shown) { place(from); el.classList.add("show"); shown = true; }
      var dist = Math.hypot(dest.x - from.x, dest.y - from.y), ms = calm ? 1 : Math.max(520, Math.min(900, 380 + dist * 1.1)), up = Math.min(110, 46 + dist * .18);
      pose("jump", dest.x < from.x - 20);
      var move = el.animate([{ transform: "translate(" + from.x + "px," + from.y + "px)" }, { transform: "translate(" + dest.x + "px," + dest.y + "px)" }], { duration: ms, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" });
      if (!calm) hop.animate([
        { transform: "translateY(0) scale(.94,1.06)", offset: 0 },
        { transform: "translateY(" + -up + "px) scale(1,1)", offset: .45, easing: "cubic-bezier(.4,0,.9,.6)" },
        { transform: "translateY(0) scale(1.12,.86)", offset: .9 },
        { transform: "translateY(0) scale(1,1)", offset: 1 }
      ], { duration: ms + 140, easing: "cubic-bezier(.2,.7,.4,1)" });
      var ended = false;
      function end() {
        if (ended) return; ended = true;
        place(dest); try { move.cancel(); } catch (e) {} cur = to; busy = false;
        if (leaving) { el.classList.remove("show"); shown = false; } else land(to);
        var t = target(); if (t !== cur) go(t);
      }
      move.onfinish = end;
      setTimeout(end, ms + 260); // safety net if the browser pauses animations
    }

    var ticking = false;
    function tick() {
      ticking = false;
      var t = target();
      if (t !== cur) go(t);
      else if (!busy && shown && cur >= 0) place(spot(cur)); // follow layout changes (read more, resize)
    }
    function on() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    root.addEventListener("click", function () { setTimeout(on, 60); setTimeout(on, 420); });
    // react the moment a step lights up, whatever triggered it
    if ("MutationObserver" in window) { var mo = new MutationObserver(on); stops.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ["class"] }); }); }
    setTimeout(on, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
