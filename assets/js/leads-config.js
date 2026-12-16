/* One place for the Google Apps Script web-app URL that saves website leads to the
   "Eduooz Website – Eligibility Check Leads" sheet. Owned by eduoozwebsite@gmail.com. */
window.EDUOOZ_LEADS_URL = "https://script.google.com/macros/s/AKfycbwDrDVG9ACZ8jZuTpKshpEZPeluG_iFiTXkzYmfMKwetD0ybh1sc4d7d6hFDGRyPnd-/exec";

/* Keeps ad-click details (utm_*, gclid) from the landing link for the whole visit, so every form can send them. */
(function () {
  try {
    var q = new URLSearchParams(location.search), keep = {};
    ["utm_source", "utm_medium", "utm_campaign", "gclid"].forEach(function (k) { if (q.get(k)) keep[k] = q.get(k); });
    if (Object.keys(keep).length) sessionStorage.setItem("eduoozTrack", JSON.stringify(keep));
  } catch (e) {}
})();
window.eduoozTrack = function () {
  var t = {};
  try { t = JSON.parse(sessionStorage.getItem("eduoozTrack") || "{}"); } catch (e) {}
  if (/\.pages\.dev$/.test(location.hostname) && !t.utm_source) t.utm_source = "staging-site";
  t.device = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Mobile" : "Desktop";
  return t;
};

/* Google Analytics + Google Ads. The tag loads only on the real domain, so staging visits
   don't count. Add ?tagtest=1 to any page to load it anywhere for testing. */
window.EDUOOZ_ADS = {
  ID: "AW-11349023827",                                  // Nursing Google Ads account (404-866-6074)
  LEAD: {                                                // "Submit lead form" conversion per department
    NURSING: "AW-11349023827/uQHSCO77nfAcENO40aMq",
    PHARMACY: "",                                        // add the Pharmacy account's send_to here
    MLT: "",                                             // add the MLT account's send_to here
    DEFAULT: "AW-11349023827/uQHSCO77nfAcENO40aMq"      // used until a department has its own
  }
};
(function () {
  if (window.__eduoozTag) return;
  window.__eduoozTag = true;
  var on = /(^|\.)eduooz\.com$/.test(location.hostname) || /[?&]tagtest=1/.test(location.search);
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", "G-M2NLEVGMLS");
    gtag("config", window.EDUOOZ_ADS.ID);
  }
  var extra = {};
  Object.keys(window.EDUOOZ_ADS.LEAD).forEach(function (k) {
    var id = (window.EDUOOZ_ADS.LEAD[k] || "").split("/")[0];
    if (id && id !== window.EDUOOZ_ADS.ID && !extra[id]) { extra[id] = 1; gtag("config", id); }
  });
  if (on && !document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=G-M2NLEVGMLS";
    document.head.appendChild(s);
  }
})();
/* Works out the department the same way the leads script does, then records one Ads conversion
   and a GA "generate_lead" event. */
window.eduoozConversion = function (d) {
  d = d || {};
  var dep = String(d.department || "").toUpperCase();
  if (!/^(NURSING|PHARMACY|MLT)$/.test(dep)) {
    var p = String(d.page || location.pathname).toLowerCase(), c = String(d.course || "").toLowerCase();
    dep = /\/courses\/nursing/.test(p) || /nurs|norcet|jphn/.test(c) ? "NURSING"
      : /\/courses\/pharmacy/.test(p) || /pharm|gpat|drug/.test(c) ? "PHARMACY"
      : /\/courses\/(mlt|lab-tech)/.test(p) || /^mlt|^lab|lab tech/.test(c) ? "MLT" : "GENERAL";
  }
  var L = window.EDUOOZ_ADS.LEAD, sendTo = L[dep] || L.DEFAULT;
  try {
    gtag("event", "generate_lead", { department: dep, form_type: d.formType || d.result || "enquiry" });
    if (sendTo) gtag("event", "conversion", { send_to: sendTo, value: 1.0, currency: "INR" });
  } catch (e) {}
  return { department: dep, send_to: sendTo };
};
