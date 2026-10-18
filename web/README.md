# NOMAD — website

A static site with no build step: `index.html`, `styles.css`, `main.js` and `assets/img/`.

## Preview locally
```
cd web && python3 -m http.server 8000   # open http://localhost:8000
```

## Go live
Drag the `web/` folder into Netlify Drop, Vercel or Cloudflare Pages, or serve it from GitHub Pages.

## Things to set up before launch (in `main.js`, at the top)
- **Prices**: `PRODUCTS[...].prices` (the defaults are placeholders: €12.95 / €34.95 / €62.15, Ladder Kit €64.95).
- **Checkout**: fill in `shopifyDomain` and `variants`. The cart is then sent to Shopify through a cart permalink.
- **Newsletter**: connect the submit handler to Klaviyo or Mailchimp. Make sure the code WELCOME10 actually exists in your shop.
