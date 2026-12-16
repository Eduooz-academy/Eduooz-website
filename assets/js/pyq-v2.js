/* Previous Year Papers v2: form before each free download, then the paper opens with a download button. */
(function () {
  function init() {
    var root = document.getElementById("pq"), modal = document.getElementById("pq-modal");
    if (!root || !modal) return;
    if (modal.parentNode !== document.body) document.body.appendChild(modal); // escape transformed parents
    var box = modal.querySelector(".pq-box"), stepF = modal.querySelector(".pq-step-form"), stepV = modal.querySelector(".pq-step-view");
    var form = modal.querySelector(".pq-form"), err = modal.querySelector(".pq-err");
    var frame = modal.querySelector(".pq-frame"), dl = modal.querySelector(".pq-dl");
    var nm = form.querySelector('[name="name"]'), mob = form.querySelector('[name="mobile"]');
    var cur = null, lastFocus = null;
    try { var saved = JSON.parse(localStorage.getItem("eduoozLead") || "{}"); if (saved.name) nm.value = saved.name; if (saved.mobile) mob.value = saved.mobile; } catch (e) {}
    mob.addEventListener("input", function () { mob.value = mob.value.replace(/\D/g, "").slice(0, 10); });
    function open(card) {
      cur = card; lastFocus = document.activeElement;
      modal.querySelectorAll(".pq-m-name").forEach(function (e) { e.textContent = card.dataset.title; });
      stepF.hidden = false; stepV.hidden = true; box.classList.remove("wide"); err.textContent = "";
      frame.removeAttribute("src");
      modal.hidden = false; document.documentElement.style.overflow = "hidden";
      if (window.lenis && window.lenis.stop) window.lenis.stop();
      setTimeout(function () { (nm.value ? form.querySelector(".pq-submit") : nm).focus(); }, 50);
    }
    function close() {
      modal.hidden = true; document.documentElement.style.overflow = ""; frame.removeAttribute("src");
      if (window.lenis && window.lenis.start) window.lenis.start();
      if (lastFocus) lastFocus.focus();
    }
    root.querySelectorAll(".pq-card").forEach(function (c) { c.addEventListener("click", function () { open(c); }); });
    modal.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.querySelectorAll("label").forEach(function (l) { l.classList.remove("bad"); });
      var name = nm.value.trim(), m = mob.value.trim(), bad = false;
      if (name.length < 2) { nm.closest("label").classList.add("bad"); bad = true; }
      if (!/^[6-9]\d{9}$/.test(m)) { mob.closest("label").classList.add("bad"); bad = true; }
      if (bad) { err.textContent = "Please enter your name and a valid 10-digit mobile number."; return; }
      try { localStorage.setItem("eduoozLead", JSON.stringify({ name: name, mobile: m })); } catch (x) {}
      var url = window.EDUOOZ_LEADS_URL;
      if (url) {
        fetch(url, { method: "POST", mode: "no-cors", body: new URLSearchParams({
          name: name, mobile: m, result: "Question paper download", reason: cur.dataset.title,
          course: ((document.querySelector("h1") || {}).textContent || "").replace(/\s+/g, " ").trim(), page: location.href,
        }) }).then(function () { if (window.eduoozConversion) window.eduoozConversion({ result: "paper download" }); }).catch(function () {});
      }
      var pdf = cur.dataset.pdf;
      dl.href = pdf; dl.setAttribute("download", cur.dataset.title.replace(/[^\w\s-]/g, "") + ".pdf");
      stepF.hidden = true; stepV.hidden = false; box.classList.add("wide");
      if (window.matchMedia("(max-width: 640px)").matches) { frame.style.display = "none"; box.classList.remove("wide"); }
      else { frame.style.display = ""; frame.src = pdf + "#view=FitH"; }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
