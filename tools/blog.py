#!/usr/bin/env python3
"""FYNEX Media blog builder.

Adds a post to the static site (fynexmedia.in) without touching anything else.

Usage:
    python3 tools/blog.py add post.json      # create blog/<slug>.html, list it, add to sitemap
    python3 tools/blog.py rebuild            # rebuild every post page from tools/posts/*.json

post.json fields:
    slug         lowercase-words-with-dashes (becomes blog/<slug>.html)
    title        article title (H1)
    description  meta description, 140-160 characters
    excerpt      1-2 sentence summary shown on the Blog page card
    category     e.g. "Performance Ads", "Local SEO", "Video Marketing", "Strategy", "Social Media"
    date         YYYY-MM-DD
    readTime     e.g. "6 min"
    cover        blue | green | warm | purple | mix
    emoji        one emoji shown on the cover (used when there is no image)
    image        optional cover image path from the site root, e.g. "assets/blog/<slug>.jpg"
                 (1200x630). Make it with `python3 tools/cover.py post.json`, which also
                 fills this field and image_alt. Used as the article cover, the Blog card
                 image and the social share (og:image) picture.
    image_alt    optional alt text for the image
    keywords     list of target keywords (used in meta keywords + schema)
    body_html    the article body: <p>, <h2 id="...">, <h3>, <ul>, <ol>, <table>,
                 <blockquote>, <div class="callout">...</div>. No <h1>.
    faq          optional list of {"q": "...", "a": "..."} rendered as an FAQ section + FAQPage schema

The JSON is also saved to tools/posts/<slug>.json so pages can be rebuilt if the
layout changes.
"""
import hashlib
import html
import json
import re
import sys
from datetime import date as _date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOG = ROOT / "blog"
POSTS_DIR = Path(__file__).resolve().parent / "posts"
SITE = "https://www.fynexmedia.in"
COVERS = {"blue", "green", "warm", "purple", "mix"}


def _shell():
    """Take head/header/footer from blog.html so posts always match the live design."""
    src = (ROOT / "blog.html").read_text(encoding="utf-8")
    head_links = src[src.index('<link rel="icon"'):src.index('<script type="application/ld+json">')]
    body_top = src[src.index("<body>") + len("<body>"):src.index("</header>") + len("</header>")]
    footer = src[src.index('<footer class="footer">'):src.index('<script src="blog/posts.js"')]

    def fix(part):
        # make relative links work from /blog/
        part = re.sub(r'(href|src)="(?!https?:|#|mailto:|tel:|\.\./|/)([^"]+)"', r'\1="../\2"', part)
        return part.replace(' class="active"', "")

    return fix(head_links), fix(body_top), fix(footer)


def _slug_ok(slug):
    return re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug or "") is not None


def _toc(body_html):
    items = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body_html)
    if len(items) < 2:
        return ""
    links = "".join(f'<li><a href="#{i}">{re.sub("<[^>]+>", "", t)}</a></li>' for i, t in items)
    return f'<div class="aside-card glass"><h4>In this article</h4><ul class="toc">{links}</ul></div>'


def render(p):
    head, top, footer = _shell()
    e = html.escape
    url = f"{SITE}/blog/{p['slug']}.html"
    faq_html, faq_schema = "", ""
    if p.get("faq"):
        qa = "".join(f"<h3>{e(f['q'])}</h3><p>{e(f['a'])}</p>" for f in p["faq"])
        faq_html = f'<h2 id="faq">Frequently asked questions</h2>{qa}'
        faq_schema = json.dumps({
            "@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": f["q"],
                            "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in p["faq"]],
        }, ensure_ascii=False, indent=1)
        faq_schema = f'<script type="application/ld+json">\n{faq_schema}\n</script>\n'
    body = p["body_html"].strip() + faq_html
    article_schema = json.dumps({
        "@context": "https://schema.org", "@type": "BlogPosting",
        "headline": p["title"], "description": p["description"],
        "datePublished": p["date"], "dateModified": p["date"],
        "author": {"@type": "Organization", "name": "FYNEX Media", "url": SITE + "/"},
        "publisher": {"@type": "Organization", "name": "FYNEX Media",
                      "logo": {"@type": "ImageObject", "url": SITE + "/assets/icon-512.png"}},
        "image": f"{SITE}/{p['image']}" if p.get("image") else SITE + "/assets/og-image.jpg",
        "mainEntityOfPage": url,
        "keywords": ", ".join(p.get("keywords", [])),
        "articleSection": p["category"],
    }, ensure_ascii=False, indent=1)
    crumbs = json.dumps({
        "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": SITE + "/blog.html"},
            {"@type": "ListItem", "position": 3, "name": p["title"], "item": url}]}, ensure_ascii=False)
    og_img = f"{SITE}/{p['image']}" if p.get("image") else f"{SITE}/assets/og-image.jpg"
    if p.get("image"):
        cover_html = (f'<div class="article-cover article-cover--img reveal"><img src="../{e(p["image"])}" '
                      f'alt="{e(p.get("image_alt") or p["title"])}" width="1200" height="630" fetchpriority="high" /></div>')
    else:
        cover_html = f'<div class="article-cover cover-{p["cover"]} reveal" aria-hidden="true"><span>{p["emoji"]}</span></div>'
    nice_date = _date.fromisoformat(p["date"]).strftime("%-d %b %Y")
    return f"""<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{e(p['title'])} | FYNEX Media Blog</title>
<meta name="description" content="{e(p['description'])}" />
<meta name="keywords" content="{e(', '.join(p.get('keywords', [])))}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="author" content="FYNEX Media" />
<meta name="theme-color" content="#081b33" />
<link rel="canonical" href="{url}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="FYNEX Media" />
<meta property="og:locale" content="en_IN" />
<meta property="og:title" content="{e(p['title'])}" />
<meta property="og:description" content="{e(p['description'])}" />
<meta property="og:url" content="{url}" />
<meta property="og:image" content="{og_img}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="article:published_time" content="{p['date']}" />
<meta property="article:section" content="{e(p['category'])}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{e(p['title'])}" />
<meta name="twitter:description" content="{e(p['description'])}" />
<meta name="twitter:image" content="{og_img}" />
{head}
<script type="application/ld+json">
{article_schema}
</script>
<script type="application/ld+json">{crumbs}</script>
{faq_schema}</head>
<body>
{top}

<main id="main">
<section class="article-hero">
<div class="container article-hero__inner">
<nav class="crumbs reveal" aria-label="Breadcrumb"><a href="../index.html">Home</a><span>/</span><a href="../blog.html">Blog</a><span>/</span><span>{e(p['category'])}</span></nav>
<span class="post-cat reveal">{e(p['category'])}</span>
<h1 class="reveal">{e(p['title'])}</h1>
<div class="post-meta reveal"><span>By FYNEX Media Team</span><span>·</span><span><time datetime="{p['date']}">{nice_date}</time></span><span>·</span><span>{e(p['readTime'])} read</span></div>
</div>
<div class="container">{cover_html}</div>
</section>

<div class="container">
<div class="article-layout">
<article class="prose">
{body}
<div class="author glass">
<svg class="author__mark" aria-hidden="true"><use href="#logo-mark"/></svg>
<div><b>FYNEX Media Team</b><p>A creative digital marketing agency in Madhapur, Hyderabad, helping schools, hospitals, hotels, spas and local brands grow with social media, ads, SEO and websites.</p></div>
</div>
</article>
<aside class="aside">
{_toc(body)}
<div class="aside-card glass">
<h4>Share this article</h4>
<div class="share" id="shareLinks">
<a data-share="wa" class="b-wa" aria-label="Share on WhatsApp"><svg><use href="#i-wa"/></svg></a>
<a data-share="li" class="b-li" aria-label="Share on LinkedIn"><svg><use href="#i-li"/></svg></a>
<a data-share="fb" class="b-fb" aria-label="Share on Facebook"><svg><use href="#i-fb"/></svg></a>
<a data-share="x" class="b-x" aria-label="Share on X"><svg><use href="#i-x"/></svg></a>
<button class="copy" type="button" aria-label="Copy link">🔗</button>
</div>
</div>
<div class="aside-card aside-cta glass">
<h4>Want results like this?</h4>
<p>Get a free digital audit and a 90-day growth plan for your business.</p>
<a href="../index.html#contact" class="btn btn--light btn--sm">Get Free Audit</a>
</div>
</aside>
</div>
</div>

<section class="related">
<div class="container">
<h2 class="section-title reveal" style="font-size:1.8rem;text-align:center">More articles</h2>
<div class="posts" id="relatedGrid" data-current="{p['slug']}"></div>
</div>
</section>
</main>

{footer}<a href="#" class="wa-float js-whatsapp" aria-label="Chat with us on WhatsApp"><svg aria-hidden="true"><use href="#i-wa"/></svg></a>
<button class="to-top" id="toTop" aria-label="Back to top">↑</button>

<script src="posts.js" defer></script>
<script src="../script.js?v=x11" defer></script>
</body>
</html>
"""


def _all_posts():
    return [json.loads(f.read_text(encoding="utf-8")) for f in sorted(POSTS_DIR.glob("*.json"))]


def _write_index(posts):
    posts = sorted(posts, key=lambda p: p["date"], reverse=True)
    entries = [{k: p[k] for k in ("slug", "title", "excerpt", "category", "date", "readTime", "cover", "emoji", "image")
                if p.get(k)} for p in posts if not p.get("draft")]
    js = ("/* FYNEX Media blog index. Generated by tools/blog.py: add posts with\n"
          "   `python3 tools/blog.py add post.json`, don't edit by hand. Newest first. */\n"
          "window.BLOG_POSTS = " + json.dumps(entries, ensure_ascii=False, indent=2) + ";\n")
    (BLOG / "posts.js").write_text(js, encoding="utf-8")

    # cache-busting: browsers may keep an old posts.js (the old host cached JS for a month),
    # so every page references posts.js?v=<content hash>, which changes whenever the list does
    ver = hashlib.sha1(js.encode("utf-8")).hexdigest()[:10]
    for f in BLOG.glob("*.html"):
        t = f.read_text(encoding="utf-8")
        t2 = re.sub(r'src="posts\.js(\?v=[^"]*)?"', f'src="posts.js?v={ver}"', t)
        if t2 != t:
            f.write_text(t2, encoding="utf-8")

    # crawlable list inside <noscript> on blog.html
    bh = ROOT / "blog.html"
    s = bh.read_text(encoding="utf-8")
    s = re.sub(r'src="blog/posts\.js(\?v=[^"]*)?"', f'src="blog/posts.js?v={ver}"', s)
    items = "".join(f'<li><a href="blog/{p["slug"]}.html">{html.escape(p["title"])}</a></li>' for p in entries)
    s = re.sub(r"<noscript><ul>.*?</ul></noscript>", f"<noscript><ul>{items}</ul></noscript>", s, flags=re.S)
    bh.write_text(s, encoding="utf-8")

    # sitemap: keep non-blog-post URLs, regenerate post URLs
    sm = ROOT / "sitemap.xml"
    s = sm.read_text(encoding="utf-8")
    s = re.sub(r"\s*<url><loc>https://www\.fynexmedia\.in/blog/[^<]+</loc>.*?</url>", "", s, flags=re.S)
    newest = entries[0]["date"] if entries else _date.today().isoformat()
    s = re.sub(r"(<loc>https://www\.fynexmedia\.in/blog\.html</loc><lastmod>)[^<]+", rf"\g<1>{newest}", s)
    urls = "".join(f'\n  <url><loc>{SITE}/blog/{p["slug"]}.html</loc><lastmod>{p["date"]}</lastmod>'
                   f'<changefreq>monthly</changefreq><priority>0.7</priority></url>' for p in entries)
    s = s.replace("</urlset>", urls + "\n</urlset>")
    s = re.sub(r"\n\s*\n", "\n", s)
    sm.write_text(s, encoding="utf-8")


def validate(p):
    need = ["slug", "title", "description", "excerpt", "category", "date", "readTime", "cover", "emoji", "body_html"]
    missing = [k for k in need if not p.get(k)]
    if missing:
        sys.exit(f"missing fields: {', '.join(missing)}")
    if not _slug_ok(p["slug"]):
        sys.exit("slug must be lowercase words joined by dashes")
    if p["cover"] not in COVERS:
        sys.exit(f"cover must be one of {sorted(COVERS)}")
    _date.fromisoformat(p["date"])
    if p.get("image") and not (ROOT / p["image"]).is_file():
        sys.exit(f"image not found: {p['image']} (run tools/cover.py first)")
    if "<h1" in p["body_html"].lower():
        sys.exit("body_html must not contain <h1>")


def add(path):
    p = json.loads(Path(path).read_text(encoding="utf-8"))
    validate(p)
    POSTS_DIR.mkdir(parents=True, exist_ok=True)
    if (POSTS_DIR / f"{p['slug']}.json").exists() or (BLOG / f"{p['slug']}.html").exists():
        sys.exit(f"a post with slug '{p['slug']}' already exists; choose another slug")
    (POSTS_DIR / f"{p['slug']}.json").write_text(json.dumps(p, ensure_ascii=False, indent=2), encoding="utf-8")
    (BLOG / f"{p['slug']}.html").write_text(render(p), encoding="utf-8")
    _write_index(_all_posts())
    print(f"added blog/{p['slug']}.html")


def rebuild():
    posts = _all_posts()
    for p in posts:
        validate(p)
        (BLOG / f"{p['slug']}.html").write_text(render(p), encoding="utf-8")
    _write_index(posts)
    print(f"rebuilt {len(posts)} posts")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "add":
        add(sys.argv[2])
    elif len(sys.argv) == 2 and sys.argv[1] == "rebuild":
        rebuild()
    else:
        sys.exit(__doc__)
