#!/usr/bin/env python3
"""FYNEX Media blog cover image generator.

Makes a branded 1200x630 JPG for a post (used as the article cover, the Blog
page card image and the social share image), and records it in the post JSON.

Usage:
    python3 tools/cover.py post.json     # writes assets/blog/<slug>.jpg and sets
                                         # "image" / "image_alt" in post.json
Then add or rebuild the post with tools/blog.py as usual.

Needs Python Playwright with Chromium (pip install playwright).
"""
import base64
import html
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "blog"

# Same colours as the .cover-* classes in styles.css
BG = {
    "blue": "radial-gradient(circle at 78% 30%, #3fdcff 0%, #0a5d9a 38%, #081b33 75%)",
    "green": "radial-gradient(circle at 78% 30%, #7ee8a6 0%, #0f8a5f 40%, #06301f 80%)",
    "warm": "radial-gradient(circle at 78% 30%, #8ef0ff 0%, #00a8e8 40%, #063a5c 85%)",
    "purple": "radial-gradient(circle at 78% 30%, #c08cff 0%, #3b2a8c 40%, #0d1a3a 80%)",
    "mix": "linear-gradient(135deg, #0aa5e0 0%, #0d3a66 55%, #00b8e0 100%)",
}

TEMPLATE = """<!doctype html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;font-family:Inter,'Inter Display','DejaVu Sans',Arial,sans-serif;color:#fff}}
.c{{position:relative;width:1200px;height:630px;background:{bg};padding:64px 96px;display:flex;flex-direction:column}}
.c:before{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:linear-gradient(90deg,transparent 30%,#000 100%)}}
.ring{{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.18)}}
.r1{{width:520px;height:520px;right:-140px;top:-120px}}
.r2{{width:340px;height:340px;right:-50px;top:-30px;border-color:rgba(255,255,255,.28)}}
.r3{{width:170px;height:170px;right:35px;top:55px;background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.4)}}
.logo{{position:relative;height:56px;align-self:flex-start}}
.mid{{position:relative;flex:1;display:flex;flex-direction:column;justify-content:center;max-width:860px}}
.cat{{display:inline-block;align-self:flex-start;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:8px 20px;font-size:20px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin-bottom:22px}}
h1{{font-weight:800;font-size:{size}px;line-height:1.12;letter-spacing:-.01em;text-shadow:0 4px 24px rgba(0,0,0,.25)}}
.foot{{position:relative;display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:600;opacity:.92}}
.foot b{{background:#00d4ff;color:#081b33;padding:6px 16px;border-radius:8px;font-weight:800}}
</style></head><body><div class="c">
<div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
<img class="logo" src="data:image/webp;base64,{logo}">
<div class="mid"><span class="cat">{cat}</span><h1>{title}</h1></div>
<div class="foot"><span>Digital Marketing Agency · Madhapur, Hyderabad</span><b>fynexmedia.in</b></div>
</div></body></html>"""


def make(json_path):
    jp = Path(json_path)
    p = json.loads(jp.read_text(encoding="utf-8"))
    title = p["title"]
    size = 64 if len(title) <= 45 else 56 if len(title) <= 60 else 50
    logo = base64.b64encode((ROOT / "assets" / "logo-fynex.webp").read_bytes()).decode()
    page = TEMPLATE.format(bg=BG.get(p.get("cover"), BG["blue"]), size=size, logo=logo,
                           cat=html.escape(p["category"]), title=html.escape(title))
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f"{p['slug']}.jpg"
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        pg.set_content(page, wait_until="load")
        pg.screenshot(path=str(out), type="jpeg", quality=86)
        b.close()
    p["image"] = f"assets/blog/{p['slug']}.jpg"
    p["image_alt"] = p.get("image_alt") or f"{title} - FYNEX Media blog"
    jp.write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {out.relative_to(ROOT)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    make(sys.argv[1])
