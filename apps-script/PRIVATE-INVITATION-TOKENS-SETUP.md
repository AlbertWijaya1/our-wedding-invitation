# Short private guest invitation tokens

This update shortens each household's secret invitation token from 64 hexadecimal characters to 22 URL-safe Base64 characters while retaining approximately 122 bits of randomness.

## What stays the same

- The separate Guest Invitations spreadsheet stays private.
- The existing RSVP / Wedding Wishes / Gift Confirmation spreadsheet and Apps Script are not changed.
- The same Guest Invitations Apps Script web-app URL is retained.
- The website displays the personal invitation only after the token is verified.
- Existing 64-character tokens are temporarily accepted by the API during rollout so the current live site remains usable before the website branch is merged.

## 1. Update the Guest Invitations Apps Script

The guest-list spreadsheet is:

- Spreadsheet ID: `1_MXOfjtbHDG3bGqk4kswpPDZ7rB4SPN7pugLHt1EVyk`
- Sheet tab: `Sheet1`
- Column A: `Guest Name`
- Column B: `Link`
- Column C: `Invitation Token` (hidden)

1. Open the Guest Invitations spreadsheet.
2. Click **Extensions → Apps Script**.
3. In the existing project, open `Code.gs`.
4. Replace its contents with the complete code from [GuestInvitationTokens.gs](./GuestInvitationTokens.gs).
5. Click **Save**.

Do not create a new Apps Script project or a new web-app deployment.

## 2. Update the existing web-app deployment

1. In Apps Script, click **Deploy → Manage deployments**.
2. Select the existing **Private Wedding Invitation Token Verification** deployment (the one whose URL is already configured in the website).
3. Click the pencil **Edit** icon.
4. Under Version, choose **New version**.
5. Keep **Execute as: Me** and **Who has access: Anyone**.
6. Click **Deploy**.

Keep the same `/exec` URL. Do not create a new deployment URL.

The updated API accepts both the old 64-character tokens and the new 22-character tokens temporarily. This keeps existing live invitations working during the website test.

## 3. Test a new short token before merging the website

1. Return to the Guest Invitations spreadsheet.
2. Add a temporary test guest name in the next empty row of column A.
3. The existing `onEdit(e)` trigger should automatically generate a 22-character token in hidden column C and a link in column B.
4. Copy the generated link and replace only its website origin with the local test origin, for example:
   `http://localhost:8000/?invite=THE_22_CHARACTER_TOKEN`
5. Open the local website on the short-token feature branch.
6. Confirm the valid token opens the correct guest invitation.
7. Change one character in the token (keep it 22 characters) and confirm the page displays **Invitation Not Found**.

Tokens are case-sensitive and use URL-safe characters: letters, digits, underscore (`_`) and hyphen (`-`). Do not convert them to lowercase.

After this test passes, merge the website branch into `main`.

## 4. Regenerate the guest links after the website merge

After the short-token website is live:

1. Delete the temporary test guest row if it is not a real invitee.
2. In the Guest Invitations Apps Script editor, select `setupInvitationTokens`.
3. Click **Run** and approve permissions if Google asks.

The setup function preserves existing valid 22-character tokens and automatically replaces old 64-character tokens. It preserves guest names and row positions, hides column C, and refreshes the links in column B.

This revokes the old test links. Distribute only the refreshed links from column B.

## 5. Final live checks

- A refreshed link opens the correct personalized invitation.
- A token with one changed character displays **Invitation Not Found**.
- Old 64-character test links no longer work after regeneration.
- A legacy name-based `?to=Guest Name` URL is rejected by the website.
- RSVP, Gift Confirmation and Wedding Wishes still work after a valid invitation is opened.

## Security note

A secret invitation URL is a bearer link: anyone who receives the complete valid link can forward it. The token prevents guests from changing the displayed name by editing the URL, but it does not prevent forwarding. Preventing forwarding requires an additional identity check, such as an SMS code.
