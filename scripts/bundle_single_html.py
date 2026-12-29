#!/usr/bin/env python3
"""
WeChat Annual Report — Single-File Offline HTML5 Bundler
Inlines CSS, WOFF2 fonts, all 50 PNG avatars, vendor libraries, and scene scripts
into one completely self-contained HTML5 file (~1.5 MB) that opens offline in any
desktop or mobile browser without a local server.

Python 3.9+ standard library only (zero third-party dependencies).
"""
import argparse
import base64
import re
from pathlib import Path


def b64_uri(file_path: Path, mime: str) -> str:
    data = base64.b64encode(file_path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


def bundle(web_dir: Path, out_file: Path) -> None:
    html = (web_dir / "index.html").read_text(encoding="utf-8")
    css = (web_dir / "css" / "style.css").read_text(encoding="utf-8")

    # 1. Inline WOFF2 fonts referenced from css/style.css
    def repl_font(m):
        rel = m.group(1).lstrip("./")
        rel_clean = rel[3:] if rel.startswith("../") else rel
        fp = web_dir / rel_clean
        if not fp.exists():
            return m.group(0)
        return f"url('{b64_uri(fp, 'font/woff2')}')"

    css_inlined = re.sub(r"url\(['\"]?([^)'\"]+\.woff2)['\"]?\)", repl_font, css)

    # 2. Inline all avatars as a lookup dictionary injected before js/data.js
    av_dir = web_dir / "assets" / "avatars"
    av_map = {}
    if av_dir.exists():
        for p in sorted(av_dir.glob("*.png")):
            av_map[f"assets/avatars/{p.name}"] = b64_uri(p, "image/png")

    import json
    av_inline_script = (
        "<script>window.__INLINE_AVATARS__="
        + json.dumps(av_map, ensure_ascii=False)
        + ";</script>"
    )

    # Replace stylesheet link
    html = html.replace(
        '<link rel="stylesheet" href="css/style.css">',
        f"<style>\n{css_inlined}\n</style>",
    )
    # Remove manifest link inside standalone offline single-file HTML
    html = re.sub(r'\s*<link rel="manifest" href="manifest\.json">\s*', "\n  ", html)

    # Inline all local <script src="..."> tags
    def repl_script(m):
        src = m.group(1)
        fp = web_dir / src
        if not fp.exists():
            return m.group(0)
        code = fp.read_text(encoding="utf-8")
        if src == "js/data.js":
            code = code.replace(
                "const avatarUrl = (rank) => `assets/avatars/${pad2(rank)}.png`;",
                "const avatarUrl = (rank) => { const k = `assets/avatars/${pad2(rank)}.png`; "
                "return (window.__INLINE_AVATARS__ && window.__INLINE_AVATARS__[k]) || k; };",
            )
            return f"{av_inline_script}\n  <script>\n{code}\n  </script>"
        return f"<script>\n{code}\n  </script>"

    html = re.sub(r'<script src="([^"]+)"></script>', repl_script, html)

    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text(html, encoding="utf-8")
    print(f"Bundled single-file HTML -> {out_file} ({out_file.stat().st_size / 1024 / 1024:.2f} MB, {len(av_map)} avatars)")


def main():
    ap = argparse.ArgumentParser(description="Bundle web/ into a single offline HTML5 report.")
    ap.add_argument("--web", default="web", help="Source web directory (default: web)")
    ap.add_argument("--out", required=True, help="Output single HTML file path")
    args = ap.parse_args()
    bundle(Path(args.web), Path(args.out))


if __name__ == "__main__":
    main()
