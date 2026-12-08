/**
 * Albert & Novia — Wedding Wishes API
 *
 * Updated source for the EXISTING Wedding Wishes web-app deployment.
 * It writes to a private Google Sheet tab named "Wedding Wishes".
 *
 * Required setup:
 * Keep the existing SPREADSHEET_ID from your current Apps Script project.
 * Update the existing deployment; do not create a new Web App URL.
 *
 * Publicly returned fields are only guest name, wish text and timestamp.
 * The spreadsheet itself remains private.
 */

const SPREADSHEET_ID = "PASTE_YOUR_GOOGLE_SHEET_ID_HERE";
const WISHES_SHEET_NAME = "Wedding Wishes";
const WISHES_HEADERS = ["Timestamp", "Guest Name", "Wish", "Visibility"];
const MAX_WISHES_TO_DISPLAY = 50;
const MAX_NAME_LENGTH = 80;
const MAX_WISH_LENGTH = 500;


/**
 * Resolve a submitted invitation token against the private Guest Invitations sheet.
 * Never trust a guest name supplied by the browser.
 */
const PRIVATE_INVITATION_LOOKUP_SPREADSHEET_ID = "1_MXOfjtbHDG3bGqk4kswpPDZ7rB4SPN7pugLHt1EVyk";
const PRIVATE_INVITATION_LOOKUP_SHEET_NAME = "Sheet1";

function authorizePrivateInvitationLookup() {
  const spreadsheet = SpreadsheetApp.openById(PRIVATE_INVITATION_LOOKUP_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(PRIVATE_INVITATION_LOOKUP_SHEET_NAME);
  if (!sheet) throw new Error('The private Guest Invitations sheet tab "Sheet1" was not found.');
  Logger.log("Private invitation lookup access is authorized.");
}

function resolveVerifiedInvitationGuestName_(rawToken) {
  const token = String(rawToken || "").trim();
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return "";

  const spreadsheet = SpreadsheetApp.openById(PRIVATE_INVITATION_LOOKUP_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(PRIVATE_INVITATION_LOOKUP_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return "";

  const tokenCell = sheet
    .getRange(2, 3, sheet.getLastRow() - 1, 1)
    .createTextFinder(token)
    .matchCase(true)
    .matchEntireCell(true)
    .findNext();

  if (!tokenCell) return "";

  return String(
    sheet.getRange(tokenCell.getRow(), 1).getDisplayValue() || ""
  )
    .replace(/[\\u0000-\\u001F\\u007F]/g, "")
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

function doGet(e) {
  const callback = String((e && e.parameter && e.parameter.callback) || "");
  const action = String((e && e.parameter && e.parameter.action) || "list");

  if (action !== "list") {
    return jsonOutput_({ ok: false, error: "Unsupported action." });
  }

  try {
    const wishes = getPublishedWishes_();
    const payload = { ok: true, wishes: wishes };

    // The invitation page uses one fixed JSONP callback to read public wishes
    // without making the Google Sheet public or requiring browser CORS access.
    if (callback === "window.weddingWishesCallback") {
      const script = "window.weddingWishesCallback(" + safeJson_(payload) + ");";
      return ContentService
        .createTextOutput(script)
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    return jsonOutput_(payload);
  } catch (error) {
    const payload = { ok: false, error: "Unable to load wedding wishes." };

    if (callback === "window.weddingWishesCallback") {
      return ContentService
        .createTextOutput("window.weddingWishesCallback(" + safeJson_(payload) + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    return jsonOutput_(payload);
  }
}

function doPost(e) {
  try {
    const parameters = (e && e.parameter) || {};
    const action = String(parameters.action || "");

    if (action === "gift") {
      return handleGiftConfirmation_(parameters);
    }

    if (action !== "add") {
      return htmlOutput_("This request could not be processed.");
    }

    // Honeypot: bots often fill hidden fields; silently ignore those entries.
    if (String(parameters.website || "").trim() !== "") {
      return htmlOutput_("Thank you for sharing your wish.");
    }

    const name = resolveVerifiedInvitationGuestName_(parameters.invitationToken);
    const message = cleanMessage_(parameters.message);

    if (!name) {
      return htmlOutput_("Your invitation could not be verified. Please reopen your personal invitation link and try again.");
    }

    if (!message) {
      return htmlOutput_("Please provide your name and a wish.");
    }

    if (name.length > MAX_NAME_LENGTH || message.length > MAX_WISH_LENGTH) {
      return htmlOutput_("Your wish is longer than the allowed limit.");
    }

    const cache = CacheService.getScriptCache();
    const duplicateKey = "wish_" + Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        name.toLowerCase() + "|" + message
      )
    ).slice(0, 80);

    if (cache.get(duplicateKey)) {
      return htmlOutput_("Thank you. This wish has already been received.");
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    try {
      const sheet = getWishesSheet_();
      sheet.appendRow([new Date(), name, message, "PUBLISHED"]);
      SpreadsheetApp.flush();
      cache.put(duplicateKey, "1", 30);
    } finally {
      lock.releaseLock();
    }

    return htmlOutput_("Thank you. Your wish has been saved.");
  } catch (error) {
    console.error(error);
    return htmlOutput_("Sorry, we could not save your wish. Please try again.");
  }
}

/**
 * Gift confirmations are stored privately in a separate tab of the same spreadsheet.
 * They are never returned by the public Wedding Wishes list endpoint.
 */
const GIFT_CONFIRMATIONS_SHEET_NAME = "Gift Confirmations";
const GIFT_CONFIRMATIONS_HEADERS = ["Submitted At", "Guest Name", "Gift Type", "Shipment Destination", "Amount (IDR)", "Additional Notes"];

function handleGiftConfirmation_(parameters) {
  if (String(parameters.website || "").trim() !== "") {
    return giftResultOutput_(true, "Thank you.");
  }

  const name = resolveVerifiedInvitationGuestName_(parameters.invitationToken);
  const giftType = String(parameters.giftType || "").trim();
  const amountText = String(parameters.amount || "").trim();
  const deliveryDetails = String(parameters.deliveryDetails || "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, 180);

  if (!name || (giftType !== "Bank transfer" && giftType !== "Physical gift")) {
    return giftResultOutput_(false, "Please check the required details.");
  }

  let amount = "";
  if (giftType === "Bank transfer") {
    amount = Number(amountText);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
      return giftResultOutput_(false, "Please enter a valid transfer amount.");
    }
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(GIFT_CONFIRMATIONS_SHEET_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(GIFT_CONFIRMATIONS_SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(GIFT_CONFIRMATIONS_HEADERS);
      sheet.setFrozenRows(1);
    }
    // Preserve the existing six-column Gift Confirmations layout and all existing rows.
    // Optional courier/tracking details are saved in Shipment Destination.
    sheet.appendRow([new Date(), name, giftType, deliveryDetails, amount, ""]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  return giftResultOutput_(true, "Thank you. Your confirmation has been recorded.");
}

function giftResultOutput_(ok, message) {
  const payload = JSON.stringify({
    type: "wedding-gift-confirmation",
    ok: Boolean(ok),
    message: String(message || "")
  }).replace(/</g, "\\u003c");
  return HtmlService
    .createHtmlOutput(
      "<!doctype html><html><head><meta name='viewport' content='width=device-width, initial-scale=1'></head>" +
      "<body><p>" + String(message || "Thank you.") + "</p>" +
      "<script>window.top.postMessage(" + payload + ", '*');</script></body></html>"
    )
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getWishesSheet_() {
  if (!SPREADSHEET_ID || SPREADSHEET_ID === "PASTE_YOUR_GOOGLE_SHEET_ID_HERE") {
    throw new Error("Set SPREADSHEET_ID in WeddingWishes.gs before deploying.");
  }

  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(WISHES_SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(WISHES_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(WISHES_HEADERS);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function getPublishedWishes_() {
  const sheet = getWishesSheet_();
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) return [];

  const firstRow = Math.max(2, lastRow - MAX_WISHES_TO_DISPLAY + 1);
  const values = sheet
    .getRange(firstRow, 1, lastRow - firstRow + 1, 4)
    .getValues();

  return values
    .filter(function (row) {
      return String(row[3] || "").trim().toUpperCase() === "PUBLISHED";
    })
    .map(function (row) {
      const timestamp = row[0] instanceof Date
        ? row[0].toISOString()
        : new Date(row[0]).toISOString();

      return {
        timestamp: timestamp,
        name: String(row[1] || ""),
        message: String(row[2] || "")
      };
    })
    .reverse();
}

function cleanName_(value) {
  return String(value || "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

function cleanMessage_(value) {
  return String(value || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_WISH_LENGTH);
}

function safeJson_(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function jsonOutput_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function htmlOutput_(message) {
  const escaped = String(message || "Thank you.")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return HtmlService
    .createHtmlOutput(
      "<!doctype html><html><head><meta name='viewport' content='width=device-width, initial-scale=1'></head>" +
      "<body><p>" + escaped + "</p></body></html>"
    )
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
