/* Contact settings.
   endpoint: URL of the Google Apps Script web app in apps-script/Code.gs.
              It receives JSON sent as text/plain, which avoids a CORS preflight.
   email:    used for a mailto fallback when no endpoint is set.
   With both empty, the form opens a prefilled text message to the number on the page. */
window.KLDEV = {
  endpoint: "",
  email: "kevin@kldevstudio.com"
};
