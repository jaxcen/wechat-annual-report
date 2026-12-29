#!/usr/bin/env python3
"""
WeChat Annual Report — Font Subsetter
Scans `web/index.html` and `web/js/*.js` for all unique characters used in the
report copy and subsets source TTF/OTF fonts into compact WOFF2 files so the
single-file HTML bundle stays tiny (~1.5 MB).

Recommended Google Fonts source TTFs:
- LongCang-Regular.ttf      -> LongCang.woff2      (poetic calligraphy headings)
- ZhiMangXing-Regular.ttf   -> ZhiMangXing.woff2   (cover & signature script)
- ZCOOLXiaoWei-Regular.ttf  -> ZCOOLXiaoWei.woff2  (editorial serif headings)
- Poppins-Bold.ttf          -> Poppins-Bold.woff2  (bold KPI numbers & English)

Requires: fonttools + brotli (`pip install fonttools brotli`)
"""
import argparse
import re
from pathlib import Path
from fontTools.subset import main as subset_main

FONT_MAP = [
    ("LongCang-Regular.ttf", "LongCang.woff2"),
    ("ZhiMangXing-Regular.ttf", "ZhiMangXing.woff2"),
    ("ZCOOLXiaoWei-Regular.ttf", "ZCOOLXiaoWei.woff2"),
    ("Poppins-Bold.ttf", "Poppins-Bold.woff2"),
]


def collect_chars(web_dir: Path) -> str:
    chars = set(
        "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
        " .,!?:;/-+%¥()[]{}<>\"'—·※∞×✓←→↑↓#"
    )
    targets = [web_dir / "index.html", *sorted((web_dir / "js").glob("*.js"))]
    for p in targets:
        if p.exists():
            chars.update(p.read_text(encoding="utf-8"))
    # Strip control characters except space
    cleaned = "".join(sorted(c for c in chars if ord(c) >= 32))
    return cleaned


def main():
    ap = argparse.ArgumentParser(description="Subset TTF fonts into compact WOFF2 for the web report.")
    ap.add_argument("--src-fonts", required=True, help="Directory containing full TTF font files")
    ap.add_argument("--web", default="web", help="Path to web directory (default: web)")
    args = ap.parse_args()

    src_dir = Path(args.src_fonts)
    web_dir = Path(args.web)
    out_dir = web_dir / "assets" / "fonts"
    out_dir.mkdir(parents=True, exist_ok=True)

    text = collect_chars(web_dir)
    print(f"Collected {len(text)} unique characters from {web_dir}")

    for src_name, dst_name in FONT_MAP:
        src_path = src_dir / src_name
        if not src_path.exists():
            print(f"[skip] Missing source font: {src_path}")
            continue
        dst_path = out_dir / dst_name
        subset_main([
            str(src_path),
            f"--text={text}",
            "--flavor=woff2",
            f"--output-file={dst_path}",
            "--layout-features=*",
        ])
        print(f"[ok] {dst_name}: {dst_path.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
