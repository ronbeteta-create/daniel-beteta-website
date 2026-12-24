# Daniel Beteta — author & ministry website

A responsive, bilingual static website in English and Spanish. No framework, build step, dependency installation, Canva account, or backend is required.

## Preview

Run `node server.js`, then open http://127.0.0.1:4173. You can also open `index.html` directly. Use `?lang=en` or `?lang=es` to skip the welcome screen. The initial language choice is remembered locally; EN / ES remains available throughout.

## Edit

- `content.js`: all seven books, descriptions, covers, purchase links, and English/Spanish copy.
- `index.html`: page structure, portrait URL, email address, and fallback English content.
- `styles.css`: layout, typography, colors, and mobile styles.
- `app.js`: language choice, filters, book detail dialog, navigation, metadata.
- `CONTENT-SOURCES.md`: research provenance and unresolved catalog details.

Book titles remain in their original language. Switching the interface changes descriptions and controls, not the language of a book itself. The book cards state the edition language where verified.

## Validate

Run `node --check app.js`, `node --check content.js`, `node --check server.js`, and `node verify.js`. No packages are needed.

## GitHub Pages deployment

1. Create a repository named `daniel-beteta-website` under the owner's GitHub account. Keep the repository private until ready to publish if preferred. GitHub Pages availability for a private repository depends on the GitHub plan.
2. Commit these source files at the repository root, then push the `main` branch.
3. In repository Settings → Pages, select **Deploy from a branch**, `main`, `/ (root)`.
4. Review the assigned GitHub Pages URL before connecting `danielbeteta.org`.
5. When approved, set the custom domain in Pages. Follow GitHub's current custom-domain DNS instructions in the domain manager and preserve all email-related records. Enable HTTPS after the certificate is ready.

Do not change DNS before reviewing the preview. There is intentionally no `CNAME` file yet. The existing Canva site can remain active throughout development.

Alternative: import this repository into a static hosting service with no build command and the root as the output directory.

## Images and fonts

Version 1 references the portrait from the current website and the real covers from the publisher/Amazon. Typography loads from Google Fonts, with local Georgia/Arial fallbacks. External images require internet access; readable text and purchase links remain if they fail. For production independence, obtain original portrait/cover files from the owner, place them in `assets/`, and update the image paths. Do not replace covers with generated artwork.

## Version 2 — direct book sales

The owner requested PayPal sales as a later version. No payment buttons, prices, cart, or checkout are active in version 1.

Before version 2: confirm PayPal merchant destination, inventory and book formats, prices, shipping regions/costs, tax handling, fulfillment and return policy, and order contact. Use an official PayPal hosted checkout or supported server integration, verify payment before fulfillment, and never put secret API keys in this static repository. A manually reported payment is not sufficient proof of payment.

## Content review before launch

- Confirm the biography, ministry descriptions, portrait permission, and public contact email with the family.
- Cuentos cortos de mi pueblo: original synopsis and edition language still need confirmation. Its short description is intentionally limited to verified bibliographic facts. Amazon labels this edition English, despite the Spanish title and other conflicting listings. No language is asserted for it in the UI.
- No matching Xlibris product page was found for Cuentos cortos de mi pueblo; it is listed under AuthorHouse. Its Xlibris button is intentionally omitted rather than sending visitors to an unrelated title. Add a verified publisher URL when available.
- All other six books have direct Xlibris and Amazon links. Amazon links select Kindle editions where available; readers can choose available formats at the retailer.
