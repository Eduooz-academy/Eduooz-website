const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwDrDVG9ACZ8jZuTpKshpEZPeluG_iFiTXkzYmfMKwetD0ybh1sc4d7d6hFDGRyPnd-/exec";

// Lead context sent with every form: page, ad source (UTM / gclid, kept for the visit) and device.
(function () {
  try {
    var q = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid"].forEach(function (k) {
      if (q.get(k)) sessionStorage.setItem("eduooz_" + k, q.get(k));
    });
    if (!sessionStorage.getItem("eduooz_landing")) sessionStorage.setItem("eduooz_landing", location.href);
  } catch (e) {}
})();
function leadContext() {
  var c = { page: location.href, device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Mobile" : "Desktop" };
  try {
    ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid", "landing"].forEach(function (k) {
      var v = sessionStorage.getItem("eduooz_" + k);
      if (v) c[k] = v;
    });
    if (!c.utm_source && c.gclid) c.utm_source = "google-ads";
    if (!c.utm_source && document.referrer && document.referrer.indexOf(location.host) < 0) c.utm_source = new URL(document.referrer).hostname;
  } catch (e) {}
  return c;
}

// Google Ads conversion: "Submit lead form" (AW-11349023827).
// Fired once, only after a form has been sent successfully.
function reportLeadConversion() {
  if (typeof gtag !== "function") return;
  gtag("event", "conversion", {
    send_to: "AW-11349023827/uQHSCO77nfAcENO40aMq",
    value: 1.0,
    currency: "INR"
  });
}


// CONTACT FORM
const contactForm =
  document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const button =
      contactForm.querySelector('button[type="submit"]');

    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "Sending...";

    const data = {
      formType: "contact",
      name: contactForm.elements["name"].value.trim(),
      email: contactForm.elements["email"].value.trim(),
      phone: contactForm.elements["phone"].value.trim(),
      state:contactForm.elements["state"].value.trim(),
      subject: contactForm.elements["subject"].value.trim(),
      message: contactForm.elements["message"].value.trim()
    };
    Object.assign(data, leadContext());

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
      });

      reportLeadConversion();
      alert("Message sent successfully!");
      contactForm.reset();

    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");

    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });
}


// ALL LEAD / ENQUIRY FORMS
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
  Object.assign(data, leadContext());

  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(data)
    });

    reportLeadConversion();
    alert("Enquiry submitted successfully!");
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