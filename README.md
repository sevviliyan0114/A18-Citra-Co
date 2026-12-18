# Citra & Co. — Assignment 2

A responsive three-page educational demo for Uki's Assignment 2, using semantic HTML5, CSS3, Tailwind CSS 3 (CLI) and vanilla JavaScript.

## 1. Where to save the files

Back up your copied Assignment 1 folder before changing it. Extract the provided ZIP. Inside it, find the `A18-Citra-Co` folder. Copy the contents into your **Assignment 2** root folder (the one containing your existing index.html), not into an additional nested folder. Never erase your Assignment 1 backup.

```text
A18-Citra-Co/
├── index.html             Home
├── shop.html             Shop
├── studio.html           Studio & bookings
├── style.css             Custom CSS: art, effects, drawer, modal, inputs
├── tailwind-input.css     Tailwind directives (source)
├── tailwind.css           Compiled Tailwind file (already built)
├── js/
│   ├── tailwind-config.js Shared theme colour/font configuration (CLI)
│   ├── products.js        12 product objects, money() and CSS art()
│   ├── shared.js          Header menu, bag, toast, localStorage, footer
│   ├── home.js            Home sliders, colour pickers, counters, newsletter
│   ├── shop.js            Product rendering, filters, wishlist, quick view
│   └── studio.js          Opening hours, form validation, saved bookings, FAQ
├── images/
│   └── reference/         Assignment screenshots for comparison only
├── package.json           Tailwind build and watch scripts
├── package-lock.json      Locked npm dependencies
├── .gitignore             Excludes node_modules, reference images and OS clutter
└── README.md              This guide
```

The source is a standalone rebuild based on your supplied assignment screenshots. Your original Assignment 1 source files were not attached. If your A1 layout or assets differ, compare both before replacing anything.

## 2. The images

The uploaded download\*.webp files are full PDF page screenshots, not standalone product images. Some are exact duplicates. I kept one copy of each unique assignment page (6–12) and the three full-page reference uploads. The Shop and Studio full-reference uploads are the same PDF page.

| Your original file                        | Saved location                    |
| ----------------------------------------- | --------------------------------- |
| download.webp, download (1), download (2) | images/reference/page-06.webp     |
| download (3), (4), (5)                    | images/reference/page-07.webp     |
| download (6), (7), (8)                    | images/reference/page-08.webp     |
| download (9), (10)                        | images/reference/page-09.webp     |
| download (11), (12)                       | images/reference/page-10.webp     |
| download (13), (14)                       | images/reference/page-11.webp     |
| download (15), (16), (17)                 | images/reference/page-12.webp     |
| home-full(1).webp                         | images/reference/home-full.webp   |
| shop-full.webp                            | images/reference/shop-full.webp   |
| studio-full.webp                          | images/reference/studio-full.webp |

Reference screenshots are included in this ZIP but excluded from git by .gitignore; keep them in your local backup. Do not use an entire screenshot as the page background; that would place text and fake controls in an image. The assignment allows CSS shapes, so `art()` in products.js creates the vase, orange, dish, candle and plant illustrations. style.css gives them colour, gradient, size, shadow and positioning. Interactive swatches can change CSS variables without editing an image.

If you have your own original product photos later, put them in `images/shop/` or `images/home/`. The actual paths must use the case and extension on disk. For a static Home image:

```html
<img
  src="images/home/hero.webp"
  alt="Ceramic vases and citrus"
  class="w-full h-auto"
/>
```

For dynamic Shop cards add an image property to the corresponding product object and use that property to generate an img element instead of art(p.art). Do not do this until you have an actual photo file. CSS shapes are already implemented and require no asset downloads or license.

## 3. Connect Tailwind CSS to each page

The brief allows the Tailwind CLI or Play CDN. This project uses Tailwind CLI version 3.4.17. All three pages load the same two stylesheets in their head:

```html
<link rel="stylesheet" href="tailwind.css" />
<link rel="stylesheet" href="style.css" />
```

The first file contains **generated Tailwind utility classes**. The second contains the custom CSS. Do not edit tailwind.css by hand.

The build uses js/tailwind-config.js to scan all three HTML files and the JS files. The theme extends Tailwind:

```js
module.exports = {
  content: ["./*.html", "./js/*.js"],
  theme: {
    extend: {
      colors: {
        citrus: "#e87922",
        mist: "#eef0f1",
        sand: "#f1ede6",
        ink: "#292524",
      },
      fontFamily: {
        serif: ["Georgia", "Times New Roman", "serif"],
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};
```

The tailwind-input.css file contains only:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Install Node.js (LTS) if you want to rebuild the Tailwind stylesheet. Open the project folder in VS Code; open Terminal > New Terminal and run:

```bash
npm ci
npm run build
```

You do not need to run those commands simply to view the delivered project because tailwind.css is included. If you are editing the HTML classes, keep Tailwind rebuilding while you edit: run `npm run watch`, then stop it with Ctrl+C. Save your rebuilt tailwind.css in your repository. You don't upload node_modules.

### Why Tailwind and custom CSS are both used

`grid sm:grid-cols-2 lg:grid-cols-3 gap-6` means 1 column by default, 2 on small or larger screens (640px+), and 3 on large or larger screens (1024px+). `hidden lg:flex` hides desktop navigation on small screens and displays it as flex on large screens. `bg-citrus`, `text-ink` and `bg-mist` use the shared theme. The illustrations, transitions and special component styling require additional custom CSS.

Official Tailwind v3 CLI documentation: https://v3.tailwindcss.com/docs/installation

## 4. How to run the site

Open the project root in VS Code and use a local web server. If you have Live Server installed, right click index.html > Open with Live Server. This is a development tool only, not part of the submitted site. Alternatively, if Python is installed, open Terminal and run `python -m http.server 8000` (on some Windows setups use `py -m http.server 8000`) and open http://localhost:8000/index.html.

Use the same local origin for all pages so localStorage persists between pages. Opening the files directly by double-clicking can give unreliable localStorage results. Browse via the header links.

## 5. How JavaScript connects to HTML

Each page first loads js/products.js, then js/shared.js, then only its page-specific script. For example, shop.html:

```html
<script src="js/products.js" defer></script>
<script src="js/shared.js" defer></script>
<script src="js/shop.js" defer></script>
```

Defer means scripts execute in document order once the HTML has been parsed. All scripts are external. The HTML contains IDs, data attributes and semantic buttons, but no inline click handlers.

### products.js

The `products` array stores 12 objects. Every object has id, name, category, price, rating, badge, description, size, material and art fields. `getProduct(id)` finds one matching product. `money(amount)` formats money. `art(type)` makes HTML for a CSS-based product illustration.

### shared.js

- `$` uses document.querySelector to select one element; `$$` selects all matching elements and converts them to an array.
- The bag is a JavaScript array of records containing id, quantity and finish. `addToBag()` finds an existing record or adds a new one.
- `renderBag()` uses reduce to add quantities and subtotals, updates the count and progress bar, then generates the rows with map/join.
- The click listener on the bag container uses event delegation to handle newly created quantity and remove buttons.
- `saveBag()` writes the array as JSON to localStorage, then renders the UI. The drawer slides from the right and closes on its close button, backdrop or Escape. Checkout simulates an order (no payment processing).
- `toggleWishlist()` adds/removes IDs and broadcasts a wishlist-change event so the Shop re-renders.
- The shared header shows the active page, mobile menu opens and closes, and the back-to-top button appears after scrolling. The current year goes into the footer.
- toast() creates a temporary text notification. The page reveals sections as they enter the viewport.

### home.js

- Date.getHours() changes the greeting.
- setupSwatches() uses data-glaze / data-finish and CSS variables to change illustrations, labels and selection rings.
- An IntersectionObserver starts animated counters when visible.
- Testimonial and collection arrays use a selected index. Modulo wraps the testimonial and fruit arrows around the ends. The autoplay interval is paused when the visitor hovers or focuses.
- Collection dots change the displayed title, art and category URL.
- Fresh picks arrows change fruit name, size and colour.
- The journal toggle reveals two additional tips and changes the reading time.
- Newsletter submit prevents the normal form reload, trims and lowercases the email, validates the pattern with a regular expression, checks duplicates, saves valid emails.

### shop.js

- URLSearchParams reads cat and product query strings.
- renderProducts() calls filter() with every active condition: category, search, max price and wishlist only.
- sort() reorders the resulting array without altering the original products list. map() creates one card per remaining object.
- Search match highlighting escapes the text before inserting mark tags.
- The quick-view uses the browser's native dialog element. The quantity buttons calculate price × quantity; the wishlist heart updates the saved array. Escape is supported by native dialog behavior; backdrop clicking and the close button call close().

### studio.js

- Intl.DateTimeFormat reads Kandy time (Asia/Colombo) so today and the opening status are correct regardless of browser location. Hours refresh every 30 seconds.
- Experience buttons prefill the form and scroll to it; pottery sets guests to 2.
- validate() checks the name, email, optional phone, experience, guests, date, time and duplicate bookings on the same day. Dates must be Thu–Sun and not in the past. Past time slots today are disabled.
- The total is $0 for a visit, $90 for a pottery pair and $35 per styling guest. Price updates when the experience or guest count changes. This per-guest styling price is an implementation assumption (the brief did not define a multi-guest formula).
- Valid records go into localStorage and are displayed sorted by date. Cancel removes the specific record from storage and re-renders. The textarea displays a live character count.
- FAQ buttons close other answers when opening one; Open all / Close all controls all answers.

### How localStorage works

localStorage stores strings. JSON.stringify converts an array to a JSON string; JSON.parse converts it back. storage.read() finds a key, parses it and returns the array or an empty fallback. Keys used here:

- citra-bag
- citra-wishlist
- citra-bookings
- citra-newsletter

Because the three pages share the same origin and keys, they see the same saved data on navigation and reload. This is a demonstration only: no real orders, booking service or email subscriptions occur. Don't enter private customer data into a public classroom demo.

## 6. Test checklist before submission

1. Check every navigation link and book-a-visit link.
2. Open Home: greeting, hero swatches, counters, four testimonials (arrows/dots/autoplay/hover pause), 3 collection dots, Fresh Picks arrows, five studio-pick swatches, Details, product add buttons, journal toggle, newsletter invalid/valid/duplicate.
3. Add several products, test plus/minus/remove and shipping progress at $80. Open/close the drawer with all three methods. Reload and move to the Studio page; same count. Checkout should clear the cart and display demo order number.
4. Shop initially displays 12 items. Try each category, sort, price slider, live highlighted search, wishlist only and no-results reset; refresh to verify wishlist persistence.
5. Open shop.html?cat=vases and shop.html?product=amber-bud-vase directly. Verify quick-view fields, quantity, total, add, wishlist and close methods.
6. Studio: check opening status and today's row; preselect each experience; submit empty / invalid fields, wrong guest count for pottery, past and closed dates, unavailable time; successfully book a future Thu–Sun, verify duplicate-date errors, reload, cancel.
7. Expand one FAQ, switch to another, then Open all and Close all.
8. Test at 390px and 1440px in browser responsive mode. Click menu links and back-to-top.
9. Press F12 → Console on each page. Fix any errors. Inspect Network for missing files.

## 7. Publish on GitHub Pages

Your copied Assignment 2 repo should remain public. Do not overwrite Assignment 1.

Using VS Code terminal from your **existing Assignment 2 repository**:

```bash
git status
git add .
git commit -m "Complete Assignment 2 interactive Citra website"
git push
```

If you have not connected your existing repository, first create a public GitHub repo and follow the commands GitHub displays for pushing an existing project. Never run git init inside an existing repository.

On GitHub: Repository > Settings > Pages > Build and deployment > Deploy from a branch > main > /(root) > Save. Wait for deployment.

Submit your actual two links:
## Project Links

- Live website: https://sevviliyan0114.github.io/A18-Citra-Co/
- GitHub repository: https://github.com/sevviliyan0114/A18-Citra-Co

Visit /shop.html and /studio.html as well as the root URL. The links above are placeholders; you need to substitute your actual username and repository name. The repository is not created or deployed by this ZIP.

## 8. Before your individual evaluation

Study the implementation, compare and integrate your original Assignment 1 source, and test your own work. Practice explaining the code rather than memorizing this guide. The sample testimonials and some descriptions/rating details were drafted to match the exercise; adjust to your teacher's actual content as needed.

## 9. Verification completed for this bundle

The Tailwind 3 CLI build completed successfully and all six JavaScript files passed the Node syntax check. Local Chromium browser checks ran through all three pages at 1440px and 390px (and supplemental checks at 1280px), with no browser console errors during the tested flows. Tested greeting, colour pickers, animated counters, testimonial autoplay and hover pause, collection links, fruit switcher, journal and newsletter messages; bag quantities, removal, persistence, shipping progress, Escape/backdrop and checkout; category URLs, search highlighting, sorting, max-price filtering, wishlist and modal add/close; opening-hours row, experience prefill, form errors, valid booking, duplicate and closed dates, cancellation, pricing and FAQ; and mobile menu with no horizontal document overflow. GitHub Pages deployment and the actual repository URL still need to be completed on your account.
