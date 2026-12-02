# Couple portrait photos

This folder contains the two optional portrait photos used in the "Meet the Couple" section.

Use these exact filenames:

- `albert.jpg` — Albert's portrait
- `novia.jpg` — Novia's portrait

You can replace either file later with a new photo using the same filename. No HTML, JavaScript, CSS, or scene configuration changes are needed.

Recommended photo: clear head-and-shoulders portrait, preferably at least 900 × 900 pixels. The website crops it into a circle with `object-fit: cover`, so keep the face near the centre and leave a little space around the head.

Until the files are added, the page shows a simple initial placeholder instead of a broken-image icon.

Keep the file names and letter case exactly as written because GitHub Pages is case-sensitive.


## Adjust the visible crop (without editing the photo)

Each portrait has its own `objectPosition` setting in `data/scenes.js`:

- `"50% 0%"` — align to the top (shows more of the top of the photo).
- `"50% 50%"` — centre the crop.
- `"50% 100%"` — align to the bottom.
- The first number moves the crop left/right; the second moves it up/down.

For small adjustments, change the second number a little at a time, for example `"50% 12%"` or `"50% 20%"`. Albert and Novia can use different values. These settings do not edit or reduce the original image.


## Adjust portrait zoom (without editing the photo)

Beside each `objectPosition` line in `data/scenes.js`, there is a `zoom` setting:

- `zoom: 1.0` — normal size, no extra zoom.
- `zoom: 1.1` — 10% closer.
- `zoom: 1.2` — 20% closer.
- `zoom: 1.3` — 30% closer.

Use small changes such as 1.05 or 1.10. Albert and Novia can have different zoom values. Keep zoom at 1.0 or higher so the circular frame remains filled.
