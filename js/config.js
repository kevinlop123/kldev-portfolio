/* Contact settings.
   endpoint: URL of the Google Apps Script web app in apps-script/Code.gs.
              It receives JSON sent as text/plain, which avoids a CORS preflight.
   email:    used for a mailto fallback when no endpoint is set.
   With both empty, the form opens a prefilled text message to the number on the page. */
window.KLDEV = {
  endpoint: "https://script.google.com/a/macros/kldevstudio.com/s/AKfycbyhx5jEQ-xcTJGH7jk2epbkBOzagygZlpcJmowZwHWwL6Ep-mUzDy0c-PlXuHi1KCfz/exec",
  email: "kevin@kldevstudio.com"
};
