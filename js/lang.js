/* Runs in the head of the English pages: sends Spanish readers to the same page under /es/.
   An explicit choice wins over the browser language, and Spanish pages never redirect. */
(() => {
  "use strict";
  if (document.documentElement.lang !== "en") return;
  let saved = null;
  try { saved = localStorage.getItem("kldev-lang"); } catch { /* storage unavailable */ }
  const fromSpanish = document.referrer.startsWith(`${location.origin}/es/`);
  const prefersSpanish = (navigator.language || "").toLowerCase().startsWith("es");
  if (saved === "es" || (saved !== "en" && prefersSpanish && !fromSpanish)) {
    location.replace(`/es${location.pathname}${location.search}${location.hash}`);
  }
})();
