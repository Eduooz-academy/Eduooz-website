/* Syllabus v2: merges each panel's lists into one numbered grid with a header + "show all" for long lists. Text stays in the HTML (SEO). */
(function () {
  function init() {
    var sec = document.getElementById("syllabus");
    if (!sec) return;
    sec.classList.add("syl2");
    var tabs = sec.querySelectorAll(".syl-tab");
    sec.style.setProperty("--tabs", tabs.length || 3);
    var LIMIT = window.matchMedia("(max-width: 640px)").matches ? 8 : 12;
    sec.querySelectorAll(".syl-panel").forEach(function (panel) {
      var lists = panel.querySelector(".syl-panel-lists");
      if (!lists || panel.querySelector(".syl2-grid")) return;
      var tabId = panel.getAttribute("aria-labelledby"), tab = tabId && document.getElementById(tabId);
      var label = tab ? tab.querySelector(".syl-tab-label").textContent.trim() : "Syllabus";
      var icon = tab && tab.querySelector(".syl-tab-icon i") ? tab.querySelector(".syl-tab-icon i").className : "fa-solid fa-book";
      var grid = document.createElement("ul");
      grid.className = "syl2-grid";
      var count = 0;
      lists.querySelectorAll(".syl-sub-heading, .syllabus-list li").forEach(function (el) {
        var li = document.createElement("li");
        if (el.classList.contains("syl-sub-heading")) { li.className = "syl2-sub"; li.textContent = el.textContent.trim(); }
        else { li.textContent = el.textContent.replace(/\s+/g, " ").trim(); count++; }
        grid.appendChild(li);
      });
      if (!count) return;
      var head = document.createElement("div");
      head.className = "syl2-head";
      head.innerHTML = '<h3><i class="' + icon + '"></i><span></span></h3><span class="syl2-count">' + count + " topics</span>";
      head.querySelector("h3 span").textContent = label;
      lists.replaceWith(grid);
      grid.parentNode.insertBefore(head, grid);
      var items = Array.prototype.slice.call(grid.children).filter(function (li) { return !li.classList.contains("syl2-sub"); });
      if (items.length > LIMIT + 3) {
        items.slice(LIMIT).forEach(function (li) { li.classList.add("syl2-more-hidden"); });
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "syl2-more";
        var closed = "Show all " + count + ' topics <i class="fa-solid fa-chevron-down"></i>';
        btn.innerHTML = closed;
        btn.addEventListener("click", function () {
          var open = btn.classList.toggle("open");
          items.slice(LIMIT).forEach(function (li) { li.classList.toggle("syl2-more-hidden", !open); });
          btn.innerHTML = open ? 'Show less <i class="fa-solid fa-chevron-down"></i>' : closed;
          if (!open) grid.scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
        grid.parentNode.appendChild(btn);
      }
      // hide sub-headings whose topics are all hidden
      Array.prototype.slice.call(grid.querySelectorAll(".syl2-sub")).forEach(function (h) {
        var n = h.nextElementSibling; if (n && n.classList.contains("syl2-more-hidden")) h.classList.add("syl2-sub-dep");
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
