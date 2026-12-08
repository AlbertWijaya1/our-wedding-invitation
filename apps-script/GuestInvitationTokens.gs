/**
 * ALBERT & NOVIA — PRIVATE GUEST INVITATION TOKENS
 *
 * Install this code in Extensions > Apps Script from the PRIVATE
 * Guest Invitations spreadsheet (ID below).
 *
 * Sheet layout:
 *   A = Guest Name
 *   B = Personal Invitation Link (generated)
 *   C = Invitation Token (generated and hidden)
 *
 * Run setupInvitationTokens() once. After that, onEdit(e) automatically
 * generates a token and link whenever a guest name is entered in column A.
 *
 * Deploy as a Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * The public verify endpoint returns only a matching guest's display name.
 * It never returns the guest list or the token list.
 */

const INVITATION_SPREADSHEET_ID = "1_MXOfjtbHDG3bGqk4kswpPDZ7rB4SPN7pugLHt1EVyk";
const INVITATION_GUEST_SHEET_NAME = "Sheet1";
const INVITATION_SITE_BASE_URL = "https://albertwijaya1.github.io/our-wedding-invitation/";
const INVITATION_TOKEN_LENGTH = 22;
const INVITATION_JSONP_CALLBACK = "window.weddingInvitationVerifyCallback";

const INVITATION_NAME_COLUMN = 1;
const INVITATION_LINK_COLUMN = 2;
const INVITATION_TOKEN_COLUMN = 3;

/**
 * Run once manually from the Apps Script editor.
 * Creates the hidden token column, generates missing tokens,
 * and replaces the old name-based links with token-based links.
 */
function setupInvitationTokens() {
  const sheet = getInvitationGuestSheet_();
  const lastRow = sheet.getLastRow();

  if (String(sheet.getRange(1, INVITATION_NAME_COLUMN).getDisplayValue()).trim() !== "Guest Name") {
    throw new Error('Cell A1 must contain the heading "Guest Name".');
  }

  sheet.getRange(1, INVITATION_LINK_COLUMN).setValue("Link");
  sheet.getRange(1, INVITATION_TOKEN_COLUMN).setValue("Invitation Token");
  sheet.getRange(1, 1, 1, 3)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");

  if (lastRow >= 2) {
    updateInvitationRows_(sheet, 2, lastRow);
  }

  sheet.hideColumns(INVITATION_TOKEN_COLUMN);
  SpreadsheetApp.flush();
  console.log("Invitation tokens and token-based links are ready.");
}

/**
 * Simple spreadsheet trigger. New or edited guest names in column A
 * automatically receive a token and a matching invitation link.
 */
function onEdit(e) {
  if (!e || !e.range) return;

  const sheet = e.range.getSheet();
  if (sheet.getName() !== INVITATION_GUEST_SHEET_NAME) return;

  const firstColumn = e.range.getColumn();
  const lastColumn = e.range.getLastColumn();
  if (firstColumn > INVITATION_NAME_COLUMN || lastColumn < INVITATION_NAME_COLUMN) return;

  const startRow = Math.max(2, e.range.getRow());
  const endRow = e.range.getLastRow();
  if (endRow < startRow) return;

  updateInvitationRows_(sheet, startRow, endRow);
  sheet.hideColumns(INVITATION_TOKEN_COLUMN);
  SpreadsheetApp.flush();
}

/**
 * Public endpoint called by the wedding website using JSONP.
 * Example:
 *   ?action=verify&token=...&callback=window.weddingInvitationVerifyCallback
 */
function doGet(e) {
  const parameters = (e && e.parameter) || {};
  const action = String(parameters.action || "");
  const token = String(parameters.token || "").trim();
  const callback = String(parameters.callback || "");

  let payload = { valid: false };

  // Keep existing 64-character hex links working during the migration.
  // New guest links use the shorter 22-character Base64URL format.
  const isCurrentToken = new RegExp("^[A-Za-z0-9_-]{" + INVITATION_TOKEN_LENGTH + "}$").test(token);
  const isLegacyToken = /^[a-f0-9]{64}$/.test(token);

  if (action === "verify" && (isCurrentToken || isLegacyToken)) {
    try {
      const guestName = findGuestNameByToken_(token);
      if (guestName) {
        payload = {
          valid: true,
          guestName: guestName
        };
      }
    } catch (error) {
      console.error("Invitation token verification failed:", error);
      // Deliberately return the same public response as an invalid token.
      payload = { valid: false };
    }
  }

  if (callback === INVITATION_JSONP_CALLBACK) {
    return ContentService
      .createTextOutput(INVITATION_JSONP_CALLBACK + "(" + safeInvitationJson_(payload) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(safeInvitationJson_(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Creates new tokens only when required. Existing valid tokens are preserved.
 * Clearing a guest name revokes that row's token and link.
 */
function updateInvitationRows_(sheet, startRow, endRow) {
  const rowCount = endRow - startRow + 1;
  const names = sheet.getRange(startRow, INVITATION_NAME_COLUMN, rowCount, 1).getDisplayValues();
  const tokenRange = sheet.getRange(startRow, INVITATION_TOKEN_COLUMN, rowCount, 1);
  const existingTokens = tokenRange.getDisplayValues();

  const tokenValues = names.map(function (row, index) {
    const guestName = String(row[0] || "").trim();
    if (!guestName) return [""];

    const currentToken = String(existingTokens[index][0] || "").trim();
    if (new RegExp("^[A-Za-z0-9_-]{" + INVITATION_TOKEN_LENGTH + "}$").test(currentToken)) {
      return [currentToken];
    }

    return [createInvitationToken_()];
  });

  tokenRange.setNumberFormat("@");
  tokenRange.setValues(tokenValues);

  const formulas = names.map(function (row, index) {
    const rowNumber = startRow + index;
    if (!String(row[0] || "").trim()) return [""];
    return [
      '=IF(OR(A' + rowNumber + '="",C' + rowNumber + '=""),"","' +
      INVITATION_SITE_BASE_URL + '?invite="&C' + rowNumber + ')'
    ];
  });

  sheet.getRange(startRow, INVITATION_LINK_COLUMN, rowCount, 1).setFormulas(formulas);
}

/**
 * Two UUIDs provide a long, unpredictable 64-character hexadecimal bearer token.
 */
function createInvitationToken_() {
  // A UUID v4 carries about 122 bits of randomness. Encode its 16 bytes
  // as unpadded Base64URL to produce a compact, URL-safe 22-character token.
  const uuidHex = Utilities.getUuid().replace(/-/g, "");
  const bytes = [];

  for (let index = 0; index < uuidHex.length; index += 2) {
    bytes.push(parseInt(uuidHex.slice(index, index + 2), 16));
  }

  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/g, "");
}

function findGuestNameByToken_(token) {
  const sheet = getInvitationGuestSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return "";

  const tokenRange = sheet.getRange(2, INVITATION_TOKEN_COLUMN, lastRow - 1, 1);
  const tokenCell = tokenRange
    .createTextFinder(token)
    .matchCase(true)
    .matchEntireCell(true)
    .findNext();

  if (!tokenCell) return "";

  const guestName = String(
    sheet.getRange(tokenCell.getRow(), INVITATION_NAME_COLUMN).getDisplayValue() || ""
  ).trim();

  return guestName.slice(0, 80);
}

function getInvitationGuestSheet_() {
  const spreadsheet = SpreadsheetApp.openById(INVITATION_SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(INVITATION_GUEST_SHEET_NAME);
  if (!sheet) {
    throw new Error('Could not find the guest list tab "' + INVITATION_GUEST_SHEET_NAME + '".');
  }
  return sheet;
}

function safeInvitationJson_(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
