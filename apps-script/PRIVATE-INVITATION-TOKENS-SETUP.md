# Private guest invitation tokens

This setup changes guest links from editable name-based URLs to short, random 22-character invitation tokens.

## Important

- The guest-list Google Sheet stays private.
- The existing RSVP / Wedding Wishes / Gift Confirmation spreadsheet and Apps Script are not changed.
- The website will show the invitation only after the token is validated by the guest-list Apps Script web app.
- A valid link is a bearer invitation: guests can still forward their full link. Preventing forwarding requires another verification step such as an SMS code.

## 1. Prepare the separate Guest Invitations spreadsheet

The supplied spreadsheet is configured in the script as:

- Spreadsheet ID: `1_MXOfjtbHDG3bGqk4kswpPDZ7rB4SPN7pugLHt1EVyk`
- Sheet tab: `Sheet1`
- Column A: `Guest Name`
- Column B: `Link`
- Column C: `Invitation Token` (created and hidden by setup)

Keep the spreadsheet's normal sharing settings private.

## 2. Add the Apps Script

1. Open the Guest Invitations spreadsheet.
2. Click **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with the complete contents of `apps-script/GuestInvitationTokens.gs` from this branch, then Save.
4. Save.
5. In the function selector, choose `setupInvitationTokens` and click **Run**.
6. Approve the requested Google permissions.

This creates one stable token per non-empty guest name, hides column C, and rewrites column B to use `?invite=TOKEN`. The `onEdit` trigger automatically adds tokens and links when new names are entered in column A.

Re-running setup preserves existing valid 22-character tokens. Existing 64-character test tokens are automatically replaced when setup is run after updating the code.

## 3. Update the existing verification deployment

1. In Apps Script, click **Deploy → Manage deployments**.
2. Select the existing private invitation web-app deployment and click **Edit** (pencil).
3. For Version, choose **New version**.
4. Keep Execute as **Me** and Who has access **Anyone**.
5. Click **Deploy**. Keep the same `/exec` URL already configured in the website.

For the first test, do NOT run `setupInvitationTokens()` yet. Add a temporary test guest in the next empty row of column A; the `onEdit` trigger will generate a 22-character token and link for that row. The deployed API temporarily accepts both existing 64-character links and new 22-character links, so the current live website remains usable during testing.

After the website feature branch has been tested and merged into `main`, run `setupInvitationTokens()` once. It preserves existing valid 22-character tokens and replaces all old 64-character test tokens with new 22-character tokens. Guest names and row positions are preserved. Remove the temporary test guest row before the final setup run if you do not intend to invite that guest.

## 4. Verification endpoint

1. In Apps Script, click **Deploy → New deployment**.
2. Select **Web app**.
3. Description: `Private Wedding Invitation Token Verification`.
4. Execute as: **Me**.
5. Who has access: **Anyone**.
6. Click **Deploy** and authorize if prompted.
7. Copy the Web app URL ending in `/exec`.

The endpoint only answers whether one submitted token is valid and, when valid, returns that guest's display name. It does not provide a list endpoint.

## 5. Connect the website

In `js/script.js` on this branch, replace:

```js
const INVITATION_VERIFY_API_URL = "PASTE_YOUR_GUEST_INVITATION_WEB_APP_URL_HERE";
```

with your copied Web app URL, keeping the URL inside the quotation marks. Save and commit the change on this branch.

Tokens are case-sensitive, 22 characters long, and use URL-safe Base64 characters (letters, digits, `_`, and `-`).

The website expects the Apps Script JSONP callback name `window.weddingInvitationVerifyCallback`.

## 6. Test before merging

- A link generated in column B should open the correct personalized invitation.
- Changing the token to a random 64-character value should show **Invitation Not Found**.
- Old links using `?to=Guest Name` should no longer work.
- Confirm that RSVP, Gift Confirmation, and Wedding Wishes continue to work after a valid token is accepted.

Do not distribute the refreshed links until the deployed endpoint and website branch have both been tested.
