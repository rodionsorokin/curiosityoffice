# curiosityoffice.com

Static one-page site. No build step: GitHub Pages serves `index.html` from the root of `main`.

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
- `mentions-legales/index.html` is the legal notice and privacy page required by French law (LCEN). Update it if the address, capital, phone or host changes, and bump its date in the footer.
- `img/` holds the drawings and client logos.
- Fonts: Graphik (self-hosted in `fonts/`, web licence from Commercial Type), Inter as fallback. Quotes and questions are set in the system Times italic.

## Search and AI discovery

Kept in `index.html` `<head>` and at the root; carry them over when replacing `index.html`:

- Title, description, canonical, hreflang, Open Graph and Twitter tags (share image `img/og.jpg`, 1200×630).
- JSON-LD (`@graph`): WebSite, WebPage, Person (Rodion Sorokin), ProfessionalService (Curiosity Office) with the three offers as an OfferCatalog. Update it when offers or prices change.
- Favicons: `favicon.ico`, `img/favicon-16.png`, `img/favicon-32.png`, `apple-touch-icon.png`, `img/icon-192.png`, `img/icon-512.png`, `site.webmanifest`.
- `robots.txt`, `sitemap.xml` (bump `lastmod` on content changes), `llms.txt` (plain-language summary for AI assistants; keep in sync with the page), `humans.txt`.
- Images below the fold have `loading="lazy" decoding="async"`.
