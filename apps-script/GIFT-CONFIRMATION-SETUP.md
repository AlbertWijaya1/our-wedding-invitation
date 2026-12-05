# Wedding Gift Confirmation setup

This feature reuses the existing Wedding Wishes Apps Script web app URL and the same private Google spreadsheet. It writes submissions to a separate tab named **Gift Confirmations**. Gift confirmations are never included in the public Wedding Wishes feed.

## Important: update the existing deployed Apps Script

The website form uses the same `/exec` URL already configured for Wedding Wishes. The Apps Script must be updated and redeployed before the gift form can save submissions.

1. Open the Google Apps Script project that currently serves the Wedding Wishes URL.
2. Open its existing `Code.gs` (or the file containing the Wedding Wishes API).
3. Before replacing anything, note the current value of `SPREADSHEET_ID`. Keep that exact spreadsheet ID. Do not use the placeholder value from this repository.
4. Copy the complete updated contents of [WeddingWishes.gs](./WeddingWishes.gs) into that existing Apps Script project. If you keep multiple script files, make sure there is only one definition of `doGet`, `doPost`, and `SPREADSHEET_ID`.
5. Confirm `SPREADSHEET_ID` still contains the ID of the existing private RSVP/Wedding Wishes spreadsheet.
6. Click **Deploy → Manage deployments**.
7. Edit the existing Web app deployment (pencil icon), choose **New version**, and click **Deploy**. Keep the same Web app URL and permissions (execute as you; access available to anyone).
8. The website already posts to that existing URL. No new URL needs to be added to the website.

## What guests submit

- Guest name (pre-filled and locked when the invitation link contains `?to=Guest Name`)
- Gift type: **Bank transfer** or **Physical gift / delivery**
- Amount in IDR (required for bank transfer; hidden for physical gifts)
- Optional courier / tracking details for physical gifts

## Spreadsheet tab

The first successful submission automatically creates **Gift Confirmations** with these columns:

`Timestamp | Guest Name | Gift Type | Amount (IDR) | Delivery Details | Status`

The Status is `REPORTED`: it means the guest submitted a confirmation. It does not mean the transfer or parcel has been independently verified. Keep the spreadsheet private.

## Test safely

After redeploying the Apps Script, test from the local invitation with a clearly identifiable test guest and a small test amount. Confirm a row appears in **Gift Confirmations** and that the existing Wedding Wishes list still loads. Remove the test row afterwards. Do not use a real guest submission as the first test.
