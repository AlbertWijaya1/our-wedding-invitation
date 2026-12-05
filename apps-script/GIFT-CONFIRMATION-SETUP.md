# Wedding Gift Confirmation setup

This update adds Gift Confirmation to the existing Wedding Wishes web app. It does not create a new Apps Script project, spreadsheet, or Web App URL.

The existing private spreadsheet is reused. The existing Gift Confirmations tab must keep its current six columns and existing rows:

`Submitted At | Guest Name | Gift Type | Shipment Destination | Amount (IDR) | Additional Notes`

New website submissions use the same layout. Optional courier/tracking details are saved in Shipment Destination. The final Additional Notes column is left blank for website submissions. Gift confirmations are never included in the public Wedding Wishes feed.

## Before you edit Apps Script

1. Keep the existing Apps Script project and spreadsheet.
2. Make a backup copy of the current contents of all three script files.
3. Do not change or redeploy the separate RSVP Web App deployment.

## Update the existing Wedding Wishes deployment

1. In Apps Script, open **Albert & Novia Wedding Wishes**, the file containing the Wedding Wishes API.
2. Open the prepared `WeddingWishes.gs` file in this repository and copy all its contents.
3. Return to Apps Script. Click inside the Wedding Wishes code editor, press **Ctrl+A**, then **Ctrl+V** to replace its contents.\n4. In the pasted code, find `PASTE_YOUR_GOOGLE_SHEET_ID_HERE` and replace it with the exact spreadsheet ID from your existing Wedding Wishes file (the ID you provided earlier). Keep the quotation marks. Save.
5. The project also has `Code.gs` (RSVP) and a Gift System file. Back up both files first. Then delete those two old files from this Apps Script project (click the three dots beside each file name → **Delete**) so only the Wedding Wishes file defines `doGet()` and `doPost()`. This does not delete spreadsheet rows. The already-published RSVP deployment keeps running its previously deployed version; do not create or deploy a new RSVP version.
6. Click **Deploy → Manage deployments**.
7. Find the deployment whose URL matches the existing Wedding Wishes URL in `data/scenes.js`. Click its pencil icon.
8. For **Version**, choose **New version**, then click **Deploy**. Keep the same execution/access settings and use the same deployment. Do not choose **New deployment**.
9. Do not change either URL in `data/scenes.js`. RSVP remains separate, and Gift Confirmation already uses the Wedding Wishes URL.

## Test

1. Open the invitation website using a clearly labelled test guest name.
2. Submit a test Wedding Wish and confirm it appears in the public wishes list.
3. Submit a test Gift Confirmation with a test guest name and a small test amount. Do not make a real bank transfer.
4. Confirm a new row appears in Gift Confirmations and all old rows remain.
5. Confirm gift details do not appear in the public Wedding Wishes list.
6. Delete only the test rows after checking.

## Important

- The RSVP endpoint is a separate, already deployed version. Do not redeploy it.
- The gift form uses the current website values: **Bank transfer** and **Physical gift**.
- A gift submission is a guest report, not independent verification of receipt.
- If you cannot safely identify the duplicate entry-point functions, stop and send a screenshot rather than guessing.
