# Cypress Landscape | Joliet, Illinois

Open index.html to preview locally. Run `node build.mjs` to check homepage links and generate the deployable site in dist/. This directory is regenerated on every build. Add new photos and other assets to the files list in build.mjs before linking them.

## Cloudflare Pages preview

Connect ghostc18/Joliet-Landscaping with the production branch main, no framework preset, build command `node build.mjs` and output directory `dist`. Test the assigned pages.dev address before connecting a domain. Check the service links, project checklist, image and missing-page navigation on mobile and desktop.

## Launch checklist

- Confirm domain ownership and retain any existing email DNS records.
- Confirm service descriptions, contact method and gallery images with Cypress.
- Keep the thank-you page out of the build until a working form is connected.
- Verify HTTPS and the preferred hostname before removing noindex from the homepage.
