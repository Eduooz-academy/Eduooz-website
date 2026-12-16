document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("ssGrid");
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".ss-card"));
  var playing = null;
  function mediaOf(c) { return c.querySelector(".ss-media"); }
  function stop(c) {
    if (!c) return;
    var m = mediaOf(c), v = m.querySelector("video"), f = m.querySelector("iframe");
    if (v) v.pause();
    if (f) f.remove();
    c.classList.remove("is-playing");
    if (playing === c) playing = null;
  }
  function start(c) {
    var src = c.getAttribute("data-src"), yt = c.getAttribute("data-yt");
    if (!src && !yt) return;
    if (playing && playing !== c) stop(playing);
    var m = mediaOf(c);
    if (yt) {
      if (!m.querySelector("iframe")) {
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(yt) +
          "?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=" + encodeURIComponent(yt);
        f.allow = "autoplay; encrypted-media; picture-in-picture";
        f.setAttribute("allowfullscreen", "");
        f.title = c.getAttribute("data-name") || "Student story";
        m.appendChild(f);
      }
    } else {
      var v = m.querySelector("video");
      if (!v) {
        v = document.createElement("video");
        v.playsInline = true; v.loop = true; v.preload = "metadata"; v.src = src;
        m.appendChild(v);
      }
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    c.classList.add("is-playing");
    playing = c;
  }
  cards.forEach(function (c) {
    var poster = c.getAttribute("data-poster");
    if (poster) mediaOf(c).style.backgroundImage = 'url("' + poster + '")';
    var s = c.querySelector(".ss-screen");
    s.addEventListener("click", function () {
      if (c.classList.contains("is-playing")) {
        var v = mediaOf(c).querySelector("video");
        if (v && !v.paused) { v.pause(); c.classList.remove("is-playing"); }
        else if (v) { v.play(); c.classList.add("is-playing"); }
        else stop(c);
      } else start(c);
    });
    s.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); s.click(); }
    });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting && e.target.classList.contains("is-playing")) stop(e.target);
      });
    }, { threshold: 0.3 });
    cards.forEach(function (c) { io.observe(c); });
  }
});
