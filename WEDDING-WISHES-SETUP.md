# Set up the Wedding Wishes guestbook

This feature uses a separate Google Apps Script web app and a new tab in your existing **Albert & Novia wedding RSVP** Google Sheet.

**Important:** Create a new standalone Apps Script project. Do not replace the code in your existing RSVP Apps Script project; the RSVP form will continue using its current deployment.

## Part A — Copy your spreadsheet ID

1. Open your **Albert & Novia wedding RSVP** Google Sheet.
2. Look at its browser address. It looks like:

   \`https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit#gid=0\`

3. Copy only the long text between \`/d/\` and \`/edit\`. This is the spreadsheet ID.

You do not need to publish or share the spreadsheet publicly.

## Part B — Create a separate Apps Script project

1. Open [Google Apps Script](https://script.google.com/home/projects/create).
2. Create a new project named **Albert & Novia Wedding Wishes**.
3. Open the default \`Code.gs\` file.
4. Replace its contents with the code in this repository file:

   \`apps-script/WeddingWishes.gs\`

5. Near the top, find:

   \`const SPREADSHEET_ID = "PASTE_YOUR_GOOGLE_SHEET_ID_HERE";\`

6. Replace the placeholder with the spreadsheet ID you copied in Part A. Keep the quotation marks.
7. Click **Save**.

Do not add this code to your existing RSVP script project.

## Part C — Deploy the wishes web app

1. Click **Deploy** → **New deployment**.
2. Click the gear icon and select **Web app**.
3. Set **Execute as** to **Me**.
4. Set **Who has access** to **Anyone**.
5. Click **Deploy** and complete Google's authorization prompts.
6. Copy the Web app URL. It should end in \`/exec\`.

The first request automatically creates a new tab named **Wedding Wishes** in your spreadsheet, with these columns:

- Timestamp
- Guest Name
- Wish
- Visibility

Your spreadsheet remains private. The web app only returns rows whose Visibility is \`PUBLISHED\`.

## Part D — Connect the website

Send the new Web app URL to ChatGPT. It will be added to this setting in \`data/scenes.js\`:

\`\`\`js
wishes: {
  webAppUrl: "YOUR_WEB_APP_URL"
}
\`\`\`

Then the wishes form can be tested locally and merged after you approve it.

## How it works for guests

- The guest's name is prefilled from the invitation's \`?to=\` link.
- If the link contains a name, the name field is locked to that invitation name.
- Guests write a wish (maximum 500 characters) and tap **Send Your Wish**.
- The wish is saved with Visibility set to \`PUBLISHED\`.
- The newest 50 published wishes appear on the invitation page automatically.
- The guest name and wish are public on the website. Do not ask guests to enter private information in a wish.

The \`?to=\` name is a display name from the invitation link, not identity verification. A guest could edit their URL.

## Hide or remove a wish

Open the private **Wedding Wishes** tab. Change a row's Visibility from \`PUBLISHED\` to \`HIDDEN\` to remove it from the public page, or delete the row. Do not delete the header row.

## Notes

- RSVP uses its existing Apps Script URL and is not changed by this feature.
- Keep the spreadsheet private; only the Apps Script web app is public.
- The wishes page will show a setup message until the Web app URL is added to \`data/scenes.js\`.
