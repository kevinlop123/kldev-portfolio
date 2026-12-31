/**
 * KLdevStudio contact form receiver (Google Apps Script web app).
 *
 * Receives the JSON the site sends, emails it to the account that owns this
 * script, and sends a short confirmation to the visitor when they left an email.
 * No addresses or secrets live in this file.
 */

const MAX_PER_CONTACT = 3;     // messages allowed per window from the same email or phone
const MAX_PER_WINDOW = 40;     // messages allowed per window from everyone, protects the mail quota
const WINDOW_SECONDS = 600;    // 10 minutes
const LIMITS = { name: 120, contact: 160, message: 4000, service: 80, services: 12 };

function doPost(e) {
  try {
    const data = parse_(e);
    if (!data) return reply_({ ok: false, error: "invalid" });
    if (data.trap) return reply_({ ok: true }); // spam bot: drop it without a hint
    if (tooMany_(data.contact)) return reply_({ ok: false, error: "rate" });

    const owner = Session.getEffectiveUser().getEmail();
    const isEmail = isEmail_(data.contact);
    const es = data.language === "es";

    const lines = [
      "Name: " + data.name,
      "Contact: " + data.contact,
      "Language: " + (es ? "Spanish" : "English"),
      "Services: " + (data.services.length ? data.services.join(", ") : "none picked"),
      "",
      data.message || "(no message)"
    ];

    const options = { name: "KLdevStudio website" };
    if (isEmail) options.replyTo = data.contact;
    MailApp.sendEmail(owner, "New project message from " + data.name, lines.join("\n"), options);

    if (isEmail) {
      const subject = es ? "Recibí tu mensaje" : "I got your message";
      const body = es
        ? "Hola " + data.name + ",\n\nRecibí tu mensaje y te respondo pronto con los siguientes pasos.\n\nKevin López\nKLdevStudio"
        : "Hi " + data.name + ",\n\nI got your message and will reply soon with next steps.\n\nKevin López\nKLdevStudio";
      // The message already reached the owner, so a failed confirmation is not an error for the visitor.
      try {
        MailApp.sendEmail(data.contact, subject, body, { name: "Kevin López | KLdevStudio", replyTo: owner });
      } catch (err) {
        console.error("Confirmation not sent", err);
      }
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
      : [],
    trap: text(raw.company, 80) !== ""
  };
  if (!data.name || !(isEmail_(data.contact) || isPhone_(data.contact))) return null;
  if (!data.message && !data.services.length) return null;
  return data;
}

function isEmail_(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPhone_(value) {
  const digits = value.replace(/\D/g, "").length;
  return /^[\d\s()+.\-]+$/.test(value) && digits >= 7 && digits <= 15;
}

/** Counts messages in fixed windows, so blocked retries never extend the wait. */
function tooMany_(contact) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const slot = Math.floor(Date.now() / (WINDOW_SECONDS * 1000));
    const who = isEmail_(contact) ? contact.toLowerCase() : contact.replace(/\D/g, "");
    const contactKey = "c:" + slot + ":" + who;
    const totalKey = "all:" + slot;
    const fromContact = Number(cache.get(contactKey) || 0);
    const total = Number(cache.get(totalKey) || 0);
    if (fromContact >= MAX_PER_CONTACT || total >= MAX_PER_WINDOW) return true;
    cache.put(contactKey, String(fromContact + 1), WINDOW_SECONDS);
    cache.put(totalKey, String(total + 1), WINDOW_SECONDS);
    return false;
  } finally {
    lock.releaseLock();
  }
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
