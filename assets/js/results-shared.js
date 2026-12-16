/* Results sections shared with course pages. Extracted from index.js. */
(function () {
  function init() {
  // ---- Pop-up reel player (portrait, big on screen, close button) shared by GCC videos and success stories ----
  (function initReelModal() {
    var modal = null;
    function close() {
      if (!modal) return;
      modal.classList.remove("is-open");
      var f = modal.querySelector("iframe"); if (f) f.remove();
      document.documentElement.classList.remove("gv-modal-lock");
      document.dispatchEvent(new Event("reel:close"));
    }
    window.__openReel = function (id, title) {
      if (!modal) {
        modal = document.createElement("div");
        modal.className = "gv-modal";
        modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "Video");
        modal.innerHTML = '<div class="gv-modal-box"><button type="button" class="gv-modal-close" aria-label="Close video"><i class="fa-solid fa-xmark"></i></button><div class="gv-modal-frame"></div></div>';
        document.body.appendChild(modal);
        modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest(".gv-modal-close")) close(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
      }
      modal.querySelector(".gv-modal-frame").innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="' + String(title || "Video").replace(/"/g, "") + '"></iframe>';
      modal.classList.add("is-open");
      document.documentElement.classList.add("gv-modal-lock");
      document.dispatchEvent(new Event("reel:open"));
    };
  })();

  // ---- Student Success Stories: phone-frame reel scroller ----
  (function initSuccessStories() {
    var scroller = document.getElementById("ssScroller");
    if (!scroller) return;
    var cards = Array.prototype.slice.call(scroller.querySelectorAll(".ss-card"));
    var playing = null;

    function mediaOf(card) {
      return card.querySelector(".ss-media");
    }

    function stop(card) {
      if (!card) return;
      var media = mediaOf(card);
      var v = media.querySelector("video");
      if (v) v.pause();
      var f = media.querySelector("iframe");
      if (f) f.remove(); // back to the poster; the next tap restarts it
      card.classList.remove("is-playing");
      if (playing === card) playing = null;
    }

    function start(card) {
      var src = card.getAttribute("data-src");
      var yt = card.getAttribute("data-yt");
      if (!src && !yt) return; // placeholder card: nothing to play yet
      if (yt && window.__openReel) { window.__openReel(yt, card.getAttribute("data-name")); return; }
      if (playing && playing !== card) stop(playing);
      var media = mediaOf(card);
      if (yt) {
        if (!media.querySelector("iframe")) {
          var f = document.createElement("iframe");
          f.src =
            "https://www.youtube-nocookie.com/embed/" +
            encodeURIComponent(yt) +
            "?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=" +
            encodeURIComponent(yt);
          f.allow = "autoplay; encrypted-media; picture-in-picture";
          f.setAttribute("allowfullscreen", "");
          f.title = card.getAttribute("data-name") || "Student story";
          media.appendChild(f);
        }
      } else {
        var v = media.querySelector("video");
        if (!v) {
          v = document.createElement("video");
          v.playsInline = true;
          v.loop = true;
          v.preload = "metadata";
          v.src = src;
          media.appendChild(v);
        }
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
      }
      card.classList.add("is-playing");
      playing = card;
    }

    // Posters
    cards.forEach(function (card) {
      var poster = card.getAttribute("data-poster");
      if (poster) mediaOf(card).style.backgroundImage = 'url("' + poster + '")';
      var screen = card.querySelector(".ss-screen");
      screen.addEventListener("click", function () {
        if (scroller.__moved) return; // it was a drag, not a tap
        if (card.classList.contains("is-playing")) {
          var v = mediaOf(card).querySelector("video");
          if (v && !v.paused) {
            v.pause();
            card.classList.remove("is-playing");
          } else if (v) {
            v.play();
            card.classList.add("is-playing");
          } else {
            stop(card);
          }
        } else {
          start(card);
        }
      });
      screen.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          screen.click();
        }
      });
    });

    // Stop a video when it scrolls mostly out of view
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting && en.target.classList.contains("is-playing")) {
              stop(en.target);
            }
          });
        },
        { root: scroller, threshold: 0.3 },
      );
      cards.forEach(function (c) {
        io.observe(c);
      });
    }

    // Mouse drag-to-scroll (touch already scrolls natively)
    var down = false,
      sx = 0,
      sl = 0;
    scroller.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      scroller.__moved = false;
      sx = e.clientX;
      sl = scroller.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 5) {
        scroller.__moved = true;
        scroller.classList.add("is-dragging");
      }
      if (scroller.__moved) scroller.scrollLeft = sl - dx;
    });
    function endDrag() {
      if (!down) return;
      down = false;
      scroller.classList.remove("is-dragging");
      window.setTimeout(function () {
        scroller.__moved = false;
      }, 0);
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    scroller.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });

    // Arrow buttons (desktop)
    function step(dir) {
      var c = cards[0];
      var w = c ? c.getBoundingClientRect().width + 22 : 300;
      scroller.scrollBy({ left: dir * w * 2, behavior: "smooth" });
    }
    var prev = document.querySelector(".ss-prev");
    var next = document.querySelector(".ss-next");
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  })();

  // ---- First Rank Holders: drag + arrows ----
  (function initRankHolders() {
    var sc = document.getElementById("rhScroller");
    if (!sc) return;
    sc.querySelectorAll(".rh-img").forEach(function (im) {
      var s = im.getAttribute("src");
      if (s) { im.hidden = false; var p = im.parentNode.querySelector(".rh-ph"); if (p) p.style.display = "none"; }
    });
    var down = false, sx = 0, sl = 0;
    sc.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = sc.scrollLeft; });
    window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5) sc.classList.add("is-dragging"); if (sc.classList.contains("is-dragging")) sc.scrollLeft = sl - dx; });
    function end() { down = false; sc.classList.remove("is-dragging"); }
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    sc.addEventListener("dragstart", function (e) { e.preventDefault(); });
    function step(d) { var c = sc.querySelector(".rh-card"); sc.scrollBy({ left: d * (c.getBoundingClientRect().width + 22) * 2, behavior: "smooth" }); }
    var p = document.querySelector(".rh-prev"), n = document.querySelector(".rh-next");
    if (p) p.addEventListener("click", function () { step(-1); });
    if (n) n.addEventListener("click", function () { step(1); });
  })();

  // ---- 2000+ rank marquee (clone cards for a seamless loop) + GCC drag scroll ----
  (function initRankMarqueeAndGcc() {
    document.querySelectorAll(".rk-track").forEach(function (t) {
      Array.prototype.slice.call(t.children).forEach(function (c) { t.appendChild(c.cloneNode(true)); });
    });
    document.querySelectorAll(".rk-img, .gc-img").forEach(function (im) {
      if (im.getAttribute("src")) { im.hidden = false; var p = im.parentNode.querySelector(".rk-ph, i"); if (p) p.style.display = "none"; }
    });
    var sc = document.getElementById("gcScroller");
    if (!sc) return;
    var down = false, sx = 0, sl = 0;
    sc.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = sc.scrollLeft; });
    window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5) sc.classList.add("is-dragging"); if (sc.classList.contains("is-dragging")) sc.scrollLeft = sl - dx; });
    function end() { down = false; sc.classList.remove("is-dragging"); }
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    sc.addEventListener("dragstart", function (e) { e.preventDefault(); });
  })();

  // First Rank Holders: gentle auto-drift, left <-> right (ping-pong). Pauses on touch/hover/drag,
  // resumes after a short idle, and only runs while the section is on screen.
  (function () {
    var sc = document.getElementById("rhScroller");
    if (!sc || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sc.classList.add("rh-auto");
    var pos = sc.scrollLeft, dir = 1, last = 0, visible = false, paused = false, idle = null;
    var SPEED = 38; // px per second
    function pause() { paused = true; clearTimeout(idle); }
    function resumeSoon() {
      clearTimeout(idle);
      idle = setTimeout(function () { pos = sc.scrollLeft; paused = false; }, 2200);
    }
    ["pointerdown", "touchstart", "wheel", "focusin"].forEach(function (ev) {
      sc.addEventListener(ev, function () { pause(); }, { passive: true });
    });
    ["pointerup", "pointercancel", "touchend", "focusout"].forEach(function (ev) {
      sc.addEventListener(ev, resumeSoon, { passive: true });
    });
    sc.addEventListener("mouseenter", pause);
    sc.addEventListener("mouseleave", resumeSoon);
    [".rh-prev", ".rh-next"].forEach(function (q) {
      var b = document.querySelector(q);
      if (b) b.addEventListener("click", function () { pause(); resumeSoon(); });
    });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.2 }).observe(sc);
    function tick(t) {
      var dt = last ? Math.min(t - last, 60) : 16;
      last = t;
      if (visible && !paused && !document.hidden) {
        var max = sc.scrollWidth - sc.clientWidth;
        if (max > 4) {
          pos += dir * SPEED * dt / 1000;
          if (pos >= max) { pos = max; dir = -1; }
          if (pos <= 0) { pos = 0; dir = 1; }
          sc.scrollLeft = pos;
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
/* GCC winner round videos: drag + auto-scroll loop */
(function () {
  var vp = document.getElementById("gvViewport"), track = document.getElementById("gvTrack");
  if (!vp || !track) return;
  var originals = Array.prototype.slice.call(track.children);
  originals.forEach(function (n) { var c = n.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
  var half = 0, pos = 0, dragging = false, startX = 0, startPos = 0, moved = false, paused = false, visible = false;
  var SPEED = 0.45, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function measure() { half = track.scrollWidth / 2 + parseFloat(getComputedStyle(track).gap || 0) / 2; }
  function wrap() { if (half && pos >= half) pos -= half; if (pos < 0) pos += half; }
  function apply() { vp.scrollLeft = pos; }
  measure(); window.addEventListener("resize", measure); window.addEventListener("load", measure);
  vp.addEventListener("pointerdown", function (e) { dragging = true; moved = false; startX = e.clientX; startPos = pos; vp.classList.add("is-dragging"); try { vp.setPointerCapture(e.pointerId); } catch (x) {} });
  vp.addEventListener("pointermove", function (e) { if (!dragging) return; var dx = e.clientX - startX; if (Math.abs(dx) > 5) moved = true; pos = startPos - dx; wrap(); apply(); });
  function end() { dragging = false; vp.classList.remove("is-dragging"); }
  vp.addEventListener("pointerup", end); vp.addEventListener("pointercancel", end);
  vp.addEventListener("mouseenter", function () { paused = true; }); vp.addEventListener("mouseleave", function () { paused = false; });
  vp.addEventListener("wheel", function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { pos += e.deltaX; wrap(); apply(); e.preventDefault(); } }, { passive: false });
  track.addEventListener("click", function (e) {
    if (moved) { moved = false; return; }
    var hit = document.elementFromPoint(e.clientX, e.clientY) || e.target; var item = hit.closest && hit.closest(".gv-item"); if (!item) return; // pointer capture on the viewport retargets clicks, so find the card under the cursor
    var id = item.getAttribute("data-yt"); if (!id) return;
    if (window.__openReel) window.__openReel(id, (item.querySelector("figcaption") || {}).textContent);
  });

  // Pop-up player lives in window.__openReel (defined above); pause the auto-scroll while it is open
  document.addEventListener("reel:open", function () { paused = true; });
  document.addEventListener("reel:close", function () { paused = false; });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.2 }).observe(vp); else visible = true;
  function tick() { if (!reduce && visible && !paused && !dragging && !track.querySelector("iframe")) { pos += SPEED; wrap(); apply(); } requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
})();

