# KLdevStudio

Portfolio and services site for KLdevStudio (Kevin López). Plain HTML, CSS and JavaScript: no dependencies, and nothing to build when deploying.

## Structure

```
index.html          home page (English)
es/                 Spanish pages, generated: do not edit by hand
i18n/es.json        Spanish copy
i18n/build.js       generates es/ from the English pages and es.json
projects/           one case-study page per project
404.html            page shown for broken links
_headers            security headers (Cloudflare)
apps-script/        contact form receiver (Google Apps Script)
css/styles.css      design tokens and styles
js/config.js        contact settings
js/lang.js          sends Spanish readers from the English pages to /es/
js/main.js          services brief, navigation, contact form
assets/             fonts (Archivo, Public Sans), screenshots, favicon
```

## Run locally

```
npx wrangler dev
```

Open the address it prints. Links leave out `.html`, as Cloudflare serves them, so a plain file server will not find the project pages.

## Spanish pages

After changing any English page or `i18n/es.json`, regenerate the Spanish pages and commit them:

```
node i18n/build.js
```

`node i18n/build.js --check` tells you whether `es/` is out of date. Text to translate carries a `data-i18n` key, and attributes use `data-i18n-attr`. New pages also go in the `PAGES` list in `i18n/build.js` and in `sitemap.xml`.

## Contact form

Set `endpoint` in `js/config.js` to any URL that accepts a JSON POST (Formspree, a Cloudflare Worker, and so on).
The body is `{ name, contact, message, services, language, company }`. `company` is a hidden spam trap and must be empty.

The current endpoint is `apps-script/Code.gs`. Changes to that file only go live when you paste them into the Apps Script project and choose Deploy > Manage deployments > Edit > New version, which keeps the same URL.

If `endpoint` is empty but `email` is set, the form opens a prefilled email.
If both are empty, it opens a prefilled text message to the number in the contact section.

## Content to update

- Phone number: the Call and Text links in `index.html`, the "Text me" link in the phone action bar (`#quick`) of each page, and `telephone` in the JSON-LD block.
- Projects: the project grid in `index.html` ("Selected work") and one page per project in `projects/`. To add a project, copy a project page, add a tile to the grid, and add its Spanish strings to `i18n/es.json`. Replace `assets/img/lee-*.webp` when a site changes.
- Spanish copy: `i18n/es.json`, then run `node i18n/build.js`.
- Domain and email are set to `kldevstudio.com` and `kevin@kldevstudio.com` in `index.html`, `js/config.js`, `robots.txt` and `sitemap.xml`.

## Deploy

Any static host works. On Cloudflare Workers (static assets), `wrangler.jsonc` is already set up:

```
npx wrangler deploy
```

Or connect the repository in the Cloudflare dashboard with no build command and `npx wrangler deploy` as the deploy command.
