# Cashew House

**Live demo:** https://senadhinipun.github.io/cashew-online-store/

Low cost online store for a cashew shop. `site/` is the website, `google-sheet/` is the optional product and order manager.
Open `site/index.html` to see it. The demo uses sample products and prices, and demo orders are not sent anywhere.

## 1. Shop details
Open `site/config.js` and fill in the shop name, WhatsApp number, phone, address and bank details.
Until a WhatsApp number or Google Sheet is added, checkout runs as a demo and sends nothing.

## 2. Products
**Simple way:** edit `site/products.js`, then upload the site again after every change.

- `sizes`: `100g=850 | 250g=1990 | 500g=3890`
- `available`: `yes` or `no` (no shows "Sold out")
- `category`: plain, spiced, sweet, cooking or gifts. Plain, spiced and sweet can go in a gift box.
- `image`: `images/name.webp`. Photos with a transparent background look best. Put ` | ` between photos.
- Gift box sizes start with the number of flavours: `4 flavours=4400`

The opening slides are written in `site/app.js` (search for `const slides`).

**Google Sheet way:**
1. Create a new Google Sheet. Open Extensions > Apps Script and paste in `google-sheet/Code.gs`.
2. Run `setup` once and allow access. It creates the Products and Orders tabs.
3. In the Products tab, use File > Import > Upload to import `google-sheet/products.csv` ("Replace current sheet").
4. In Apps Script: Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**.
5. Copy the web app URL into `sheetUrl` in `site/config.js`.

If you change `Code.gs` later, deploy a new version.

## 3. Go online
1. Replace the photos in `site/images/demo/`. They are for the demo only and belong to their owners.
2. Set `sampleMode: false` in `site/config.js`.
3. Upload the `site` folder to a static host such as Cloudflare Pages, and connect your domain.
4. Place a test order from your phone before you share the link.

## Update the GitHub Pages demo
Commit your changes, then run:

    git push origin main
    git subtree push --prefix site origin gh-pages

## Demo photo sources
- `apples.webp`: "Cashew - Caju" by jvc, CC BY 2.0, https://www.flickr.com/photos/58817442@N00/3170990408 (resized)
- `many.webp`: Fumikas Sagisavas, CC0, Wikimedia Commons
- Product photos: karmanuts.com, nuts.com, ayoubs.ca, camelnuts.com, nutsaboutlife.com.au (backgrounds removed)
