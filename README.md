# Royal Weed Cannabis: website redesign preview

A redesign preview for Royal Weed Cannabis, the family-owned (majority women-owned) dispensary at 42800 W Red Arrow Hwy in Paw Paw, Michigan.

- **Structure:** follows RISE Cannabis, with URB Cannabis New Buffalo as a reference for page flow. Only the structure is borrowed: none of their text, images or branding is used.
- **Storefront:** the storefront pages are designs for Dutchie Ecom Pro, and they are labelled as a preview.

**Preview:** https://sgen-sites.github.io/royalweed-preview/ (52 pages; every page is `noindex`)

| Start here | Link |
|---|---|
| Home | https://sgen-sites.github.io/royalweed-preview/ |
| Storefront preview (Dutchie Ecom Pro design) | https://sgen-sites.github.io/royalweed-preview/stores/royal-weed-cannabis-co/ |
| A product page with Add to Cart | https://sgen-sites.github.io/royalweed-preview/stores/royal-weed-cannabis-co/product/frosted-farms-pre-roll-afghani-supernova/ |
| A deal for every day | https://sgen-sites.github.io/royalweed-preview/deals/ |
| Delivery, with a ZIP checker | https://sgen-sites.github.io/royalweed-preview/delivery/ |
| A delivery-area page | https://sgen-sites.github.io/royalweed-preview/delivery/lawton/ |
| Blog | https://sgen-sites.github.io/royalweed-preview/blog/ |
| The live menu | https://sgen-sites.github.io/royalweed-preview/menu/ |

## What is live and what is a demo

- **Live ordering:** `/menu/` loads Royal Weed's real Dutchie menu, the same one royalweedmi.com uses today. It is the real store, so please don't place test orders.
- **Storefront preview:**
  - The pages under `/stores/` show the planned Dutchie Ecom Pro storefront, with three sample products.
  - "Add to cart" there and on the homepage cards fills a preview bag. The bag says that nothing is ordered and hands over to the live menu.
  - Prices are the ones shown on royalweedmi.com on December 14, 2026.
- **Forms:** sign-up and contact forms say so when they are submitted. They connect at launch.
- **Phone, email, maps and directions** open the store's real channels.

## Content

- **Kept from the current site:** all of its text, at the same addresses. Obvious errors are corrected; for example, "Paw Paw, MA" now reads MI.
- **New pages:** About, Rewards, FAQ, the Learn guides, the blog and eight delivery-area pages. They use facts from the store's website and its public business listings.
- **Images:** photos of the store, its counter and its team are the store's own. The graphics are Royal Weed's official logo, stacked logo and griffin, together with effects drawn in code. The tagline "You deserve the royal treatment" is set as live text in sentence case, in Fraunces and a script face. Landscapes, scenes and category still lifes (18 images) are AI-generated placeholders for custom photography. They are atmosphere and category images: none is presented as a photo of the store or its staff, and storefront cards without a product photo are labelled "Representative photo". The copper pine-cone pendant lamp in the brand sections is an AI photo modelled on the store's own lobby lamp, cut out from its background. One more AI image, the daily-deals slide of the home page carousel, shows real products the store carries (Jeeter, STIIIZY and WYLD): it was composed by AI from the brands' own retail packshots, and fine print that could not be read in those packshots was blurred rather than invented. It is a placeholder for a real product photo, not a photo taken in the store. The first carousel slide is the store's own interior photo.
- **Not in the preview yet:** the Ecom Pro storefront itself and its product sitemap, and site analytics.

## Technology

- Static pages with no framework and no third-party scripts, except the Dutchie menu on `/menu/`.
- **Fonts:**
  - Fraunces is served from this repository.
  - Ms Madi and Schibsted Grotesk (SIL Open Font License) stand in for the two licensed brand fonts until their web files are supplied.
