# Theme & Method website

A fast, static storefront showcase for `themeandmethod.com`. The site does not process orders; every product and purchase call-to-action routes to the established ThemeAndMethod Etsy shop.

## Local preview

Serve this directory with any static web server and open the local URL in a browser.

## Publishing

The folder is ready for GitHub Pages. Connect the repository to Pages, point the custom domain to GitHub, and keep the Etsy shop as the checkout destination.

## Etsy catalogue sync

The page reads `products.json` and falls back to its embedded launch catalogue if that file cannot load. A daily GitHub Action can refresh active listing names, links and first images through Etsy Open API v3.

Add these GitHub repository secrets before enabling the scheduled sync:

- `ETSY_API_KEY`: the Etsy API key in the `x-api-key` format required by Etsy.
- `ETSY_SHOP_ID`: the numeric ID for the ThemeAndMethod shop.

No Etsy key is exposed in the browser; the sync runs only inside GitHub Actions.
