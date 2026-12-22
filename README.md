# Repair Clinic: frontend

A static, responsive one-page website for Repair Clinic, which repairs household appliances at customers' homes across Belgium. The page is built for client demonstration. A separate developer will integrate it into Laravel later.

**Stack:** HTML5, CSS3, vanilla JavaScript, Bootstrap 5.3.3 and Bootstrap Icons 1.11.3. Every file is stored locally in `assets/vendor/`. There is no build step, no npm and no CDN.

## Run locally

Open the folder in VS Code and start **Live Server** on `index.html`. Any static server also works, for example `python -m http.server`. Asset paths are relative, so the site also works on static hosting.

## Structure

```
index.html                 Page, organised into commented sections (one Blade partial each)
assets/css/style.css       Design tokens (CSS variables), components, sections, modal
assets/css/responsive.css  Breakpoint rules (1600 / 1100 / 992 / 768 / 576 / 400 px)
assets/css/animations.css  Hero entrance, scroll reveals, micro-interactions, reduced motion
assets/js/main.js          Header, mobile menu, anchors, reveals, appliance selector, carousel, sticky CTA
assets/js/booking.js       Booking modal: preselection + frontend validation (demo only)
assets/images/             Photos (WebP), appliance icons, logo mark (SVG), Belgium map (SVG)
assets/vendor/             Bootstrap, Bootstrap Icons, Plus Jakarta Sans (OFL)
```

## Suggested Blade split

Each section in `index.html` starts with a comment such as `SECTION: Hero (Blade: sections/hero.blade.php)`:

| Partial | Dynamic content |
|---|---|
| `partials/topbar`, `partials/header`, `partials/footer` | Email, phone, opening hours, navigation (config/settings) |
| `sections/hero` | Full width photo stage (copy, frosted glass service carousel) plus a trust strip (rates, no hidden costs, 24/24 en 7/7, heel België, Google score). Copy shortened from the live repair-clinic.be hero. Carousel: one slide per appliance; `data-appliance` must match the booking `<select>` values; logic in `initHeroServices()` in `main.js` |
| `sections/appliance-selector` | Appliance list. `data-appliance` must match the `<option value>` in the booking form |
| `sections/services` | Service cards (title, text, image, appliance key) |
| `sections/how-it-works`, `sections/why-us` | Static copy |
| `sections/reviews` | Review collection (Google Reviews API or CMS) |
| `sections/coverage-faq` | Cities and map pins (left/top in % of the map), FAQ items |
| `components/booking-modal` | Booking form |

## Backend integration points

### Navigation (header and mobile menu)
- Items: Diensten (dropdown with Wasmachine, Droogkast, Vaatwasser, Koelkast, Oven & Kookplaat), Tarieven, Over ons, Blogs, Contact. Dropdown and mobile accordion logic: `initNavDropdowns()` in `main.js`.
- Service and Tarieven/Contact links point to in-page anchors for the full page. While a target section is hidden (`hero-only`), `initAnchors()` falls back: a service link opens the booking modal with its `data-appliance` preselected, and `data-nav-fallback` names another anchor (`#hero-tarieven`, the trust strip) or URL.
- Over ons, Blogs and the Contact fallback link to the live pages (repair-clinic.be/over-ons, /blogs, /contact). In Laravel, replace these with `route()` helpers.

### 1. Booking form (`#bookingForm`, `assets/js/booking.js`)
- **The booking form is currently a demo.** After the input passes validation, the page shows a notice that nothing was sent. No data is transmitted, logged or stored: there is no fetch call, no localStorage and no cookies. The form also clears itself when the modal closes.
- Field names: `appliance`, `name`, `postcode`, `phone`, `email`, `description`, `consent`.
- Appliance values: `wasmachine`, `droogkast`, `vaatwasser`, `koelkast`, `oven-kookplaat`, `ander`.
- To connect the form:
  1. Set `action="{{ route('booking.store') }}"` and add `@csrf` in `index.html`.
  2. Replace `handleValidSubmit()` in `booking.js` with a real submission, either a POST via fetch with the `X-CSRF-TOKEN` header or a normal form post. Show the server's actual success or error message.
  3. Mirror the frontend rules on the server:
     - required fields
     - Belgian postcode `1000` to `9999`
     - Belgian phone number (`0`, `+32` or `0032` followed by 8 or 9 digits)
     - valid email address
     - description of 10 to 1000 characters
     - required consent
  4. Add a link to the privacy policy next to the consent checkbox. Add rate limiting or a honeypot against spam.
- Data protection (GDPR): decide on a retention period, who receives requests (email or CRM) and the processing basis.

### 2. Other dynamic content
- Google rating and reviews: load real reviews from an API or a CMS. The carousel scrolls automatically as soon as more cards are present than fit on screen.
- Prices, warranty, coverage, opening hours and payment methods should come from config or a CMS.
- Privacy policy and terms and conditions: the links are `href="#"` placeholders.
- The footer year is filled in by JS (`data-year`). In Blade, use `{{ date('Y') }}`.

## Content still to be confirmed by the client

Elements with a `data-verify` attribute still need approval; they look like normal finished UI. The visible "Te bevestigen inhoud" toggle has been removed from the top bar (a comment marks where it was). `initVerifyToggle()` in `main.js` still works if the button is restored, and `.show-verify` then highlights the marked content. Sample reviews always keep a small "Voorbeeldreview" caption.

| Content | Status |
|---|---|
| "Erkend hersteller" / "Gecertificeerde technici" | Recognition or certification not verified |
| 4.9/5, 82+ reviews, Google Rating 4.9/5 | Not verified |
| Call-out charge from €60 | From the design. The design also shows "Vanaf €50" on a service card; €60 is used everywhere here |
| 12 months warranty, original parts | Not verified |
| Three reviews (Marc D., Sophie V., Jan K.) | **Sample reviews** from the design, labelled "Voorbeeldreview". Replace with real reviews |
| Technicians in every province, city list | Not verified |
| Opening hours (Monday to Saturday, 08:00 to 18:00) | Not verified |
| Payment methods (Bancontact, Visa, Mastercard, cash) | Not verified |
| Phone number | +32 493 82 12 50 is used everywhere. The design's footer shows +32 493 82 12 **30**, which is probably a typo |
| FAQ answers | Written cautiously from the information above. Check them |

## Colour palette

The palette is defined as CSS variables at the top of `assets/css/style.css`: charcoal `#24272B`, copper `#C87941`, cream `#F5F0E8`, white `#FFFFFF` and gray `#858585`. A few tints and shades were derived for readable contrast (WCAG AA):

| Variable | Value | Use |
|---|---|---|
| `--rc-copper-strong` | `#A8622F` | Button and CTA fills behind white text |
| `--rc-copper-ink` | `#94552A` | Copper text on white or cream |
| `--rc-copper-light` | `#D99260` | Copper text on charcoal |
| `--rc-gray-text` | `#6B6B6B` | Small secondary text on light surfaces |
| `--rc-gray-on-dark` | `#A9A6A1` | Secondary text on charcoal |

`#C87941` itself is used for icons, borders, selected states, accent rules and stars. White text on it would only reach about 3.3:1, which fails AA.

## Images and licences

- **Hero photo** is the client-approved Option 2 (washer and dryer side by side, 1791 x 878). The original is kept as `assets/images/photos/hero-laundry.png.png` (not served). It is served as WebP through `<picture>`:
  - `rc-hero-laundry-1791.webp`, `rc-hero-laundry-1400.webp` and `rc-hero-laundry-960.webp`: the full frame, from 576px.
  - `rc-hero-laundry-phone.webp` (860 x 1008): a crop around both appliances with plain wall added on top for the text overlay, below 576px.

  Its size and position live in `assets/css/rc-hero.css`, scoped to `.rc-hero` on the hero section. To integrate elsewhere, copy the hero markup, that stylesheet and the four WebP files. Rollback: remove the `rc-hero` class and stylesheet link and point `<picture>` back to the previous `hero-appliance-*.webp` files, which are kept. For sharper results on large retina screens, supply the original at 2400px or wider and regenerate the files with the same crops.
- **Hero only mode:** `<body class="hero-only">` hides every section except the header and hero (code is kept). Remove the class to restore the full page. Menu and footer anchors point to hidden sections until then.
- **Hero copy** is shortened from the live repair-clinic.be hero and keeps every condition: repair first, replacement only when sensible, inspection costs deducted when the new appliance is bought through us, EUR 60 voorrijkost then EUR 14 per started quarter hour (excl. btw), no hidden costs, 24/24 en 7/7, heel België, "Bel nu, vandaag nog hersteld", Google 4.9. Rates and the Google score keep `data-verify` notes (the score should come from a live source). The warranty (4 to 12 months) and "82 reviews" from the earlier mock are not on the live hero and were left out.
- **Photos and appliance icons** were cropped from the supplied design (Google Flow) as temporary images. They are low resolution (the hero is 654 px wide), so they look soft on large and retina screens. The technician's shirt logo is also AI-garbled. **Replace them with high-resolution originals or real company photos.** Keep the filenames and update the `width`/`height` attributes.
- **Logo mark** (`logo-mark.svg`, plus the light variant `logo-mark-light.svg` for the footer) is redrawn from the design as a placeholder. Replace it with the official vector logo.
- **Belgium map** is based on "Belgium provinces blank.svg" by Jules Rohault de Fleury (Wikimedia Commons), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), restyled. The footer contains the attribution, which must stay.
- **Font:** Noto Sans (variable, Latin subset, `assets/vendor/fonts/noto-sans-latin-wght-normal.woff2`, via Fontsource), SIL Open Font License, copyright The Noto Project Authors. Weights: 700 main headings, 600 supporting headings, 500 navigation, 400 descriptions. The previous Plus Jakarta Sans file is no longer referenced and can be removed (also OFL, `OFL.txt`).

## Accessibility and motion

- Semantic sections and a skip link. All interactive elements are reachable by keyboard and have visible focus styles and touch targets of at least 44 px.
- The modal moves focus to the first empty field. Validation errors are linked to their fields via `aria-describedby` and `aria-invalid`.
- `prefers-reduced-motion` turns off all animations and smooth scrolling.

## Tested

Tested in Chrome via Playwright at 320, 375, 390, 768, 1024, 1440 and 1920 px:
- no horizontal overflow, console errors or broken images
- modal preselection from tiles and service cards
- validation, the demo notice and form reset
- FAQ deep link (`#tarieven`) and the accordion
- mobile menu, carousel and sticky CTA

Safari, Firefox and real touch devices have not been tested yet.
