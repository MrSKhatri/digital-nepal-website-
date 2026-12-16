# DIGITAL NEPAL website

Live site: https://digitalnepal.store (Hostinger, Premium web hosting)

Static website, no build step. Hostinger serves the repository root as the document root.

## Files
- `index.html` - the whole site. Prices, products, deals and contact details live in the settings block near the top (SITE, RATE, PRICING, SALES, DEALS, BUNDLES, STUDIO, COURSES, REVIEWS, PRODUCTS, FAQ, VIDEOS).
- `icons.js` - brand icons.
- `videos/` - web copies of the promo videos.
- `404.html` - page shown for unknown URLs.
- `.htaccess` - HTTPS and www redirects, security headers, caching, compression.
- `robots.txt`, `sitemap.xml` - search engine files.
- `.hostinger/site.json` - deploy target for Hostinger tools.

## Deploying
Edits are made in the Claude project and committed here. Hostinger deploys the `main` branch to digitalnepal.store.
