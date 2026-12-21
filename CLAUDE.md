# trulightnashville.com

The files in this repo ARE the website. GitHub Pages publishes `main` as-is.

## How to change the site
- Edit the HTML, CSS and JS files here directly, commit, and push to `main`.
- Shared styles and scripts: `assets/site.css`, `assets/site.js` (home page: `assets/home.css`, `assets/home.js`).
- The quick-quote pop-up and the `#quote` forms are repeated in every page. When you change form text, change it in every `.html` file (search for it with grep) and confirm the count before and after.

## Do not regenerate the site
- The site was first built by a script, `build.py` (in a since-deleted workspace at `/home/claude/sitegen`). That script is retired.
- Never rebuild pages from an old copy of `build.py` or any other generator. It would wipe out later fixes, including the Dec 21, 2026 text-consent line on every quote form and the updated privacy policy.

## Rules the site must keep
- Call the business an "authorized TruLight installer." Never use the word "contractor."
- Never say Nashville or Davidson County isn't served, and don't claim to serve it either.
- Price shown as "most homes $3,000 to $6,500 installed." No per-foot prices, and no other brands named or linked.
- TruLight photos are captioned as TruLight installs; mockups are labeled "Digital preview."
- Every quote form keeps the consent line under the button (call or text about their quote, msg and data rates, reply STOP) and a link to `/privacy.html`.
- Each form posts to the Google Apps Script endpoint in its `data-endpoint` attribute; the 9 AM and 6 PM form check looks for it.
