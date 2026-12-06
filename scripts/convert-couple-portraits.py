#!/usr/bin/env python3
"""Create fast-loading WebP copies of the two wedding profile portraits.

Run from the repository root:
    py -m pip install --user Pillow
    py scripts/convert-couple-portraits.py

Original JPEG files are kept as backups. The script writes:
    images/couple/albert.webp
    images/couple/novia.webp
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PHOTO_DIR = ROOT / "images" / "couple"
PHOTOS = ("albert", "novia")
MAX_EDGE = 1200
QUALITY = 83

def format_size(byte_count: int) -> str:
    return f"{byte_count / (1024 * 1024):.2f} MB" if byte_count >= 1024 * 1024 else f"{byte_count / 1024:.1f} KB"

def main() -> None:
    if not PHOTO_DIR.is_dir():
        raise SystemExit(f"Photo folder not found: {PHOTO_DIR}")

    for name in PHOTOS:
        source = PHOTO_DIR / f"{name}.jpg"
        target = PHOTO_DIR / f"{name}.webp"

        if not source.is_file():
            raise SystemExit(f"Original photo is missing: {source}")

        with Image.open(source) as opened:
            image = ImageOps.exif_transpose(opened)
            image.load()
            image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)

            if image.mode not in ("RGB", "RGBA"):
                image = image.convert("RGB")

            save_options = {
                "format": "WEBP",
                "quality": QUALITY,
                "method": 6,
            }
            icc_profile = opened.info.get("icc_profile")
            if icc_profile:
                save_options["icc_profile"] = icc_profile

            image.save(target, **save_options)

        old_size = source.stat().st_size
        new_size = target.stat().st_size
        reduction = (1 - new_size / old_size) * 100 if old_size else 0
        print(
            f"{source.name}: {format_size(old_size)} -> "
            f"{target.name}: {format_size(new_size)} "
            f"({reduction:.1f}% smaller)"
        )

    print("\nDone. Original JPG backups were not changed.")
    print("Add the two .webp files to GitHub Desktop and commit them on this branch.")

if __name__ == "__main__":
    main()
