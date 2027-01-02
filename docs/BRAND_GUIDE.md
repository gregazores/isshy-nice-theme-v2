# PMD Beauty brand guide

Living rules for the PMD Beauty Shopify theme. Read this at the start of every session and check new sections against it. Source of truth for values: `css/tokens.css`. Human version: `brand-guide.html`. Dark mode values exist here only; the mockups are light-only.

## 1. Brand essence and voice

- Brand line: **#BrilliantConfidence**. Dermatologist-developed skincare devices for home.
- Audience: adults (mostly women 25 to 55) who want professional-inspired results at home and expert guidance.
- Tone: expert, warm, confident. Never clinical jargon or hype.
- Sentence case for headings and buttons. Product names keep brand styling (radiant, recovery, silversilk).
- Buttons start with a verb and name the destination ("Shop Wave Pro"). No bare "Read more" or "Click here".
- Claims use "helps", "can", "the look of". Never invent statistics; use `[X]%` placeholders until PMD's approved data is supplied, with study size and duration.
- US English, USD with `$`.

| Do | Don't |
| --- | --- |
| Skincare tools that help you feel confident in your skin | REVOLUTIONARY SKIN MIRACLE!!! |
| Shop PMD Clean | Click here |
| Helps lift dirt, oil and debris from pores | Erases wrinkles in 3 days |

## 2. Logo and favicon

- Lowercase `pmd` wordmark in brand pink `#FF007F`. Never recolour to `#D6006D`, stretch or rotate.
- On white/#F2F2F2: pink. On #333333: pink (3.34:1) or white. On the pink band `#F7CED8`: charcoal or white only. On photos: white on the dark scrim.
- Clear space = height of the letter m. Header height 32px desktop, 24px minimum mobile.
- Replace the 300x152 PNG with SVG or PNG ≥600px wide before launch.
- Favicon: square mark (pmd in white on a #FF007F rounded square, or a pink lowercase p); needs brand approval. Files: SVG, 32 and 48px PNG, 180px apple-touch-icon (solid ground), 192 and 512px manifest PNGs. Upload 512px in Shopify Theme settings > Favicon.

## 3. Colour

| Token | Hex | Name | Role |
| --- | --- | --- | --- |
| `--color-brand-pink` | `#FF007F` | Brand pink | Logo, display type 24px+ (19px bold), icons, stars, title bars, progress fills. Never body text, links or prices; never on the pink band. |
| `--color-accent` | `#F7CED8` | Soft pink | Fills only: bands, secondary buttons, tiles, badges. Never text, icon or border. |
| `--color-accent-alt` | `#D6006D` | Magenta | Text-size accent: links, sale prices, eyebrows, active nav, button hover and focus fill. |
| `--color-accent-alt-deep` | `#A8005A` | Deep magenta | Magenta text on the soft pink band; button pressed state. |
| `--color-text-strongest` | `#333333` | Charcoal | Headings, labels, primary buttons, announcement bar. |
| `--color-text-strong` | `#4D4D4D` | Body grey | All body copy. |
| `--color-text-medium` | `#6B6B6B` | Secondary grey | Captions, struck-through prices, helper text. |
| `--color-border-control` | `#8C8C8C` | Control grey | Input, checkbox and stepper borders; empty stars. |
| `--color-border-subtle` | `#B3B3B3` | Divider grey | Decorative dividers only. Never text or control borders. |
| `--color-base-subtle` | `#E1E1E1` | Light grey | Card fills, separators, sold-out badge. |
| `--color-base-lighter` | `#F2F2F2` | Section grey | Alternating section background. |
| `--color-base` | `#FFFFFF` | White | Page background. |
| `--color-success` | `#1A6D42` | Success | On #C8E6C9 (4.72:1): confirmations, in stock, applied discount, verified buyer. |
| `--color-info` | `#1F5FA8` | Info | On #BBDEFB (4.59:1): neutral notices, shipping info, tips. |
| `--color-alert` | `#A2221B` | Error | On #F8BBD0 (4.68:1): errors and critical messages. |
| `--color-warning` | `#8A5700` | Warning | On #FFE0B2 (4.81:1): low stock, disclaimers, placeholder flags. |

Feedback colours always sit on their tint (`#C8E6C9`, `#BBDEFB`, `#F8BBD0`, `#FFE0B2`) and always come with an icon and text.

### Contrast matrix (WCAG ratio; Text ≥4.5, Large/graphics ≥3, Never <3)

| Text \ Ground | #FFFFFF | #F2F2F2 | #E1E1E1 | #F7CED8 | #333333 | #D6006D |
| --- | --- | --- | --- | --- | --- | --- |
| `#333333` | 12.63 Text | 11.29 Text | 9.66 Text | 8.89 Text | n/a | 2.45 Never |
| `#4D4D4D` | 8.45 Text | 7.55 Text | 6.46 Text | 5.95 Text | 1.49 Never | 1.64 Never |
| `#6B6B6B` | 5.33 Text | 4.76 Text | 4.08 Large / graphics | 3.75 Large / graphics | 2.37 Never | 1.04 Never |
| `#777777` | 4.48 Retired | 4.00 Retired | 3.42 Retired | 3.15 Retired | 2.82 Retired | 1.15 Retired |
| `#8C8C8C` | 3.36 Large / graphics | 3.00 Large / graphics | 2.57 Never | 2.37 Never | 3.76 Large / graphics | 1.53 Never |
| `#B3B3B3` | 2.10 Never text | 1.87 Never text | 1.60 Never text | 1.48 Never text | 6.03 Never text | 2.45 Never text |
| `#D6006D` | 5.15 Text | 4.60 Text | 3.94 Large / graphics | 3.62 Large / graphics | 2.45 Never | n/a |
| `#A8005A` | 7.47 Text | 6.67 Text | 5.71 Text | 5.25 Text | 1.69 Never | 1.45 Never |
| `#FF007F` | 3.78 Large / graphics | 3.37 Large / graphics | 2.89 Never | 2.66 Never | 3.34 Large / graphics | 1.36 Never |
| `#FFFFFF` | n/a | 1.12 Never | 1.31 Never | 1.42 Never | 12.63 Text | 5.15 Text |

Hard rules: `#777777` is retired (use `#6B6B6B`). `#B3B3B3` is never text or control border. `#F7CED8` is never text, icon or border. `#FF007F` is never body text, links, prices, white-on-pink fills, or on `#F7CED8`. On the pink band use `#333333` or `#A8005A`.

Proportions per page: white 60%, greys 25%, soft pink 10%, magenta/brand pink 5%. One pink band per run; never two adjacent.

### Dark mode

Optional, switched on in Theme settings > Dark mode. Visitors start in their device's mode (`prefers-color-scheme`); the header sun/moon button overrides it and the choice is remembered. Applied as `html[data-theme=dark]`. Without JavaScript the site stays light.

| Token | Hex | Name | Role in dark mode |
| --- | --- | --- | --- |
| `--color-night` | `#1A1A1A` | Night | Page background (replaces white, scheme 1). |
| `--color-night-raised` | `#262626` | Night raised | Alternating sections (scheme 2), drawers, menus, panels, fields. |
| `--color-accent-alt-light` | `#FF66B2` | Light magenta | Links, sale prices, eyebrows, active nav. Dark mode only; never on light grounds. |

Existing colours take these roles in dark mode:

| Role | Light mode | Dark mode |
| --- | --- | --- |
| Headings, labels | `#333333` | `#FFFFFF` |
| Body text | `#4D4D4D` | `#E1E1E1` |
| Captions, helper text, struck prices | `#6B6B6B` | `#B3B3B3` |
| Control borders, empty stars | `#8C8C8C` | `#8C8C8C` |
| Decorative dividers | `#B3B3B3` | `#4D4D4D` |
| Image placeholder, progress track, row hover | `#E1E1E1` / `#F2F2F2` | `#333333` |
| Primary button | `#333333` / white | white / `#333333` |
| Button hover, focus fill; sale badge | `#D6006D` / white | unchanged |
| Secondary button | `#F7CED8` / `#333333` | unchanged |
| Logo, filled stars | `#FF007F` | unchanged |
| Pink band (scheme 3) | `#F7CED8` / `#333333`, links `#A8005A` | unchanged |
| Announcement bar (scheme 4) | `#333333` / white | unchanged |
| Feedback notices | text on its tint | unchanged (they stay light chips) |
| Feedback text and borders off their tint (inline errors, invalid fields, "Free", "reached" messages) | `#1A6D42` / `#A2221B` | Main text colour; the icon or wording carries the meaning |
| Progress fill when complete | `#1A6D42` | `#FF007F` (3.34 on the `#333333` track) |
| Focus ring | 2px `#333333`, white halo | 2px white, Night halo |
| Card and drawer shadows | `rgba(51,51,51,.08–.14)` | `rgba(0,0,0,.40–.55)` |
| Dimmed page behind drawers | `rgba(51,51,51,.55)` | `rgba(0,0,0,.65)` |

#### Dark contrast matrix (measured)

| Text \ Ground | #1A1A1A | #262626 | #333333 |
| --- | --- | --- | --- |
| `#FFFFFF` | 17.40 Text | 15.13 Text | 12.63 Text |
| `#E1E1E1` | 13.31 Text | 11.57 Text | 9.66 Text |
| `#B3B3B3` | 8.30 Text | 7.22 Text | 6.03 Text |
| `#FF66B2` | 6.46 Text | 5.62 Text | 4.69 Text |
| `#8C8C8C` | 5.18 Large / graphics | 4.50 Large / graphics | 3.76 Large / graphics |
| `#FF007F` | 4.61 Large / graphics | 4.01 Large / graphics | 3.34 Large / graphics |
| `#D6006D` | 3.38 Never text | 2.94 Never | 2.45 Never |
| `#1A6D42` | 2.74 Never | 2.39 Never | 1.99 Never |
| `#A2221B` | 2.30 Never | 2.00 Never | 1.67 Never |

Dark-mode rules: `#B3B3B3` may be text in dark mode only (secondary text). `#D6006D` and `#FF007F` are never text on dark grounds; use `#FF66B2`. `#FF66B2` is never used on light grounds. Product photos shot on white stay as they are.

## 4. Typography

Lato 400/700 for everything; Playfair Display 400 for display headlines. Google Fonts, `font-display: swap`.

| Token | Desktop | Mobile | Line height | Font | Use |
| --- | --- | --- | --- | --- | --- |
| `--text-display` | 60px | 38px | 1.1 | Playfair Display 400 | Home hero headline, sentence case |
| `--text-h2` | 47px | 32px | 1.15 | Lato 700 | Section headings |
| `--text-h3` | 37px | 26px | 1.2 | Lato 700 | Sub-sections, feature titles |
| `--text-h4` | 29px | 23px | 1.25 | Lato 700 | Card titles, menu headings |
| `--text-lead` | 23px | 20px | 1.5 | Lato 400 | Intro paragraphs, banner subtext |
| `--text-body` | 18px | 18px | 1.6 | Lato 400 | All body copy |
| `--text-ui` | 16px | 16px | 1.4 | Lato 400/700 | Navigation, buttons, labels, fields, card prices |
| `--text-small` | 14px | 14px | 1.5 | Lato 400 | Legal, captions, review dates only |

- Body 18px minimum; nothing under 14px. Lines 60 to 75 characters. Sizes in rem with clamp().
- Sentence case. Uppercase only for eyebrows/labels with 0.08em tracking.

## 5. Spacing and layout

| Token | Value | Use |
| --- | --- | --- |
| `--space-1` | 8px | Icon gaps, tight inline spacing |
| `--space-2` | 13px | Label to field, small gaps |
| `--space-3` | 21px | Card padding, mobile gap and gutter |
| `--space-4` | 34px | Desktop gap and gutter, heading to content |
| `--space-5` | 55px | Mobile section padding, between blocks |
| `--space-6` | 89px | Desktop section padding |
| `--space-7` | 144px | Hero and feature-band padding on large screens |

- Container 1280px; gutters 21px mobile, 34px desktop. Breakpoints 600, 900, 1200px. Mobile-first.
- Feature splits 1.618fr : 1fr, alternating sides, image first on mobile. Reading column 720px + 445px sidebar.
- Product grid 4/3/2 columns; article grid 3/2/1. Gaps 34px desktop, 21px mobile.
- Ratios: banner 1.618:1 (mobile 4:5), product 1:1, portrait tile 1:1.618, collection tile 4:5, article hero 2.618:1.
- Usability beats the golden ratio for readability, tap targets and product crops.

## 6. Imagery

- Real people, warm light, skin texture kept. Devices on white or pale grounds, product in the right third.
- Never bake text, prices or offers into images.
- Alt text describes what's shown ("Woman gliding the PMD Gua Sha RQ along her cheekbone"); `alt=""` for decoration; never "image of".
- Placeholders: `.ph` at final ratio with a tint class and a label naming the shot.

## 7. Iconography and shape

- Outline icons, 24px grid, 1.6px stroke, round caps, `currentColor`. Sizes 20/24/34px. Label meaningful icons; hide decorative ones.

| Token | Value | Use |
| --- | --- | --- |
| `--radius-s` | `8px` | Pills fallback, thumbnails |
| `--radius-m` | `13px` | Cards, notices |
| `--radius-l` | `21px` | Large tiles, bands |
| `--radius-pill` | `999px` | Buttons, chips, inputs |
| `--shadow-card` | `0 8px 21px rgba(51,51,51,.08)` | Resting card |
| `--shadow-card-hover` | `0 13px 34px rgba(51,51,51,.14)` | Hovered card, popovers |
| `--border-control` | `1px solid #8C8C8C` | Controls |
| `--border-subtle` | `1px solid #B3B3B3` | Decorative dividers |

Focus ring: 2px `#333333` outline, 2px white offset (`--focus-ring`, `--focus-halo`); white ring on dark grounds.

## 8. Components

Defined once in `css/components.css`, behaviour in `js/main.js`. States: default, hover, focus, active, disabled, loading, error.

- Buttons: primary `#333333`/white; secondary `#F7CED8`/`#333333`; light (white, `#8C8C8C` outline) on pink or grey. Hover and focus: magenta `#D6006D` fill sweeps left to right, label white. Pressed `#A8005A`. Disabled: outline only. Loading: spinner + readable label. Min height 44px (48px default).
- Text link: magenta, underlined. Icon button 44px. Chips pill, `aria-pressed` when selectable.
- Forms: visible labels, pill inputs with `#8C8C8C` border, error text linked via `aria-describedby` with icon.
- Notices/toasts: tint + icon + text; `role=status` for success/info, `role=alert` for errors.
- Product card: 1:1 image with hover swap, ≤2 badges, name as the one link, rating with text ("4.5 out of 5, 711 reviews"), price with sale/strike and screen-reader "Save $", swatches with count, quick add.
- Badges: Best seller, New, Sale, Sold out, Award; text always present.
- Accordion: `<details>`, plus/minus icon. Tabs: sticky bar, underline on current.
- Header, mega menus, search panel, cart drawer, mobile drill-down menu, announcement bar, footer: see `index.html`.

## 9. Section patterns

Hero slider, feature split, product row, tile grid, collection tiles, stat band, testimonial/before-after, bundle, FAQ. See `sections.html` for live versions.

- Structure: eyebrow (optional) → heading with 55x4px pink bar → intro → content → one CTA.
- Rhythm: alternate scheme 1 (white) and scheme 2 (#F2F2F2). Scheme 3 pink band for brand moments only, one per run. Scheme 4 dark for announcement bar only.

## 10. Motion

Only `transform` and `opacity`. Everything becomes instant under `prefers-reduced-motion: reduce` or `html[data-motion=reduce]` (footer switch).

| Token | Value | Use |
| --- | --- | --- |
| `--duration-fast` | `200ms` | Menu open delay, small state changes |
| `--duration-base` | `350ms` | Hover, drawers, tabs, accordions |
| `--duration-slow` | `900ms` | Section reveals, add-to-cart, progress fills |
| `--duration-page` | `450ms` | Page transitions |
| `--duration-hero` | `1400ms` | Hero settle, once |
| `--ease-out` | `cubic-bezier(0.33, 1, 0.68, 1)` | Every transition: a smooth, even glide |
| `--reveal-distance` | `55px` | Rise on reveal |
| `--stagger` | `120ms` | Delay between grid children |
| `--lift` | `-8px` | Card and tile lift on hover |
| `--nudge` | `8px` | Arrow nudge on hover |
| `--zoom` | `1.08` | Image zoom inside tiles on hover |
| `--drop` | `13px` | Menus and panels drop in from |

| Element | Trigger | Effect | Timing |
| --- | --- | --- | --- |
| Page transitions | Navigate between pages | Cross-fade; product image morphs from card to gallery (View Transitions) | 450ms |
| Section reveals | 15% in view | Headings and content fade and rise 55px, children stagger 120ms, once | 900ms |
| Hero | Load and slide change | Image settles 110% to 100%, copy fades up | 1400ms |
| Header | Scroll direction | Hides on scroll down, returns on scroll up; shadow after 8px | 350ms |
| Mega menu | Hover (200ms delay) or focus | Fade and drop 13px, columns stagger | 200–350ms |
| Product card | Hover or focus | Second image fades in, card lifts 8px, quick add slides up | 350ms |
| Buttons | Hover or focus | Magenta fill sweeps left to right, arrow nudges 8px | 350ms |
| Text links | Hover or focus | Underline draws left to right, arrow nudges 8px | 350ms |
| Add to cart | Click | Busy, then Added with a check; count badge pops; drawer opens | 900ms |
| Cart drawer | Open and close | Slides from the right over a dimmed page; lines fade in | 350ms |
| Free-shipping bar | Cart change | Fill animates to the new value | 900ms |
| Sticky product tabs | Scroll | Active underline follows the section in view | 350ms |
| Accordions | Click | Body rises in, plus turns to minus | 350ms |
| Quiz | Answer | Card fills pink with a check; next step slides in | 350ms |
| Before and after | Drag, touch, arrow keys | Handle follows; arrows move 5% | Immediate |
| Clinical stats | In view | Numbers count up once (numeric values only) | 1400ms |
| Press strip | Always | Slow drift with a visible Pause button; stops on hover and focus | 40s loop |
| Image zoom | Click (dialog) | 2x zoom that follows the pointer; Escape closes | 350ms |
| Skeleton loading | While loading | Soft shimmer, replaced with a fade | Until loaded |

No flashing >3/s. Nothing moves >5s without a pause control. Hover = focus. No hover-only features on touch. ≤1 parallax, desktop only.

## 11. Accessibility checklist (pre-merge)

- [ ] Every text and background pair is on the passing list in Colour (4.5:1 text, 3:1 large text and graphics).
- [ ] No text is baked into images; text over photos sits on the light or dark scrim.
- [ ] Targets are at least 44px high (never below 24 by 24px), with space between neighbours.
- [ ] Every interactive element shows the 2px charcoal focus ring with the white offset (white ring with Night offset in dark mode), and it's never hidden by the sticky header.
- [ ] With dark mode on, the section is checked in both modes; every pair is on the dark contrast matrix.
- [ ] One h1 per page; headings go in order with no skipped levels.
- [ ] Images have meaningful alt text, or alt="" when decorative; icon-only buttons have labels.
- [ ] Everything works with the keyboard: Tab order follows the layout, Escape closes overlays and focus returns to the trigger.
- [ ] Carousels and sliders have visible controls, arrow keys and swipe, show position, and never autoplay.
- [ ] Motion uses transform and opacity only and switches off with prefers-reduced-motion and the Reduce motion switch.
- [ ] Forms have visible labels and error messages linked to the field; no placeholder-only labels.
- [ ] Links say where they go; no repeated "Read more" without context.
- [ ] Works at 320px wide and 200% zoom with no sideways scrolling.
- [ ] Uses tokens only: no new hex values, font sizes or spacing values.
- [ ] Section has the standard settings: heading, text, image with alt, link, colour scheme.

## 12. Theme mapping

| Token | Dawn setting | Dawn CSS variable |
| --- | --- | --- |
| `--color-base / --color-text-strong` | Colour scheme 1: Background / Text | `--color-background, --color-foreground` |
| `--color-base-lighter` | Colour scheme 2: Background | `--color-background (scheme-2)` |
| `--color-accent + --color-text-strongest` | Colour scheme 3 (pink band): Background / Text | `--color-background, --color-foreground (scheme-3)` |
| `--color-text-strongest / #FFFFFF` | Colour scheme 4 (dark): Background / Text; Primary button | `--color-button, --color-button-text` |
| `--color-accent / --color-text-strongest` | Secondary button background / label | `--color-secondary-button, --color-secondary-button-text` |
| `--color-accent-alt` | Links, sale price, hover fill (custom setting: accent_text) | `--color-link, --color-badge-sale (custom)` |
| `--color-brand-pink` | Custom setting: brand_pink (graphics, stars) | `--color-brand-pink (custom)` |
| `--font-body / --font-display` | Typography: Body font (Lato), Heading font (Playfair Display for display only) | `--font-body-family, --font-heading-family` |
| `--text-* scale` | Typography: Body scale 112% (18px) + custom heading scale | `--font-body-scale, --font-heading-scale` |
| `--container` | Layout: Page width 1280px | `--page-width` |
| `--section-pad` | Layout: Space between sections (desktop 89, mobile 55) | `--spacing-sections-desktop, --spacing-sections-mobile` |
| `--grid-gap` | Layout: Grid horizontal/vertical space (34 / 21) | `--grid-desktop-horizontal-spacing, --grid-mobile-horizontal-spacing` |
| `--radius-pill` | Buttons: Corner radius 40 (pill) | `--buttons-radius` |
| `--radius-m / --shadow-card` | Product cards: Corner radius 13, shadow opacity 8% | `--product-card-corner-radius, --product-card-shadow-opacity` |
| `--duration-* / --ease-out` | Animations: Reveal sections on scroll (on); custom motion tokens | `--duration-short, --duration-default, --ease-out-slow` |

- Section naming: `section-<name>` (kebab case), file `sections/section-<name>.liquid`. Blocks: singular nouns. Classes: BEM-style, scoped.
- Code names: the theme is called IsshyNice. New files, classes, custom elements and Liquid variables start with `isshynice-` (`isshynice_`), JavaScript classes with `IsshyNice`, never with `pmd`. "PMD Beauty" stays only in text that shoppers read and in `brief/`.
- Every section offers: heading, text (richtext), image with alt (+ optional mobile image), link + label, colour scheme, padding top/bottom.

## 13. How to add a new section

1. Write the job of the section in one sentence and check the section library and Section patterns for an existing pattern first.
2. Sketch it with the existing structure: optional eyebrow, heading with the pink bar, intro, content, one call to action.
3. Build it in the mockup folder as a self-contained block named section-<name>, with an HTML comment listing its settings.
4. Use tokens only. If you think you need a new value, raise it as a token change instead.
5. Pick its colour scheme so the page still alternates white and grey, with at most one pink band per page.
6. Add motion only from the Motion catalogue, and check it with Reduce motion on.
7. Run the accessibility checklist, test at 320, 390 and 1440px, and run axe.
8. Get design sign-off on the mockup, then build sections/section-<name>.liquid with the standard settings and blocks.
9. Add the section to the section library and to BRAND_GUIDE.md.
