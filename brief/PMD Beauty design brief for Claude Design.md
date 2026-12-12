# PMD Beauty design brief for Claude Design

Dec 11, 2026 · @Greg Azores

## Purpose and deliverable

Claude Design should produce six linked HTML mockup pages for the rebuilt PMD Beauty Shopify theme, each in desktop and mobile layouts, keeping the current brand but with a modern layout, larger readable type, golden-ratio spacing and purposeful motion.

**Pages to mock up**

1. Home page
2. Collection page (for example Best Sellers or Personal Microderm)
3. Blog index (the #BrilliantConfidence Report)
4. Single article
5. Product detail page (PDP), using the PMD Wave Pro as the example product
6. An extra "sections inspiration" page that shows reusable sections drawn from the competitor research: device finder quiz, bundle cards, trust block with clinical stats, before and after slider, testimonial cards, free-shipping progress bar, concern tiles, and a press strip

**What the mockups are for.** They fix the look, section order and component behaviour before any Liquid is written. Each section becomes a Dawn-style theme section later, so every section must be self-contained, with its own settings in mind (heading, image, link, colour scheme) and no dependency on third-party apps.

**Format requirements**

- Plain HTML, CSS and a small amount of vanilla JavaScript; no frameworks and no external libraries except fonts.
- One shared `tokens.css` and one shared `components.css` used by all six pages, so changing a token updates every page.
- Shared header, announcement bar and footer on every page; pages link to each other through the navigation.
- Responsive from 360 px to 1440 px, designed mobile-first, with a clearly designed 390 px mobile layout and a 1440 px desktop layout for each page.
- Currency and default market: United States, prices in USD with a `$` sign.
- Real product names, prices and copy from the Content section, not lorem ipsum.

**Inputs to supply with this brief:** the logo file, the screenshots of the live site (home, collection, blog, article, five product pages, mega menus and cart drawer), and the competitor notes in the project brief.

**What a good result looks like**

- A visitor can tell within five seconds what PMD sells, why it is credible (dermatologist developed, 20-year warranty, clinical testing) and what to do next.
- The pages feel current next to Foreo, NuFACE and CurrentBody while still looking like PMD: soft pink, magenta accents, lowercase `pmd` wordmark, warm lifestyle photography.
- Every text and colour pairing passes WCAG 2.2 AA, as checked in the Brand colours section.

## Brand guide (seventh deliverable)

Claude Design should also produce `brand-guide.html`, a living reference for the PMD Beauty look, so any section or block added to the theme later follows the same rules. It is built from the same `tokens.css` and `components.css` as the six pages, so it can never drift from them.

**Contents of the guide**

| Part | What it shows |
| --- | --- |
| 1. Brand essence and voice | Tagline #BrilliantConfidence, audience, tone (expert, warm, confident, never clinical jargon or hype), writing rules, and a short do and don't list for headlines, buttons and claims |
| 2. Logo and favicon | Approved versions, clear space, minimum sizes, backgrounds it may sit on, favicon set, and misuse examples (recoloured, stretched, on the pink band) |
| 3. Colour | Swatches with hex, token name and role; the brand pink and accent split; feedback colours; a contrast matrix showing which text and background pairings pass and which are forbidden; suggested proportions per page |
| 4. Typography | Lato and Playfair Display specimens, the full type scale with tokens, heading and body hierarchy, line length and capitalisation rules |
| 5. Spacing and layout | Spacing scale drawn to size, container and gutters, the 1.618fr : 1fr split, aspect ratios, grid for products and articles |
| 6. Imagery | Photography direction (warm skin close-ups, devices on white or pale grounds, real people), crop ratios, alt-text rules with examples, placeholder conventions |
| 7. Iconography and shape | Icon style and size, radius, shadow and border tokens |
| 8. Components | Every component from the Global components section with all states (default, hover, focus, active, disabled, loading, error), plus forms, accordions, tabs, notices, rating stars and price display |
| 9. Section patterns | The reusable section layouts used on the six pages (hero, feature split, product row, tile grid, stat band, testimonial, bundle, FAQ), with rules for background rhythm, when to use the pink band, and heading, intro, content and call-to-action structure |
| 10. Motion | Motion tokens, the catalogue of effects, and the reduced-motion rule |
| 11. Accessibility checklist | A pre-merge checklist for any new section: contrast, targets, focus, headings, alt text, keyboard, reduced motion |
| 12. Theme mapping | How each token maps to a Dawn CSS variable and theme setting, naming rules for new sections and blocks (for example `section-feature-split`), and the settings every section must offer: heading, text, image with alt, link, colour scheme |
| 13. How to add a new section | A short, numbered recipe from idea to approved section |

**Format:** a single scrolling page with a sticky side contents list, live specimens (real buttons, real cards), a copy button on every hex and token, and a print-friendly stylesheet. It uses the same accessibility rules as the other pages.

**Markdown copy for Claude Code.** Alongside the HTML guide, ask for `BRAND_GUIDE.md`: the same rules in plain text, with token tables and do and don't lists. Save it in the theme repository as `docs/BRAND_GUIDE.md` so Claude Code reads it at the start of each session and checks new sections against it. The HTML version is for people; the Markdown version is for the build.

**Later option.** After the mockups and guide are approved, the same tokens, components and guidelines can be turned into a Design System artifact in Claude, which stores them in one browsable place that future designs build on.

## Brand colours and contrast check

The brand palette is soft pink with a magenta accent on neutral greys, and most pairings pass WCAG 2.2 AA, but four need rules: `#777777` text is just under 4.5:1, `#B3B3B3` is too light for text or input borders, `#F7CED8` is never readable as text or a border, and `#D6006D` fails on pink at normal text size. The feedback colours below were chosen to fit the palette and all pass.

**Palette and roles**

| Token | Hex | Role |
| --- | --- | --- |
| `--color-accent` | `#F7CED8` | Primary brand colour: soft pink fills for banners, bands, secondary buttons, tiles |
| `--color-accent-alt` | `#D6006D` | Text-size magenta: links, sale prices, small emphasis, active nav text, white-label button fills and hover states (5.15:1 on white). Pairs with the brand pink below |
| `--color-text-strongest` | `#333333` | Headings and high-importance text |
| `--color-text-strong` | `#4D4D4D` | Body text |
| `--color-text-medium` | `#6B6B6B` | Secondary text, labels, captions (adjusted from `#777777`, see below) |
| `--color-border-subtle` | `#B3B3B3` | Decorative dividers only, never text |
| `--color-border-control` | `#8C8C8C` | Borders of inputs, checkboxes and other controls (needs 3:1) |
| `--color-base-subtle` | `#E1E1E1` | Card backgrounds, section separation |
| `--color-base-lighter` | `#F2F2F2` | Alternating section backgrounds |
| `--color-base` | `#FFFFFF` | Primary page background |
| `--color-success` | `#1E7B4B` on `#E7F4EC` | Success messages, in-stock, applied discount |
| `--color-info` | `#1F5FA8` on `#E8F0FA` | Neutral notices, shipping information |
| `--color-alert` | `#B3261E` on `#FCE9E8` | Errors and critical messages (the brief's "Alert" is treated as the error colour) |
| `--color-warning` | `#8A5700` on `#FFF4D6` | Cautions such as low stock or disclaimers |
| `--color-rating` | `#FF007F` | Filled rating stars, matching the current site; empty stars use `#8C8C8C` |

Notices always pair colour with an icon and text, so colour is never the only signal. The error red is deliberately a different hue from the brand magenta.

**Brand pink `#FF007F` (`--color-brand-pink`)**

The logo colour is the brand pink and is used for graphics and large type; `#D6006D` stays as the text-size accent. The two sit close together visually, so customers read them as one pink.

- **Allowed:** the logo, display headings and any text of 24 px or more (or 19 px bold), meaningful icons, filled rating stars, section-title underline bars, progress bars, active-tab indicators, borders and decorative shapes.
- **Not allowed:** body-size text, link text, prices, white text on a `#FF007F` fill, and text of any size on `#F7CED8`.
- **Contrast:** 3.78:1 on white (passes 3:1 for large text and graphics, fails 4.5:1 for normal text), 3.37:1 on `#F2F2F2`, and 2.66:1 on `#F7CED8`, which fails even for graphics, so on the pink band use `#D6006D` or `#333333` instead.
- Rating stars use `#FF007F` filled and `#8C8C8C` empty, and the numeric rating and review count always appear in text next to them.

**Contrast results** (calculated with the WCAG formula; normal text needs 4.5:1, large text and interface graphics need 3:1)

| Pairing | Ratio | Verdict and rule |
| --- | --- | --- |
| `#333333` on `#FFFFFF` | 12.63 | Pass. Headings |
| `#4D4D4D` on `#FFFFFF` | 8.45 | Pass. Body text |
| `#4D4D4D` on `#F2F2F2` / `#E1E1E1` | 7.55 / 6.46 | Pass. Body text on grey sections and cards |
| `#777777` on `#FFFFFF` | 4.48 | Fails by 0.02. Use `#6B6B6B` instead (5.33 on white, 4.76 on `#F2F2F2`) |
| `#B3B3B3` on `#FFFFFF` | 2.10 | Fails for text and for control borders. Decorative dividers only |
| `#8C8C8C` on `#FFFFFF` | 3.36 | Pass for control borders and empty stars |
| `#D6006D` on `#FFFFFF` | 5.15 | Pass. Links, prices, small magenta text |
| `#FFFFFF` on `#D6006D` | 5.15 | Pass. White text on magenta buttons and hover states |
| `#D6006D` on `#F2F2F2` | 4.60 | Pass, narrowly |
| `#D6006D` on `#F7CED8` | 3.62 | Fails for normal text. Large text (24 px, or 19 px bold) and icons only; otherwise use `#A8005A` (5.25) |
| `#333333` on `#F7CED8` | 8.89 | Pass. Text on pink banners and pink buttons |
| `#F7CED8` on `#FFFFFF` | 1.42 | Never use as text, icon or border; fills only |
| `#FFFFFF` on `#333333` | 12.63 | Pass. Announcement bar and dark buttons |
| `#1E7B4B` / `#1F5FA8` / `#B3261E` / `#8A5700` on white | 5.26 / 6.44 / 6.54 / 6.10 | Pass |
| Same four on their tinted backgrounds | 4.65 / 5.61 / 5.59 / 5.56 | Pass |

**Button rules (to confirm)**

- Primary conversion buttons (Add to cart, Checkout) are dark `#333333` with white text, as on the live site, and turn `#D6006D` on hover and focus-visible.
- Secondary buttons (Shop now, Learn more, banner links) use the brand pink `#F7CED8` with `#333333` text and turn `#D6006D` with white text on hover.
- Every button has a visible 3:1 focus ring, for example a 2 px `#333333` outline with a 2 px white offset, and the hover look is repeated for keyboard focus.

**Logo**

The supplied logo is the lowercase `pmd` wordmark with a registered mark, in hot pink `#FF007F` on a transparent background, as a 300 by 152 px PNG.

- Use the logo exactly as supplied; do not recolour it to `#D6006D`. Logos are exempt from WCAG text contrast, but at 3.78:1 on white it should not be used for text, only as the wordmark.
- The wordmark pink (`#FF007F`) is the brand pink and is slightly brighter than the accent text colour (`#D6006D`); the darker accent stays the colour for links, prices and white-label buttons so they pass contrast. Decided 11 Dec 2026: the logo colour becomes the brand pink token.
- On dark backgrounds (`#333333`) use the same pink logo if contrast is at least 3:1 (it is, 3.34:1) or a white version; on the pink `#F7CED8` band, use a dark `#333333` or white version, since pink on pink disappears.
- Height 32 px in the header (24 px minimum on mobile), with clear space equal to the height of the letter "m" on all sides.
- The file is too small for sharp display on high-density screens. Replace it with an SVG, or a PNG at least 600 px wide, before the theme is built; use the current PNG only as a placeholder in the mockups.

**Favicon**

The logo family is used for the favicon, but not the full wordmark. The wordmark is about twice as wide as it is tall, so at 16 to 32 px the three letters shrink to a few pixels each and blur together. Use a square version instead:

- A lowercase pink "p" cut from the logo, or `pmd` set in white on a `#FF007F` rounded square. Check whether PMD already has an official icon; any new lettermark needs brand approval.
- Files: an SVG (scales to any size), a 32 px and a 48 px PNG (Google search results use multiples of 48), a 180 px `apple-touch-icon` on a solid background (iOS fills transparency with black), and 192 px and 512 px PNGs for a web manifest.
- Keep it recognisable on both light and dark browser tabs; hot pink works on both. In Shopify, the favicon is set in the theme settings (Online Store, Themes, Customize, Theme settings) and Shopify generates the sizes from one image of at least 32 by 32 px, so upload the 512 px version.

## Typography, spacing and layout tokens

The mockups use Lato at 18 px body size, a type scale that steps by about 1.272 (the square root of the golden ratio), and a spacing scale that multiplies by 1.618 at each step. The live theme's body and heading font setting is Lato Regular, loaded from Google Fonts; the serif capitals in current promotional banners look like Playfair Display, which also appears in the site's font requests, so it is proposed here for display headings. Please confirm both fonts.

**Type scale** (Lato unless noted; sizes are desktop / 390 px mobile)

| Token | Desktop | Mobile | Line height | Use |
| --- | --- | --- | --- | --- |
| `--text-display` | 60 px | 38 px | 1.1 | Home hero headline (Playfair Display, sentence case) |
| `--text-h2` | 47 px | 32 px | 1.15 | Section headings |
| `--text-h3` | 37 px | 26 px | 1.2 | Sub-sections, feature titles |
| `--text-h4` | 29 px | 23 px | 1.25 | Card titles, menu headings |
| `--text-lead` | 23 px | 20 px | 1.5 | Intro paragraphs, banner subtext |
| `--text-body` | 18 px | 18 px | 1.6 | All body copy |
| `--text-ui` | 16 px | 16 px | 1.4 | Navigation, buttons, labels, form fields, prices on cards |
| `--text-small` | 14 px | 14 px | 1.5 | Legal text, captions, review dates only |

Headings use Lato Bold or Playfair Display Regular; body uses Lato Regular with Bold for emphasis. Sizes use `rem` and fluid `clamp()` so text scales with the browser setting. No text smaller than 14 px, and no body text below 18 px. Keep line lengths between 60 and 75 characters.

**Spacing scale** (base 8 px, each step times 1.618)

| Token | Value | Typical use |
| --- | --- | --- |
| `--space-1` | 8 px | Icon gaps, tight inline spacing |
| `--space-2` | 13 px | Label to field, small gaps |
| `--space-3` | 21 px | Card padding, grid gap on mobile, page gutter on mobile |
| `--space-4` | 34 px | Grid gap on desktop, page gutter on desktop, heading to content |
| `--space-5` | 55 px | Section padding on mobile, space between blocks |
| `--space-6` | 89 px | Section padding on desktop |
| `--space-7` | 144 px | Hero and feature-band padding on large screens |

**Layout**

- Page container 1,280 px maximum, centred, with 21 px gutters on mobile and 34 px on desktop; the header, announcement bar and some banners run full width.
- Reading column for articles and long copy: 720 px, with a sidebar of about 445 px so the pair keeps a 1.618 : 1 relationship.
- Two-column feature sections split 1.618fr : 1fr (61.8 percent : 38.2 percent) and alternate sides down the page; they stack on mobile with the image first.
- Product grids stay equal columns for scanning: 4 columns on desktop, 3 on tablet, 2 on mobile.
- Aspect ratios: wide banners 1.618 : 1 on desktop and 4 : 5 on mobile; product-card images 1 : 1; portrait lifestyle tiles 1 : 1.618.
- Where the golden ratio hurts readability, a tap target or a product crop, usability wins.

**Shape, depth and motion tokens**

| Token | Value |
| --- | --- |
| `--radius-s` / `--radius-m` / `--radius-l` / `--radius-pill` | 8 px / 13 px / 21 px / 999 px (buttons and chips are pills or 8 px; cards 13 px; large tiles 21 px) |
| `--shadow-card` | `0 8px 21px rgba(51, 51, 51, 0.08)` resting; `0 13px 34px rgba(51, 51, 51, 0.14)` on hover |
| `--duration-fast` / `--duration-base` / `--duration-slow` | 150 ms / 250 ms / 400 ms |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` |
| `--reveal-distance` / `--stagger` | 21 px / 55 ms |
| Focus ring | 2 px `#333333` outline with 2 px white offset, visible on every focusable element |

## Current site review

The live site has strong content structure (concern-first menus, trust points, a rich product page) but presents it in small type, long pages and stacked bars, so the redesign keeps the structure and changes the presentation. This review is from the screenshots supplied on 11 Dec 2026 (home, collection, best sellers, blog, article, five product pages, three mega menus and the cart drawer); the black Shopify preview bar in them is not part of the site.

| Area | Keep | Change |
| --- | --- | --- |
| Header | Dark announcement bar with code and "See Offers"; magenta lowercase `pmd` wordmark; pink utility bar with search, "Free US Shipping", help, account and cart count | Three horizontal bars plus a magenta "Compare Products" bar take about 170 px before any content. Merge utility and main nav into one sticky bar; nav text is about 14 px and should be 16 px or larger |
| Mega menus | The four-way split on Shop (By Collection, By Category, By Treatment, By Skin Concern), and the Learn menu with treatments, tutorials, compare devices, HSA/FSA and clinical studies | Shop lists about 60 links in plain text and promo tiles carry their text inside the image. Group into fewer visual groups with product thumbnails, and make tile text live HTML |
| Category row | Icon carousel of device families (Personal Microderm, Clean, Wave Pro, Reflect Pro, SilkSteam Pro, SMAS, Kiss, Gua Sha) | Use larger images and a visible active state; carousel needs keyboard and pause controls |
| Trust strip | 20-year warranty, free US shipping, buy now pay later, money-back guarantee, expert guidance | Currently small icons with tiny text; make it a readable row near the top of home and product pages |
| Home | "Trending Now" product row; "Real Results from Real People"; UGC video tiles; "What Sets Us Apart" cards (skin-first innovation, dermatologist developed, proven performance, 20-year warranty); Shop by Collection tiles; #BrilliantConfidence banner; newsletter | Opens with a promotional banner and no statement of what PMD is. The 13-tile Shop by Collection grid has light labels on photos with weak contrast, and testimonial text is small and grey. Add a clear value statement, a device finder, and bundle cards |
| Collection | Section groups (Personal Microderm, Pro, Elite, Specials), ratings with counts, colour swatches, award badges, "Top products" carousel | Heading repeats twice, 12 near-identical $20 replacement-disc cards fill the page, award badges stack over product photos, and full-width dark "Add to cart \| $159" bars dominate. Add filters and sort, a shorter page, and cards that show name, rating, price and swatches clearly |
| Product page | Sticky section tabs (Benefits, About the tech, How to use, Tips and tricks, FAQs, Reviews); Dr. Mark B. Taylor story; three trust icons; step-by-step guides; press quotes; FAQ; "Talk to a Master Esthetician"; review histogram with quality and value ratings and photo reviews; "Complete your skincare ritual"; "You may also love" | Very long and heavy: banner text is baked into images, three video tiles repeat the same concern pattern, small light-grey body copy, and reviews take over half the length. Keep the content but break it into scannable bands with consistent spacing |
| Blog | Pink report banner, search and topics sidebar, category circles with devices at the bottom | Every card says "Read More Here", which tells screen-reader users nothing; pink band and dark buttons feel heavy. Use the article title as the link and a short "Read article" label |
| Article | Left reading column with a sidebar of search, topics and recent posts; "More posts like this" on a pink band | Narrow, small body text; make it 18 px in a 720 px column and add a table of contents, product mentions and an end-of-article product row |
| Cart drawer | Pink "Your cart" header, free-gift and subscription lines, discount code, subtotal with savings, Checkout+ (free returns and package protection) | Dense; repeated product lines with $0.00 gifts confuse; add a free-shipping progress bar, clearer line grouping and larger quantity controls |
| Overlays | The 25 percent off promotion | A permanent "GET 25% OFF" pill sits bottom-left over content; move offers into the announcement bar and a dismissible, accessible dialog that does not trap focus |

**Brand cues to preserve:** the pink band headers, magenta accent text and underline on section titles, the lowercase `pmd` wordmark, warm close-up lifestyle photography, devices on white or pale backgrounds, and the #BrilliantConfidence tagline.

## Global components

These components appear on every page and should be designed once, then reused, so the mockups share one visual system. Each shows its default, hover, focus, active and (where relevant) loading and empty states.

| Component | Anatomy | Behaviour and states |
| --- | --- | --- |
| Announcement bar | Dark `#333333` strip, white 16 px text: "Free US shipping over $75 \| Holiday offer" with a "See offers" link; pause button if it rotates | One message visible at a time, up to three; rotation off by default or with a visible pause; closes with a labelled button |
| Header | One sticky bar: `pmd` wordmark left, main navigation centre, search, account, cart (with count badge) right; mobile shows menu button, wordmark, search and cart | Hides on scroll down and returns on scroll up; gains a soft shadow once the page scrolls; active page marked with a magenta underline; 64 px tall on desktop, 56 px on mobile |
| Mega menu (Shop) | Four columns (By Collection, By Category, By Treatment, By Skin Concern) with a featured product tile on the right; "Shop all" link in each column | Opens on hover or focus with a 150 ms delay, closes on Escape; arrow keys move between links; mobile uses a drill-down drawer with a visible Back button |
| Mega menu (Learn, About Us) | Learn: treatments, expert tutorials, compare devices, HSA/FSA, clinical studies, with two image tiles; About Us: Who We Are links with two tiles | Tile text is live HTML over the image with a gradient for contrast; same keyboard behaviour |
| Search | Search field in the header opens a full-width panel with suggested searches, product results with image, name, price and rating | Results update as you type with a live-region announcement ("6 results"); Escape closes and returns focus |
| Device family row | Circular images of device families with names under them (Personal Microderm, Clean, Wave Pro, Reflect Pro, SilkSteam Pro, SMAS, Kiss, Gua Sha) | Horizontal scroll with snap, visible arrows, current item highlighted; appears under the header on collection pages |
| Trust strip | Five items with icons: 20-year warranty, free US shipping, buy now pay later, money-back guarantee, expert guidance | 16 px text, icon plus label, wraps to a two-column grid on mobile; no tooltip-only information |
| Buttons | Primary conversion: dark `#333333` with white text; secondary: pink `#F7CED8` with dark text; text link: magenta, underlined | Hover and focus turn magenta `#D6006D` with white text; 44 px minimum height; loading state shows a spinner and the label stays readable; disabled state uses outline only |
| Product card | Square image (1 : 1) with second-image swap on hover, up to two badges (Best seller, Sale), name, colour swatches, star rating with count, price with any strikethrough, quick-add button | One award badge at most; sale price magenta with the original struck through and a "Save $" text for screen readers; whole card is one link with the name as the link text; rating text "4.5 out of 5, 711 reviews" |
| Product badges | Small pills: Best seller, New, Sale, Sold out | Text always present; never colour only; maximum two per card |
| Cart drawer | "Your cart" header in pink, free-shipping progress bar, line items (image, name, plan or gift note, quantity stepper, remove), discount code field, subtotal with savings, "Checkout+" protection option, dark Checkout button | Slides in from the right in 250 ms, traps focus while open, returns focus to the cart button on close, announces "Item added to cart"; empty state shows best sellers |
| Newsletter | Heading "Sign up and unlock 30% off your order", email field with visible label, Sign up button, consent text | Inline success and error messages with icons; no popup on first load |
| Footer | Wordmark, newsletter, link columns (Shop By, Help, Company), social icons with labels, payment icons, legal line | Pink-tint top band optional; link text 16 px; payment icons have text alternatives |
| Sticky mobile add-to-cart | On the product page, a bottom bar with price, selected colour and Add to cart once the main button scrolls out of view | Does not cover the footer or cookie notice; 44 px target |
| Toasts and notices | Small panels using the success, info, alert and warning colours with an icon and text | `role="status"` for success and info, `role="alert"` for errors; dismiss button labelled |

## Page specifications

Each page lists its sections in order. Every section is a standalone block that will become a theme section, with its own heading, image and link settings.

**1. Home page**

1. Hero: full-width lifestyle image with a live-text headline, one line of support copy, a primary "Shop now" and a secondary "Find your device" button; 1.618 : 1 on desktop, 4 : 5 on mobile. The current promotion appears in the announcement bar, not baked into the image.
2. Trust strip: warranty, shipping, buy now pay later, money-back guarantee, expert guidance.
3. Device finder: "Which PMD is right for you?", three or four concern tiles (Fine lines, Breakouts, Dull skin, Firmness) that lead into a short quiz.
4. Trending now: product row of four cards with arrows, swipe and keyboard support.
5. Shop by concern: six large image tiles at 1 : 1.618 with live labels.
6. Feature band: dermatologist story with Dr. Mark B. Taylor, 1.618fr : 1fr split, a clinical stat row (for example percent improvement with study size and duration, taken from PMD's own data).
7. Bundle and save: three bundle cards that list contents and show the saving.
8. What sets us apart: four cards (skin-first innovation, dermatologist developed, proven performance, 20-year warranty).
9. Real results: before and after slider with testimonial cards and verified-buyer labels.
10. UGC and press strip: review videos or photos, then publication logos with quotes.
11. \#BrilliantConfidence banner with a story link.
12. Newsletter band and footer.

**2. Collection page** (Best Sellers)

1. Page header: breadcrumb, H1, one-sentence description, product count.
2. Device family row.
3. Toolbar: filter button (a drawer on mobile, a left panel on desktop), sort, and layout toggle; filters are Shopify's native Search and Discovery filters (concern, device type, price, availability, rating).
4. Product grid: 4 columns on desktop, 2 on mobile, with an editorial promo tile after the first row; load more with a count ("Showing 12 of 28").
5. Grouped shelves such as Devices, Skincare, Accessories and Refills with collapsible headings, so replacement parts do not bury devices.
6. Compare products tray: appears after selecting two to four devices.
7. SEO text and FAQ at the bottom, then the newsletter and footer.

**3. Blog index** (the #BrilliantConfidence Report)

1. Pink header band with H1 and one-line intro.
2. Featured article: large image at 1.618 : 1 with title, date, reading time and excerpt.
3. Topic chips (#BrilliantConfidence movements, At-home spa treatments, Beauty technology, Customer stories) with a search field.
4. Article grid of three columns on desktop and one on mobile; each card has image, date, title as the link, two-line excerpt and reading time.
5. Pagination with numbered links and Previous and Next.
6. Device circles row (Kiss system, Clean, Personal Microderm and others) as a shop link band.

**4. Single article** (example: "How to define your jawline with at-home tools and massage")

1. Breadcrumb, H1, date, author line, reading time and share links.
2. Wide hero image, then a 720 px reading column at 18 px with a sticky table of contents on the right on desktop.
3. In-article elements: pull quote, tip callout (info colours), a product mention card, and an image with caption.
4. End of article: "Products mentioned" row of three cards, author note, and "More posts like this" on a pink band.
5. Back to blog link, newsletter and footer.

**5. Product detail page** (PMD Wave Pro, $129)

1. Breadcrumb, then a two-column layout (1.618fr : 1fr): gallery on the left with thumbnails and a zoom view, buy box on the right.
2. Buy box: title, rating with review count, price, colour swatches, short benefit list, subscription option where relevant, quantity, dark Add to cart, pay-later line, free shipping and 20-year warranty note, and a trust row; badges (FDA, HSA/FSA, award) sit under the title, not over the photo.
3. Section tab bar that sticks under the header: Benefits, How it works, How to use, Results, FAQs, Reviews.
4. Benefits band: three icon cards (proven performance, dermatologist developed, skin-first innovation) with live text.
5. Video block: poster image, play button, and concern chips.
6. Before and after with the study note.
7. Meet Dr. Mark B. Taylor band.
8. How it works: three-step technology explainer with icons (Extract, Infuse, Lift for Wave Pro).
9. How to use: step carousel with numbered cards and a transcript link for the video.
10. Tips and tricks, press quotes, FAQ accordion.
11. "Talk to a Master Esthetician" consultation call to action.
12. Reviews: rating summary with histogram, quality and value scores, filters, photo reviews and review cards with brand replies.
13. Disclaimer in small text, "You may also love" and "Complete your skincare ritual" carousels.
14. Sticky add-to-cart bar on mobile.

**6. Sections inspiration page** ("Section library")

One long page that shows each of these as a labelled block, each with a short note on where it came from:

- Device finder quiz in three steps with progress, answer cards, and a results screen that adds the kit to cart (Therabody, NuFACE, Foreo)
- Bundle cards with contents and "Save $" line (Foreo, ZIIP, CurrentBody)
- Post-add-to-cart "Bundle and save" panel and free-shipping progress bar (CurrentBody)
- Clinical stat blocks with study size and duration (ZIIP)
- Trust badge row and independent testing banner (CurrentBody, ZIIP)
- Before and after swipe slider (borboleta)
- Verified-buyer testimonial cards (borboleta, NuFACE)
- Concern-first tiles (Foreo, Silk'n)
- Press logo strip with pull quotes (ZIIP, NuFACE)
- Edition tags and hover image swap on product cards (Therabody)
- Stacked offers bar (NuFACE)
- Looping video hero with a visible pause button (ZIIP)
- Numbered feature pillars (ZIIP)

## Motion and interaction

The mockups should feel alive but calm: soft fades and rises, tactile hover states and smooth page transitions, all built with CSS and a very small amount of JavaScript, and all switched off for visitors who ask for reduced motion. Only `transform` and `opacity` are animated, so nothing causes layout shift or slows scrolling.

| Element | Trigger | Effect | Timing |
| --- | --- | --- | --- |
| Page transitions | Navigating between the six pages | Cross-fade of the page body; the clicked product image morphs from the collection card into the product page gallery (shared element, using the View Transitions API with a plain fade as fallback) | 300 ms |
| Section reveals | Section scrolls 15 percent into view | Content fades in and rises 21 px; children in a grid stagger by 55 ms; plays once | 400 ms each |
| Hero | Page load | Image settles from 105 percent to 100 percent scale while the headline fades up; no looping motion | 1,000 ms once |
| Header | Scroll direction | Hides on scroll down, slides back on scroll up; shadow fades in after 8 px of scroll | 250 ms |
| Mega menu | Hover or focus on a nav item | Panel fades and drops 8 px; columns stagger lightly; closes with Escape | 150 to 250 ms |
| Product card | Hover or keyboard focus | Second image cross-fades in, card lifts 4 px with the stronger shadow, quick-add button slides up from the bottom of the image | 250 ms |
| Buttons | Hover and focus | Fill colour sweeps from left to right to magenta, label colour switches to white, arrow nudges 4 px | 250 ms |
| Text links | Hover and focus | Underline draws from left to right in magenta | 250 ms |
| Add to cart | Click | Button changes to "Added" with a check icon, cart count badge pops once, cart drawer opens | 400 ms |
| Cart drawer | Open and close | Slides in from the right over a dimmed overlay; line items fade in with a stagger | 250 ms |
| Free-shipping bar | Cart change | Progress fill animates to the new value; a short message appears at the threshold | 400 ms |
| Sticky product tabs | Scroll | Active tab underline slides to the section in view; clicking scrolls smoothly with the header offset | 250 ms |
| Accordions (FAQ, product details) | Click | Height eases open, plus icon rotates to a minus | 250 ms |
| Quiz | Answer selected | Selected card fills pink with a check; next step slides in from the right; progress bar advances | 250 ms |
| Before and after slider | Drag, touch or arrow keys | Handle follows the pointer; keyboard arrows move by 5 percent; labelled "Before" and "After" | Immediate |
| Clinical stats | Scroll into view | Numbers count up once | 1,000 ms |
| Press and review strip | Always visible | Slow horizontal drift with a visible pause button; stops on hover and focus | 40 s loop |
| Image zoom | Hover on product gallery (desktop) or tap (mobile) | Smooth zoom with pan; Escape closes | 250 ms |
| Skeleton loading | Product grid or search results loading | Soft shimmer on placeholders, replaced by content with a fade | Until loaded |

**Rules for all motion**

- A "Reduce motion" switch in the footer of the mockups, on top of `prefers-reduced-motion: reduce`, turns every effect above into an instant state change; the page transition becomes a normal navigation.
- Nothing flashes more than three times per second; nothing moves automatically for more than five seconds without a pause control.
- Hover effects appear on keyboard focus too, and touch devices get no hover-only features.
- Parallax is limited to one subtle image effect on desktop, and is off on mobile.
- Animations use the duration and easing tokens in the Typography section, so the whole site can be retuned in one place.
- Mockups should show motion that works in a plain browser; if an effect cannot be shown without a library, describe it in a short note beside the section instead.

## Accessibility and technical rules for the mockups

The mockups are the reference for the theme, so they must already meet WCAG 2.2 Level AA and the performance goals; fixing these later in Liquid would repeat the work.

**Accessibility**

- Semantic structure: one `<h1>` per page, ordered headings, and `header`, `nav`, `main` and `footer` landmarks, with a visible "Skip to content" link as the first focusable element.
- Colour and contrast follow the Brand colours section; no pairing outside the passing list.
- Targets are at least 44 px high and never below 24 by 24 CSS px; spacing between adjacent targets prevents mis-taps.
- Visible focus ring on every interactive element, never hidden behind the sticky header or drawer.
- All text is live HTML, including text over images (use a gradient or scrim to keep 4.5:1); no text baked into images.
- Images have meaningful `alt` text or empty `alt` when decorative; icons that carry meaning have labels.
- Carousels, sliders and tabs have visible previous and next buttons, work with arrow keys and swipe, show position ("Slide 2 of 5"), and do not autoplay.
- Mega menu, search panel, cart drawer and any dialog follow the standard keyboard pattern: focus moves in, is contained while open, Escape closes, and focus returns to the trigger.
- Forms have visible labels, descriptive errors linked to fields, and no placeholder-only labels.
- Links have descriptive text; no repeated "Read more" or "Learn more" without context (use the article or product name in the link or an `aria-label` that starts with the visible words).
- Video has a pause control, captions and a transcript link; no sound on load.
- Layout works at 200 percent zoom and 320 px width without horizontal scroll, and with user text-spacing changes.

**Technical**

- Mobile-first CSS using the tokens file; container queries or media queries at 600, 900 and 1200 px.
- Images use `srcset`-style responsive sources, explicit width and height (or `aspect-ratio`) so nothing shifts, the first hero image is eager and everything else lazy-loads; use placeholder images of the right ratio if real photos are unavailable, and say so.
- No third-party scripts, trackers, chat widgets or popups in the mockups.
- Fonts: Lato and Playfair Display from Google Fonts with `font-display: swap`, limited to the weights used.
- Keep each page under roughly 150 KB of HTML, CSS and JavaScript combined, excluding images, as a proxy for the performance target of Lighthouse 90 or higher.
- File structure: `index.html`, `collection.html`, `blog.html`, `article.html`, `product.html`, `sections.html`, plus `css/tokens.css`, `css/components.css`, `js/main.js` and an `images/` folder; relative links so the folder opens locally.

## Content, products and trust facts

The mockups use real PMD names, USD prices and copy read from the screenshots, so they look like the actual store. Prices below were read from small screenshots dated 11 Dec 2026 during a 25 percent off promotion; confirm them against the live store before anything is shown externally.

**Products and prices (USD, default market)**

| Product | Price | Notes |
| --- | --- | --- |
| PMD HIFU | $1,300 | Top-priced device |
| PMD LED Mask | $399 | FDA and HSA/FSA badges |
| PMD SMAS Lifting Massage Band | $159 | Jawline and lift |
| Personal Microderm Classic | $159 | Colour options |
| Personal Microderm Pro | $199 | Colour options |
| Personal Microderm Elite Pro | $299 | Award badges |
| PMD Clean | $99 | Sonic cleansing, many colours |
| PMD Clean Pro RQ | $179 |  |
| PMD LED Clean Acne | $229 | Blue light, HSA/FSA |
| PMD LED Clean Redvolution | $229 | Red light |
| PMD Clean Body | $159 | Colour options |
| PMD Wave Pro | $129 | Extract, Infuse and Lift modes; the example product page |
| PMD Kiss System | $139 | Lip care |
| PMD SilkSteam Pro | $159 | Facial steamer |
| PMD Reflect Pro | $119 | Lighted mirror |
| PMD Gua Sha RQ | $45 |  |
| Resurface & Lift Bundle | $312.30 (was $347) | Sale bundle example |
| Daily Cell Regeneration System | $79 | Skincare set |
| radiant 20% Vitamin C Serum | $80 |  |
| recovery Anti-Aging Collagen Infused Sheet Mask | $30 (set of 5) |  |
| silversilk Pillowcase | $99 |  |
| Replacement discs | $20 | Sold in sets by coarseness and colour |

The lower-case names (radiant, recovery, silversilk) are the brand's own styling.

**Promotions and shipping:** "Stocking Stuffers | 25% off sitewide with code HOLIDAY", free US shipping, buy now pay later, and a 30 percent off first-order newsletter offer. Mockups should show the offers in the announcement bar and newsletter block, not baked into images.

**Trust facts that may be used**

- 20-year warranty on devices
- Dermatologist developed, with Dr. Mark B. Taylor and master estheticians
- Clinically tested products; "Innovating since 2003" (footer); founded in 2010
- HSA/FSA eligible on selected devices; money-back guarantee; free US shipping
- Award and press logos seen on the site: Reader's Digest, Forbes, NewBeauty, marie claire, Cosmopolitan, InStyle, Bridal Guide, Daily Mail, well+good, PureWow, Elite Daily
- Brand line: #BrilliantConfidence, and "We understand how challenging it can be to feel confident when facing persistent skin issues. You deserve to feel brilliant!"

Do not invent statistics, study results or medical claims. Where a number is needed (for example clinical results), use a clearly marked placeholder such as `[X]%` with a note, to be replaced with PMD's approved data.

**Sample blog titles for the blog and article pages:** How to deal with milia, the small white bumps that won't pop; How to prevent windburn when cold weather arrives; How to use an overnight mask for deep winter hydration; How to use a humidifier to help dry winter skin; How to get more from your LED mask during the darker months; How to define your jawline with at-home tools and massage (the article to mock up in full).

**Imagery:** reuse the current photography as placeholders where available (warm close-ups of skin, devices on white or pale backgrounds, lifestyle shots); otherwise use neutral placeholders at the correct aspect ratios, labelled with what image belongs there.

