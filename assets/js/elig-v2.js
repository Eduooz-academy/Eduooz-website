/* Eligibility & Age v2/v3
   - eligibility accordion (smooth, one open at a time)
   - age ladder (click a category -> selects it in the form)
   - result dial + compact form: shows Eligible / Not eligible inside the circle and saves the lead to Google Sheets */
(function () {
  // Google Apps Script web-app URL that appends each check to the "Eduooz Website – Eligibility Check Leads" sheet
  var LEADS_URL = window.EDUOOZ_LEADS_URL || "";

  function init() {
    var sec = document.querySelector(".elig2-section");
    if (!sec) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- accordion ----
    var accs = Array.prototype.slice.call(sec.querySelectorAll(".elig2-acc"));
    function animate(d, open) {
      var body = d.querySelector(".elig2-acc-body");
      if (reduce || !body || !body.animate) { d.open = open; return; }
      d.classList.add("anim");
      if (open) {
        d.open = true;
        body.animate([{ height: "0px", opacity: 0 }, { height: body.scrollHeight + "px", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.22,.9,.3,1)" })
          .onfinish = function () { d.classList.remove("anim"); };
      } else {
        body.animate([{ height: body.scrollHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 260, easing: "ease" })
          .onfinish = function () { d.open = false; d.classList.remove("anim"); };
      }
    }
    accs.forEach(function (d) {
      d.querySelector("summary").addEventListener("click", function (e) {
        e.preventDefault();
        var willOpen = !d.open;
        if (willOpen) accs.forEach(function (o) { if (o !== d && o.open) animate(o, false); });
        animate(d, willOpen);
      });
    });

    // ---- age ladder ----
    var rows = Array.prototype.slice.call(sec.querySelectorAll(".elig2-row"));
    var ladder = sec.querySelector(".elig2-ladder");
    if (ladder) {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { ladder.classList.add("in"); io.disconnect(); } }, { threshold: 0.25 }).observe(ladder);
      } else ladder.classList.add("in");
    }
    function rowName(r) { return r.querySelector(".elig2-row-name").textContent.trim(); }
    function highlight(name) { rows.forEach(function (r) { var on = rowName(r) === name; r.classList.toggle("on", on); r.setAttribute("aria-pressed", on ? "true" : "false"); }); }

    // ---- form + result dial ----
    var form = document.getElementById("elig2-form");
    var dial = sec.querySelector(".elig2-dial");
    if (!form) return;
    var cfg = window.eligibilityCheckerConfig || {};
    var MIN = cfg.minAge || parseInt((sec.textContent.match(/Minimum (\d+) years and maximum/i) || [])[1], 10) || 18;
    var qSel = form.querySelector('select[name="qualification"]'), cSel = form.querySelector('select[name="category"]');
    var quals = (cfg.acceptedQualifications || []).map(function (q) { return typeof q === "string" ? q : q.label; });
    if (!quals.length) quals = (form.dataset.quals || "").replace(/&amp;/g, "&").split("|").filter(Boolean);
    quals.concat(["Other"]).forEach(function (q) { qSel.add(new Option(q, q)); });
    var cats = rows.length
      ? rows.map(function (r) { return { name: rowName(r), age: r.dataset.age }; })
      : (cfg.acceptedCategories || []).map(function (c) { return { name: c.label, age: c.maxAge }; });
    cats.forEach(function (c) { var o = new Option(c.name, c.name); o.dataset.age = c.age == null ? "" : String(c.age); cSel.add(o); });

    rows.forEach(function (r) {
      function pick() { cSel.value = rowName(r); highlight(cSel.value); cSel.closest(".elig2-f").classList.remove("bad"); }
      r.addEventListener("click", pick);
      r.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    cSel.addEventListener("change", function () { highlight(cSel.value); });
    highlight("");

    var dob = form.querySelector('input[name="dob"]');
    dob.max = new Date().toISOString().slice(0, 10);
    var mob = form.querySelector('input[name="mobile"]');
    mob.addEventListener("input", function () { mob.value = mob.value.replace(/\D/g, "").slice(0, 10); });
    var out = form.querySelector(".elig2-out"), err = form.querySelector(".elig2-form-err"), btn = form.querySelector(".elig2-submit");
    var title = ((document.querySelector("h1") || {}).textContent || document.title).replace(/\s+/g, " ").trim();

    // Kerala PSC: age is counted as on 1 January of the year of notification, so the limits are birth dates:
    // born between 02.01.(Y - upper) and 01.01.(Y - minimum), both included.
    var KPSC = !!cfg.kpsc, Y = new Date().getFullYear();
    function dmy(y, m, d) { return (d < 10 ? "0" : "") + d + "." + (m < 10 ? "0" : "") + m + "." + y; }
    function ageOn(d) {
      var b = new Date(d + "T00:00:00"), n = KPSC ? new Date(Y, 0, 1) : new Date(), a = n.getFullYear() - b.getFullYear();
      if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
      return a;
    }
    function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
    function setDial(state, icon, t, sub) {
      if (!dial) return;
      dial.className = "elig2-dial " + state;
      dial.innerHTML = '<span class="elig2-dial-ic"><i class="fa-solid ' + icon + '"></i></span><span class="elig2-dial-title">' + esc(t) + '</span><span class="elig2-dial-sub">' + esc(sub) + "</span>";
      if (!reduce) { dial.classList.remove("pop"); void dial.offsetWidth; dial.classList.add("pop"); }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      err.textContent = "";
      var f = {
        name: form.querySelector('[name="name"]').value.trim(), mobile: mob.value.trim(), qualification: qSel.value,
        registration: (form.querySelector('input[name="registration"]:checked') || {}).value || "", category: cSel.value, dob: dob.value,
      };
      var bad = [];
      form.querySelectorAll(".elig2-f").forEach(function (el) { el.classList.remove("bad"); });
      function mark(n) { var el = form.querySelector('[name="' + n + '"]'); if (el) el.closest(".elig2-f").classList.add("bad"); bad.push(n); }
      if (f.name.length < 2) mark("name");
      if (!/^[6-9]\d{9}$/.test(f.mobile)) mark("mobile");
      if (!f.dob) mark("dob");
      if (!f.qualification) mark("qualification");
      if (!f.category) mark("category");
      if (bad.length) { err.textContent = bad.length === 1 && bad[0] === "mobile" ? "Please enter a valid 10-digit mobile number." : "Please fill in all the highlighted fields."; return; }

      var age = ageOn(f.dob);
      var maxAge = parseInt(cSel.selectedOptions[0].dataset.age, 10);
      var reasons = [], status = "ok";
      if (/^Other/i.test(f.qualification)) { status = "no"; reasons.push("Required qualification: " + quals.join(", ") + "."); }
      if (f.registration === "No") { status = "no"; reasons.push("A valid Nursing Council (RN/RM) registration is required."); }
      if (KPSC) {
        var lastOk = (Y - MIN) + "-01-01", firstOk = isNaN(maxAge) ? "" : (Y - maxAge) + "-01-02";
        var win = isNaN(maxAge) ? "" : "born between " + dmy(Y - maxAge, 1, 2) + " and " + dmy(Y - MIN, 1, 1);
        if (f.dob > lastOk) { status = "no"; reasons.push("For a " + Y + " notification you must be born on or before " + dmy(Y - MIN, 1, 1) + " (minimum age " + MIN + " as on 1 January " + Y + ")."); }
        else if (firstOk && f.dob < firstOk) { status = "no"; reasons.push("For " + f.category + " in a " + Y + " notification, candidates " + win + " can apply (upper age limit " + maxAge + ", counted as on 1 January " + Y + ")."); }
        else if (isNaN(maxAge)) { if (status === "ok") status = "info"; reasons.push("The age limit for " + f.category + " varies. Please check the official notification."); }
        if (status === "ok" && win) reasons.unshift("Your date of birth fits: for " + f.category + " in a " + Y + " notification, candidates " + win + " can apply.");
      }
      else if (age < MIN) { status = "no"; reasons.push("Minimum age is " + MIN + " years. You are " + age + "."); }
      else if (!isNaN(maxAge) && age > maxAge) { status = "no"; reasons.push("The upper age limit for " + f.category + " is " + maxAge + " years. You are " + age + "."); }
      else if (isNaN(maxAge)) { if (status === "ok") status = "info"; reasons.push("The age limit for " + f.category + " varies. Please check the official notification."); }
      if (status !== "no") {
        if (!isNaN(maxAge) && !KPSC) reasons.unshift("Age " + age + " is within the " + MIN + "–" + maxAge + " year limit for " + f.category + ".");
        if (/^GNM/i.test(f.qualification)) reasons.push("GNM holders also need at least 2 years of clinical experience in a 50+ bed hospital.");
      }
      var first = f.name.split(" ")[0];
      if (status === "ok") setDial("ok", "fa-circle-check", "Congrats, " + first + "!", "You are eligible for this exam");
      else if (status === "no") setDial("no", "fa-circle-xmark", "Not eligible", "See the reason below");
      else setDial("info", "fa-circle-info", "Almost there", "Check the note below");
      out.className = "elig2-out " + status; out.hidden = false;
      out.innerHTML = "<ul>" + reasons.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>" +
        '<a class="elig2-out-cta" href="https://wa.me/918111850054?text=' + encodeURIComponent("Hi Eduooz, I checked my eligibility for " + title + ". Please share course details.") +
        '" target="_blank" rel="noopener">Talk to our counsellor on WhatsApp &rarr;</a>';
      if (dial) dial.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });

      if (LEADS_URL) {
        btn.disabled = true;
        var label = status === "ok" ? "Eligible" : status === "no" ? "Not eligible" : "Check notification";
        var body = new URLSearchParams({
          name: f.name, mobile: f.mobile, qualification: f.qualification, registration: f.registration, category: f.category,
          dob: f.dob, age: String(age), result: label, reason: reasons.join(" | "), course: title, page: location.href,
        });
        fetch(LEADS_URL, { method: "POST", mode: "no-cors", body: body }).then(function () { if (window.eduoozConversion) window.eduoozConversion({ course: title, result: "eligibility" }); }).catch(function () {}).then(function () { btn.disabled = false; });
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
