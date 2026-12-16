// Website forms send leads to the "Eduooz Website Leads" Apps Script (eduoozwebsite@gmail.com),
// which saves them to the department sheets and the matching NeoDove campaign.
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwDrDVG9ACZ8jZuTpKshpEZPeluG_iFiTXkzYmfMKwetD0ybh1sc4d7d6hFDGRyPnd-/exec";
function stagingSend(url, opts) {
  // Adds the page address and ad-click details, then sends the lead to the leads script.
  try {
    var d = JSON.parse(opts.body);
    if (!d.page) d.page = location.pathname;
    var t = window.eduoozTrack ? window.eduoozTrack() : {};
    Object.keys(t).forEach(function (k) { if (!d[k]) d[k] = t[k]; });
    opts.body = JSON.stringify(d);
  } catch (e) {}
  return fetch(url, opts).then(function (r) {
    try { if (window.eduoozConversion) window.eduoozConversion(JSON.parse(opts.body)); } catch (e) {}
    return r;
  });
}


// CONTACT FORM (contact.html). Sends formType "contact" plus the course the visitor picked, so the
// leads script can route it to the Nursing, Pharmacy or MLT campaign (empty = General).
const contactForm =
  document.getElementById("contactForm");

if (contactForm) {
  const status = document.getElementById("contactStatus");
  const say = function (msg, ok) {
    if (status) { status.textContent = msg; status.className = "ct-status " + (ok ? "ok" : "bad"); }
    else if (msg) { alert(msg); }
  };
  contactForm.addEventListener("input", function (e) { e.target.classList.remove("ct-err"); });
  contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const el = contactForm.elements;
    const missing = ["name", "phone", "email", "state", "message"].filter(function (k) { return el[k] && !el[k].value.trim(); });
    missing.forEach(function (k) { el[k].classList.add("ct-err"); });
    if (missing.length) { say("Please fill in the fields marked *.", false); el[missing[0]].focus(); return; }
    if (el["phone"].value.replace(/\D/g, "").length < 10) { el["phone"].classList.add("ct-err"); say("Please enter a 10-digit phone number.", false); el["phone"].focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el["email"].value.trim())) { el["email"].classList.add("ct-err"); say("Please check the email address.", false); el["email"].focus(); return; }

    const button = contactForm.querySelector('button[type="submit"]');
    const originalHTML = button.innerHTML;
    button.disabled = true;
    button.textContent = "Sending...";

    const data = {
      formType: "contact",
      name: el["name"].value.trim(),
      email: el["email"].value.trim(),
      phone: el["phone"].value.trim(),
      state: el["state"].value.trim(),
      department: el["department"] ? el["department"].value : "",
      subject: el["subject"] ? el["subject"].value.trim() : "",
      message: el["message"].value.trim(),
      page: location.pathname
    };

    try {
      await stagingSend(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
      });
      say("Thank you! Your message has reached the Eduooz team. We will call you back soon.", true);
      contactForm.reset();
    } catch (error) {
      console.error(error);
      say("Something went wrong. Please call or WhatsApp +91 81118 50054.", false);
    } finally {
      button.disabled = false;
      button.innerHTML = originalHTML;
    }
  });
}


// Delegated on document (not a one-time querySelectorAll) because the
// enquiry popup form is injected later via fetch by components.js, after
// this script has already run.
document.addEventListener("submit", async function (e) {
  const form = e.target.closest(".lead-form");
  if (!form) return;

  e.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  const originalText = button.textContent;

  button.disabled = true;
  button.textContent = "Submitting...";

  const data = {
    formType: "lead",
    name: form.elements["name"].value.trim(),
    phone: form.elements["phone"].value.trim(),
    email: form.elements["email"].value.trim(),
    state: form.elements["state"] ? form.elements["state"].value.trim() : "",
    course: form.elements["course"].value,
    message: form.elements["message"].value.trim()
  };

  // Optional context fields (only sent if the form includes them, e.g. the
  // Previous Year Question Paper subscribe popup passes source/paper info).
  ["source", "paperTitle", "paperYear"].forEach(function (key) {
    if (form.elements[key]) data[key] = form.elements[key].value;
  });

  try {
    await stagingSend(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(data)
    });

    alert("Thank you! Our team will contact you soon. Your free demo class will reach you on WhatsApp.");
    form.reset();
    // Any successful lead-form submission (syllabus gate, question-paper
    // gate, mock-test gate, or the plain enquiry section form) counts as
    // "already subscribed" site-wide, so the other gated popups skip
    // themselves instead of asking the same visitor twice.
    localStorage.setItem("popupLeadFormSubmitted", "true");
    form.dispatchEvent(new CustomEvent("leadFormSuccess", { bubbles: true, detail: data }));

  } catch (error) {
    console.error(error);
    alert("Something went wrong. Please try again.");
    form.dispatchEvent(new CustomEvent("leadFormError", { bubbles: true, detail: error }));

  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
});