# kalistakassidy.com

Kalista Kassidy's website: plain HTML on GitHub Pages.

- `index.html`, `about.html`, `shop.html`, `work-with-me.html`: the pages
- `assets/img`, `assets/fonts`: every photo, logo and font the pages use, so nothing loads from outside
- `assets/site.js`: the scroll reveals
- `CNAME`: the custom domain

## Updating the site

Edit files right here on GitHub. Changes go live in a minute or two.

**New Instagram screenshot (phone on the homepage)**
1. Take a screenshot of the profile and name it exactly `instagram-profile.jpg`.
2. Open `assets/img`, choose Add file, then Upload files, drop it in and commit. It replaces the old one.
3. If the bio changed, search `index.html` for `INSTAGRAM PHONE` and update the description in `alt="..."` just below it.

**Discount codes**
1. Open `shop.html`, choose the pencil, and search for `DISCOUNT CARD`.
2. Each card runs from its `DISCOUNT CARD` line to its `END CARD` line. To remove an offer, delete that whole block. To add one, copy a block and change the logo, name, note, offer and link.
3. The code appears three times in a card: in the offer line, in `data-code="..."` (what gets copied) and in `aria-label="..."`. Change all three.
4. A card without a code has no Copy code button. The Zoe card is an example.
