/**
 * ALBERT & NOVIA — SECURE RSVP SUBMISSION HANDLER
 *
 * Replace the existing rsvpDoGet(), rsvpDoPost(), and responsePage()
 * implementations in the existing RSVP Apps Script project with these.
 *
 * Keep any existing doGet(e)/doPost(e) dispatcher functions unchanged.
 * The dispatcher should continue routing RSVP POST requests to rsvpDoPost(e).
 *
 * The official guest name is looked up from the private Guest Invitations sheet.
 * A browser-supplied guestName is never trusted for storage.
 */

const SHEET_NAME = "RSVP Responses";
const RSVP_PRIVATE_INVITATION_SPREADSHEET_ID = "1_MXOfjtbHDG3bGqk4kswpPDZ7rB4SPN7pugLHt1EVyk";
const RSVP_PRIVATE_INVITATION_SHEET_NAME = "Sheet1";

function authorizeRsvpPrivateInvitationLookup() {
  const spreadsheet = SpreadsheetApp.openById(RSVP_PRIVATE_INVITATION_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(RSVP_PRIVATE_INVITATION_SHEET_NAME);
  if (!sheet) {
    throw new Error('The private Guest Invitations sheet tab "Sheet1" was not found.');
  }
  Logger.log("Private invitation lookup access is authorized.");
}

function resolveRsvpGuestNameByToken_(rawToken) {
  const token = String(rawToken || "").trim();
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return "";

  const spreadsheet = SpreadsheetApp.openById(RSVP_PRIVATE_INVITATION_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(RSVP_PRIVATE_INVITATION_SHEET_NAME);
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
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, 80);
}

function rsvpDoGet() {
  return HtmlService.createHtmlOutput(
    "Albert & Novia RSVP service is running."
  );
}

function rsvpDoPost(e) {
  try {
    const data = (e && e.parameter) ? e.parameter : {};
    const mobileNumber = String(data.mobileNumber || "").trim();
    const attendance = String(data.attendance || "").trim();
    const honeypot = String(data.website || "").trim();
    const requestId = String(data.requestId || "");

    // Quietly ignore automated bot submissions.
    if (honeypot) return responsePage("success", "", requestId);

    // Resolve the official guest name from the private token column.
    // Ignore data.guestName, which can be modified in the browser.
    const guestName = resolveRsvpGuestNameByToken_(data.invitationToken);
    if (!guestName) {
      return responsePage(
        "error",
        "We couldn't verify your invitation. Please reopen your personal invitation link and try again.",
        requestId
      );
    }

    const validPhone = /^[0-9+()\-\s]{7,25}$/.test(mobileNumber);
    const validAttendance = ["Attending", "Unable to Attend"].includes(attendance);

    if (!validPhone || !validAttendance) {
      return responsePage(
        "error",
        "Please check your mobile number and attendance selection.",
        requestId
      );
    }

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) {
      return responsePage("error", "The RSVP spreadsheet could not be found.", requestId);
    }

    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      return responsePage(
        "error",
        'The sheet tab "RSVP Responses" could not be found.',
        requestId
      );
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      // Preserve the existing four-column RSVP response layout.
      sheet.appendRow([new Date(), guestName, mobileNumber, attendance]);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    return responsePage("success", "", requestId);
  } catch (error) {
    console.error(error);
    return responsePage(
      "error",
      "Google could not save your RSVP. Please try again in a moment.",
      String((e && e.parameter && e.parameter.requestId) || "")
    );
  }
}

function responsePage(status, message, requestId) {
  const safeStatus = status === "success" ? "success" : "error";
  const safeMessage = JSON.stringify(
    message || (safeStatus === "success" ? "Saved" : "Not saved")
  );
  const safeRequestId = JSON.stringify(String(requestId || ""));

  const html =
    "<!doctype html><html><head><meta charset='utf-8'><title>RSVP response</title></head><body>" +
    "<script>window.top.postMessage({" +
    "type:'wedding-rsvp-result'," +
    "status:" + JSON.stringify(safeStatus) + "," +
    "message:" + safeMessage + "," +
    "requestId:" + safeRequestId +
    "}, '*');</script>You may close this window.</body></html>";

  return HtmlService.createHtmlOutput(html)
    .setTitle("Wedding RSVP")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
