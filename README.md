# curiosityoffice.com

One-page site plus one server function for the first conversation on the page.

- `index.html` is the whole page, static, no build step.
- `api/chat.js` is the function behind the conversation (Vercel function format). It calls the Claude API and streams the reply. It needs `ANTHROPIC_API_KEY` in its environment.
- `api/prompt.js` is the brief the AI works from: the opening question, how it asks, what it never does, the shape of the one page. Edit it like copy.
- `dev/server.mjs` previews both locally: `npm install`, then `npm run dev` (real replies, needs the key) or `MOCK=1 npm run dev` (canned replies, costs nothing).

GitHub Pages can serve the page but cannot run the function. Until the site is hosted somewhere that runs `api/chat.js`, the conversation falls back to "send what you wrote to Rodion" by email.

## Publish

1. Settings → Pages → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)**. Save.
2. Custom domain is already set by the `CNAME` file (`curiosityoffice.com`).
3. Add the DNS records below at your domain registrar.
4. When Pages shows the DNS check as passed, tick **Enforce HTTPS** (the certificate can take up to an hour).

## DNS records

Remove any old A / AAAA / CNAME records for `@` and `www` first (for example, the ones pointing to Readymag).

| Type  | Name  | Value                   |
|-------|-------|-------------------------|
| A     | @     | 185.199.108.153         |
| A     | @     | 185.199.109.153         |
| A     | @     | 185.199.110.153         |
| A     | @     | 185.199.111.153         |
| AAAA  | @     | 2606:50c0:8000::153     |
| AAAA  | @     | 2606:50c0:8001::153     |
| AAAA  | @     | 2606:50c0:8002::153     |
| AAAA  | @     | 2606:50c0:8003::153     |
| CNAME | www   | rodionsorokin.github.io |

MX records for email (rodion@curiosityoffice.com) stay as they are.

## Editing

- `index.html` holds all markup and CSS.
- `img/` holds the drawings and client logos.
- Body font: Graphik is listed first in `--sans`; until woff2 files are added and declared with `@font-face`, browsers fall back to Inter from Google Fonts. Testimonials use Crimson Pro italic.

## Search and AI discovery

Kept in `index.html` `<head>` and at the root; carry them over when replacing `index.html`:

- Title, description, canonical, hreflang, Open Graph and Twitter tags (share image `img/og.jpg`, 1200×630).
- JSON-LD (`@graph`): WebSite, WebPage, Person (Rodion Sorokin), ProfessionalService (Curiosity Office) with the three offers as an OfferCatalog. Update it when offers or prices change.
- Favicons: `favicon.ico`, `img/favicon-16.png`, `img/favicon-32.png`, `apple-touch-icon.png`, `img/icon-192.png`, `img/icon-512.png`, `site.webmanifest`.
- `robots.txt`, `sitemap.xml` (bump `lastmod` on content changes), `llms.txt` (plain-language summary for AI assistants; keep in sync with the page), `humans.txt`.
- Images below the fold have `loading="lazy" decoding="async"`.
