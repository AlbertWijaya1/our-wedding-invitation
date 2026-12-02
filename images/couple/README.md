# Couple portrait photos

This folder contains the two optional portrait photos used in the "Meet the Couple" section.

Use these exact filenames:

- `albert.jpg` — Albert's portrait
- `novia.jpg` — Novia's portrait

You can replace either file later with a new photo using the same filename. No HTML, JavaScript, CSS, or scene configuration changes are needed.

Recommended photo: clear head-and-shoulders portrait, preferably at least 900 × 900 pixels. The website crops it into a circle with `object-fit: cover`, so keep the face near the centre and leave a little space around the head.

Until the files are added, the page shows a simple initial placeholder instead of a broken-image icon.

Keep the file names and letter case exactly as written because GitHub Pages is case-sensitive.


## The only three photo controls

Each person has exactly three settings in `data/scenes.js`:

- `moveX: 0` — move left/right. Negative numbers move left; positive numbers move right.
- `moveY: 0` — move up/down. Negative numbers move up; positive numbers move down.
- `zoom: 1.0` — photo size. `1.0` is normal, `1.2` is 20% closer, and `1.5` is 50% closer.

Example:

```js
moveX: -8,
moveY: -12,
zoom: 1.3
```

The movement values are percentages of the photo frame. Use small changes such as 5 or 10. When zoom is 1.0, moving too far can reveal an empty edge; a little zoom gives the photo room to move while keeping the circle filled.

Albert and Novia have separate values. You only need to change these three numbers; do not edit CSS or HTML.


### Why the photo now stays inside the circle

The website sizes the original photo to cover the circular window, then positions its centre using `moveX` and `moveY`. It automatically adds only the minimum extra zoom needed to avoid showing an empty edge while the photo is moved. The three settings remain the only ones you need to edit.
