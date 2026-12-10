# FYNEX Media website: how blog posts are published

The site is plain HTML hosted on Cloudflare Pages, deployed from this GitHub repo.
Every push to `main` goes live on https://www.fynexmedia.in in 1-2 minutes.

## Add a post
1. Write `post.json` (fields are documented at the top of `tools/blog.py`).
2. Make the cover image: `python3 tools/cover.py post.json`. This writes a branded
   1200x630 picture to `assets/blog/<slug>.jpg` and fills `image` / `image_alt` in post.json.
   It is shown as the article cover, the Blog page card and the social share picture.
3. Run `python3 tools/blog.py add post.json`.
   This creates `blog/<slug>.html`, saves the source to `tools/posts/<slug>.json`,
   updates `blog/posts.js` (the Blog page list), the `<noscript>` list in `blog.html`
   and `sitemap.xml`.
4. Commit and push to `main` (include `assets/blog/<slug>.jpg`).

Never edit `blog/posts.js` or the post HTML by hand; edit the JSON in `tools/posts/`
and run `python3 tools/blog.py rebuild`.
