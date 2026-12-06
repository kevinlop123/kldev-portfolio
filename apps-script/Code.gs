/**
 * KLdev contact form receiver (Google Apps Script web app).
 *
 * Receives the JSON the site sends, emails it to the account that owns this
 * script, and sends a short confirmation to the visitor when they left an email.
 * No addresses or secrets live in this file.
 */

const MAX_PER_WINDOW = 8;      // messages allowed per window
const WINDOW_SECONDS = 600;    // 10 minutes
const LIMITS = { name: 120, contact: 160, message: 4000, service: 80, services: 12 };

function doPost(e) {
  try {
    const data = parse_(e);
    if (!data) return reply_({ ok: false, error: "invalid" });
    if (tooMany_()) return reply_({ ok: false, error: "rate" });

    const owner = Session.getEffectiveUser().getEmail();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact);
    const es = data.language === "es";

    const lines = [
      "Name: " + data.name,
      "Contact: " + data.contact,
      "Language: " + (es ? "Spanish" : "English"),
      "Services: " + (data.services.length ? data.services.join(", ") : "none picked"),
      "",
      data.message || "(no message)"
    ];

    const options = { name: "KLdev website" };
    if (isEmail) options.replyTo = data.contact;
    MailApp.sendEmail(owner, "New project message from " + data.name, lines.join("\n"), options);

    if (isEmail) {
      const subject = es ? "Recibí tu mensaje" : "I got your message";
      const body = es
        ? "Hola " + data.name + ",\n\nRecibí tu mensaje y te respondo pronto con los siguientes pasos.\n\nKevin López\nKLdev"
        : "Hi " + data.name + ",\n\nI got your message and will reply soon with next steps.\n\nKevin López\nKLdev";
      MailApp.sendEmail(data.contact, subject, body, { name: "Kevin López | KLdev", replyTo: owner });
    }

    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: "server" });
  }
}

function parse_(e) {
  if (!e || !e.postData || !e.postData.contents) return null;
  let raw;
  try { raw = JSON.parse(e.postData.contents); } catch (_) { return null; }
  const text = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  const data = {
    name: text(raw.name, LIMITS.name),
    contact: text(raw.contact, LIMITS.contact),
    message: text(raw.message, LIMITS.message),
    language: raw.language === "es" ? "es" : "en",
    services: Array.isArray(raw.services)
      ? raw.services.slice(0, LIMITS.services).map((s) => text(s, LIMITS.service)).filter(Boolean)
      : []
  };
  if (!data.name || !data.contact) return null;
  if (!data.message && !data.services.length) return null;
  return data;
}

function tooMany_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const count = Number(cache.get("count") || 0) + 1;
    cache.put("count", String(count), WINDOW_SECONDS);
    return count > MAX_PER_WINDOW;
  } finally {
    lock.releaseLock();
  }
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
