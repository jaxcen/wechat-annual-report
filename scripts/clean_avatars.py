#!/usr/bin/env python3
"""
WeChat Annual Report — Avatar Cleaner
Removes baked-in white rounded corners from iPhone Mirroring WeChat avatar crops
(typically 67x67px), upscales cleanly to 128x128px with subtle unsharp masking,
and exports uniform numbered PNGs (`01.png` .. `50.png`) for the circular UI frames.

Requires: Pillow (`pip install pillow`)
"""
import argparse
import re
from pathlib import Path
from PIL import Image, ImageFilter


def clean_avatar(src_path: Path, dst_path: Path, pad: int = 6, size: int = 128) -> None:
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    # Only crop inward if the crop is large enough to preserve subject framing
    p = min(pad, max(0, min(w, h) // 8))
    if p > 0:
        im = im.crop((p, p, w - p, h - p))
    im = im.resize((size, size), Image.Resampling.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=115, threshold=2))
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst_path, "PNG", optimize=True)


def rank_from_name(name: str):
    m = re.match(r"^(\d+)", name)
    return int(m.group(1)) if m else None


def main():
    ap = argparse.ArgumentParser(description="Clean WeChat screenshot avatars and remove white rounded borders.")
    ap.add_argument("--src", required=True, help="Directory containing raw WeChat avatar PNG/JPG crops")
    ap.add_argument("--dst", required=True, help="Output directory (e.g., web/assets/avatars)")
    ap.add_argument("--pad", type=int, default=6, help="Pixels to crop inward from each edge (default: 6)")
    ap.add_argument("--size", type=int, default=128, help="Output square size in px (default: 128)")
    ap.add_argument("--limit", type=int, default=50, help="Max ranked avatars to export (default: 50)")
    args = ap.parse_args()

    src_dir = Path(args.src)
    dst_dir = Path(args.dst)
    files = sorted(
        [p for p in src_dir.iterdir() if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}],
        key=lambda p: (rank_from_name(p.stem) is None, rank_from_name(p.stem) or 99999, p.name),
    )
    if not files:
        raise SystemExit(f"No avatar images found in {src_dir}")

    count = 0
    for idx, p in enumerate(files[: args.limit], 1):
        rk = rank_from_name(p.stem) or idx
        out = dst_dir / f"{rk:02d}.png"
        clean_avatar(p, out, pad=args.pad, size=args.size)
        count += 1
    print(f"Cleaned {count} avatars -> {dst_dir} ({args.size}x{args.size}, inward crop={args.pad}px)")


if __name__ == "__main__":
    main()
