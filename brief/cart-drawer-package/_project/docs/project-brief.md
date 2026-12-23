# Project brief: cart drawer, free gift and birthday gift for a Dawn theme

Dec 19, 2026 · @Greg Azores

Build a cart drawer with an automatic free gift, a birthday gift and subscription upsells, on a new Shopify theme based on Dawn. **Extend Dawn’s own cart drawer, and follow Dawn’s code principles and Shopify’s theme best practices throughout.** When the first build and Dawn disagree, Dawn wins.

The same features were built once before on an older customized theme. This brief carries over what the features must do, and the mistakes to avoid. It does not carry over the old structure.

## Instructions for Claude

- **Read the theme first.** Look at the new theme’s own `cart.js`, `cart-drawer.js`, `product-form.js`, `pubsub.js`, `constants.js`, `global.js` and `theme.liquid` before writing code. Dawn changes between versions, so do not rely on memory.
- **Ask the open questions** at the end of this brief before building.
- **Work in the build order below.** Finish and test one stage before starting the next.
- **Explain your work.** The developer is new and is using this project to learn. Say what each change does and why, in plain language.
- **Keep changes small.** Extend Dawn’s existing code where possible, and say which Dawn files were changed.
- **Be honest about testing.** Say what was tested, how, and what still needs checking on Shopify.

### Files in this project

| File | Why it helps |
| --- | --- |
| The new Dawn-based theme | Required. All work happens here |
| `_project/reference/fixed/` | The first build with its bugs fixed. Shows behavior, not structure |
| `_project/reference/original/` | Birthday page files and styles from the first theme |
| Discount function: `.graphql` input query and main code file | Decides what is actually free. The developer adds these |

Never copy a reference file into the new theme as it is. It was written for a different theme with different file names. Its cart flows passed in a simulated browser, but had not been tested on Shopify when this brief was written.

## Dawn and Shopify standards

Every change must meet these standards. They come from [Dawn’s theme code principles](https://github.com/Shopify/dawn/blob/main/.github/CONTRIBUTING.md) and Shopify’s guides to [performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance.md) and [accessibility](https://shopify.dev/docs/storefronts/themes/best-practices/accessibility.md).

### Code

- **Use what the browser provides.** No frameworks, libraries or jQuery. Use custom elements, as Dawn does.
- **Render HTML with Liquid.** Prices, translations and rules about what to show do not belong in JavaScript.
- **Prefer clear code over abstractions.** Dawn accepts some repetition. Do not build helpers or base classes just to avoid it.
- **Change Dawn’s files as little as possible.** Small, marked edits make future Dawn updates easier to merge.
- **Follow Dawn’s names and patterns** for files, classes, translations and settings.

### Performance

- Load scripts with `defer`, and only where they are needed.
- Put styles in an asset file loaded the way Dawn loads its own. No inline `<style>` blocks or `!important` overrides.
- Read metafields once, outside loops. Use `limit` on collection loops.
- Avoid layout shift. Reserve space for the progress bar and images.
- Do not add requests that only feed a console message.

### Accessibility

- Keep Dawn’s dialog behavior: focus moves in on open, stays inside, and returns to the cart icon on close.
- Announce gift and error messages with Dawn’s live region pattern.
- Give every control a label, and every touch target at least 44 by 44 pixels.
- Do not use color as the only sign of progress or state.

### Merchant experience

- Every message goes in the locale files. Every choice a merchant might change goes in a setting or metafield.
- Nothing store-specific is typed into code, such as a product name or a month.

### Definition of done

`shopify theme check` reports no new errors, the stage’s tests pass on an unpublished theme, and the changed Dawn files are listed.

## Decisions already made

These were settled during the first build. Keep them unless the developer changes them.

1. **Build on Dawn’s own cart drawer.** Use Dawn’s existing `drawer` cart type. Do not create a second drawer or a new cart type.
2. **The custom code runs only when the cart type is `drawer`.** Nothing loads for Dawn’s `page` and `notification` types.
3. **A discount function makes the gifts free.** It lives in the store owner’s extension-only app. The theme only adds the gift to the cart.
4. **Upsells are subscription-only.** Every upsell is added with a selling plan. There is no one-time option.
5. **Customers do not use `/cart`.** It redirects to the home page and opens the drawer. Keep Dawn’s cart page working underneath, because it is the fallback when JavaScript is unavailable.
6. **Scripts talk through Dawn’s `cartUpdate` event.** The drawer, gift, birthday section and upsells do not call each other directly.

## What each feature must do

### Cart drawer

- Opens after every successful add to cart, from any page, and from the header cart icon.
- Shows, in order: header with a close button, gift progress, free gift box, items, upsells, then the total and checkout button.
- Closes with the close button, the overlay or the Escape key, including after the drawer has been redrawn.
- Keeps its scroll position and keyboard focus after a redraw.
- Updates the header cart count after every change.
- Shows an empty state that still lets the customer close the drawer.

### Free gift (GWP)

- Adds one gift when the cart total reaches the threshold. Removes it when the total drops below.
- Counts prices before discounts, and leaves out the prices of both gifts.
- Keeps at most one gift, with a quantity of one.
- Removes gifts from an old or ended promotion on the next cart change.
- Hides the gift from the item list only when its line price is 0. If the discount did not apply, the customer must see the item and its price.
- Shows one of three messages:

| State | Message |
| --- | --- |
| Below the threshold | “You’re $X away from your free \[gift\]” |
| At the threshold, gift not in the cart | A neutral message, such as “You’ve reached the free gift minimum” |
| Gift in the cart at $0 | “You have unlocked a free \[gift\]” |

- Shows nothing when no threshold or gift is set.
- **Shows a loading state while the gift is added or removed.** A spinner and “Adding your free gift…” or “Removing your free gift…” replace the progress message.
- **Locks the drawer during that time.** Items, quantities, upsells and checkout are dimmed and blocked, including from the keyboard. Closing the drawer and the Tab key still work.
- **Announces the result to screen readers**, and always unlocks, even after a failure or a request that takes longer than 10 seconds.

### Birthday gift

- A page section lists gifts from a chosen collection. The customer picks one.
- The claim button appears only if the customer is logged in, has the birthday tag, does not have the claimed tag, has a US default address, and has no birthday gift in the cart. The product must be in stock.
- Every other case shows its own message: already claimed, already in cart, log in, add a US address, US only, sold out, or not eligible.
- Only one gift can be added, even if the customer clicks two cards quickly.
- The section updates itself after any cart change, including when the gift is removed in the drawer.
- In the drawer, the gift’s quantity is locked. It can be removed.
- If an add fails, the customer sees a message.

### Upsells

- Products come from a collection chosen in the theme settings.
- Skips products that are sold out, already in the cart, or without a selling plan.
- Shows the first-order and recurring prices of the **selected** plan, and updates them when the plan changes.
- If an add fails, the button unlocks and the customer sees a message.

### Cart page

- `/cart` redirects to the home page with `?open-cart=true`. The drawer opens, and the parameter is removed from the URL.
- Other URL parameters, such as `utm_source`, are kept.
- The theme editor can still open the cart page.

## Shared names and data

The theme and the discount function must use exactly the same names. These are the values from the first build.

| What | Name | Value or format |
| --- | --- | --- |
| Free gift label | Line property `Free gift` | `Added by promotion` |
| Birthday gift label | Line property `Gift` | `Birthday Gift` |
| Gift threshold | Shop metafield `custom.gwp_threshold` | Whole number, read by the code as cents. $100 is `10000` |
| Gift variant | Shop metafield `custom.gwp_variant_id` | `123` or `gid://shopify/ProductVariant/123` |
| Claimed tag | Customer tag | `Gift_Claimed` |
| Birthday tag | Customer tag | Changes monthly, such as `Birthday_December` |
| Upsell products | New theme setting `cart_upsell_collection` | Collection |
| Cart type | Dawn’s theme setting `cart_type` | `drawer` |

### Event sources

Each script names itself when it publishes `cartUpdate`:

| `source` | Published by |
| --- | --- |
| `product-form` | Dawn’s normal add to cart |
| `cart-items` | Dawn’s quantity change or removal |
| `cart-gift` | Free gift added or removed |
| `birthday-gift` | Birthday gift added, if it has its own form element |
| `cart-upsell` | Upsell added |

## Files and architecture

Add to Dawn’s drawer instead of replacing it. The facts below were checked against Dawn 16.2.0, downloaded on December 19, 2026. If the new theme uses another version, check them again.

### What Dawn already does

- **It refreshes only part of the drawer.** `onCartUpdate()` in `cart.js` swaps `cart-drawer-items` and `.cart-drawer__footer`. Anything added elsewhere in the drawer will not update, so new regions must be added to its `selectors` list.
- **It redraws everything after an add to cart.** `renderContents()` replaces all of `#CartDrawer`. A quantity change replaces `.drawer__inner`.
- **It protects checkout.** `waitForQuantitySave()` finishes saving a changed quantity before the form is sent. Do not bypass it.
- **It does not refresh the header count in `onCartUpdate()`.** Upsells and gift changes need this added.
- **It supports locked items.** When `item.instructions.can_update_quantity` is false, it disables the quantity controls instead of removing them.
- **It has its own external refresh.** `standard-actions-override.js` lists which sections Dawn refreshes. Update that list if the refresh changes.

### Gaps in Dawn to fix

- `resetQuantityInput()` looks only for `#Quantity-…`, but drawer inputs are named `#Drawer-quantity-…`. An invalid quantity in the drawer throws an error.
- `renderContents()` removes `is-empty` from `.drawer__inner`, but the class is on `<cart-drawer>`. `product-form.js` clears it separately. Any other script that calls `renderContents()` must do the same.
- The drawer’s quantity fields are named `updates[]`, which depends on position. This becomes a problem once a gift row is hidden.

### Where each part goes

| Part | File | Change |
| --- | --- | --- |
| Drawer layout | `snippets/cart-drawer.liquid` | Render two new snippets, for gift progress and upsells |
| Gift progress and box | New `snippets/cart-gift-progress.liquid` | All gift markup |
| Upsells | New `snippets/cart-upsells.liquid` | All upsell markup |
| Refresh | `assets/cart.js` | New selectors, header count, late response guard, line keys |
| Drawer behavior | `assets/cart-drawer.js` | Open from the URL |
| Free gift logic | New `assets/cart-gift.js` | One custom element |
| Upsell logic | New `assets/cart-upsell.js` | One custom element |
| Styles | New `assets/component-cart-extras.css` | Loaded with Dawn’s other drawer styles |
| Birthday page | New section, card snippet and `assets/birthday-gift.js` | Gift list and claim form |
| Cart page redirect | `layout/theme.liquid` | Small script in the head |
| Settings and text | `settings_schema.json`, locale files | Upsell collection, every message |

Two choices to make carefully:

- **Gift labels.** The property names appear in Liquid, JavaScript and the discount function. Keep the copies few, and add a comment beside each one that lists the others.
- **Birthday form.** Try Dawn’s own `<product-form>` first. A hidden `properties[Gift]` field is enough to label the gift. Write a separate element only if the two-card lock cannot be added cleanly.

## Engineering rules from the first build

Each rule prevents a bug that was found in the first version. Most come from one fact: a redraw destroys the drawer’s elements, along with their listeners, timers and data.

1. **Keep Dawn’s partial refresh.** If `#CartDrawer` itself is ever replaced, the overlay's click listener is lost and must be attached again.
2. **Share timers and locks across instances.** Use `static` fields for anything that must survive a redraw.
3. **Do not clear the gift timer in `disconnectedCallback()`.** After an add to cart, the replaced element may be the only one that heard the event.
4. **Fetch the full cart before making a decision.** `/cart/add` returns only the added items, sometimes in an `items` list that looks like a cart.
5. **Ignore responses that arrive late.** Number each refresh request and apply only the newest.
6. **Identify lines by key, not position.** Send `id: line.key` to `/cart/change`, and name the fields `updates[{{ item.key }}]`. A hidden gift row shifts every position after it.
7. **Compare visible rows with visible lines.** Leave the hidden gift out of Dawn’s quantity error check.
8. **Lock controls with `disabled`, as Dawn does.** Do not remove the plus and minus buttons. Dawn’s `QuantityInput` expects them and throws an error without them.
9. **Always unlock buttons after a failure.** Show the customer a message too, not only a console error.
10. **Never replace content with an empty result.** Check that the new HTML exists before swapping it in.
11. **Compare SKUs or variant IDs exactly.** `contains` on joined text makes `ABC1` match `ABC10`.
12. **Guard against a threshold of 0 in Liquid.** Dividing by it causes an error.
13. **Remember that CSS can defeat `hidden`.** A `display: block` rule on the element overrides the attribute.
14. **Check that every icon, snippet, translation and `window` string exists** in the new theme before using it.
15. **Do not test `window.PUB_SUB_EVENTS`.** It is a `const`, so it is not on `window`. Use `typeof PUB_SUB_EVENTS !== 'undefined'`.
16. **Keep a busy state on an element that is never redrawn.** The gift lock lives on `<cart-drawer>`, and its status message sits outside `#CartDrawer`, so redraws during the update do not unlock it.

### Reference: free gift logic

This is the core of the corrected version, adjusted to count prices before discounts. `fetchCart()` always makes a new request to `/cart.json`. `post()` sends JSON and throws on failure. `isGiftLine()` checks the `Free gift` property, and `isBirthdayLine()` checks `Gift`. This adjusted version passed tests against a simulated cart, but has not been run on Shopify.

```js
static timer = null;
static running = false;
static queued = false;

onCartUpdate = (event) => {
  if (event.source === 'cart-gift') return;
  clearTimeout(CartGift.timer);
  CartGift.timer = setTimeout(() => this.syncGift(), 200);
};

async syncGift() {
  if (CartGift.running) {
    CartGift.queued = true;
    return;
  }
  CartGift.running = true;
  try {
    do {
      CartGift.queued = false;
      await this.reconcileGift(await this.fetchCart());
    } while (CartGift.queued);
  } catch (e) {
    console.error(e);
  } finally {
    CartGift.running = false;
  }
}

async reconcileGift(cart) {
  const giftLines = cart.items.filter((item) => this.isGiftLine(item));
  // Neither gift counts toward the threshold. Prices are before discounts.
  const subtotal = cart.items
    .filter((item) => !this.isGiftLine(item) && !this.isBirthdayLine(item))
    .reduce((sum, item) => sum + item.original_line_price, 0);
  const qualifies = this.isActive && subtotal >= this.thresholdCents;

  const updates = {};
  let hasCurrentGift = false;
  giftLines.forEach((item) => {
    const keep = qualifies && !hasCurrentGift && Number(item.variant_id) === this.giftVariantId;
    if (!keep) {
      updates[item.key] = 0;
      return;
    }
    hasCurrentGift = true;
    if (item.quantity !== 1) updates[item.key] = 1;
  });

  let changed = false;
  try {
    if (Object.keys(updates).length > 0) {
      await this.post(routes.cart_update_url, { updates });
      changed = true;
    }
    if (qualifies && !hasCurrentGift) {
      await this.post(routes.cart_add_url, {
        id: this.giftVariantId,
        quantity: 1,
        properties: { 'Free gift': 'Added by promotion' },
      });
      changed = true;
    }
  } finally {
    // Publish even if the second request failed, so the drawer matches the cart
    if (changed) {
      publish(PUB_SUB_EVENTS.cartUpdate, {
        source: 'cart-gift',
        cartData: await this.fetchCart(),
      });
    }
  }
}
```

## What the discount function must enforce

The theme’s checks are only for display. Anyone can send a cart request with a gift label attached, so the function has to verify every rule itself. The function from the first build has not been reviewed.

| Rule | Free gift | Birthday gift |
| --- | --- | --- |
| Correct label on the line | Yes | Yes |
| Approved product | The gift variant | A product on the gift list |
| Only one unit discounted | Yes | Yes, across all birthday gifts |
| Threshold reached | Yes | No |
| Logged in, with this month’s birthday tag | No | Yes |
| No `Gift_Claimed` tag | No | Yes |
| US only | No | Yes |

It must also:

- **Compare the threshold with prices before discounts.** Discount functions run at the same time and cannot see each other’s results, so a total after discount codes is not available to them. The theme must use the same total.
- **Leave both gifts out of that total.** Their full prices are part of the cart subtotal.
- **Discount the gift’s own line, not the whole order.** The drawer hides the gift only when its line price is 0.
- **Combine with the store’s discount codes,** or the gift may become chargeable when a customer enters one.
- **Fail safely.** If a function run fails, Shopify skips the discount and checkout continues. The customer would then be charged for the gift, so the drawer must show it with its price.

Check two things against the function’s schema before relying on them: whether it can read the shop metafields directly, and which field proves the customer is in the US. The [Discount Function API](https://shopify.dev/docs/api/functions/latest/discount) confirms line attributes and customer tags are available.

## Build order and tests

Build on an unpublished theme. Each stage is finished when its tests pass there.

### Stage 1: Drawer

- [ ] Adding from a product page, a collection page, search and recommendations opens the drawer
- [ ] The overlay, close button and Escape key work after three adds in a row
- [ ] The page scrolls normally after the drawer closes
- [ ] The header count is correct after adding, changing and removing
- [ ] Pressing minus at quantity 1 does not leave a wrong number on screen
- [ ] Changing a quantity and going straight to checkout keeps the right quantities

### Stage 2: Discount function

- [ ] A gift label on the wrong product gets no discount
- [ ] A gift quantity of 5 discounts only one unit
- [ ] A birthday gift gets no discount for a logged-out or untagged customer
- [ ] Both gifts stay free when a normal discount code is used

### Stage 3: Free gift

- [ ] The gift appears exactly at the threshold, and not one cent below
- [ ] Five fast quantity changes never add two gifts
- [ ] Dropping below the threshold removes the gift
- [ ] A sold-out gift never shows the “unlocked” message
- [ ] Changing the gift variant removes the old gift on the next cart change
- [ ] With no threshold set, nothing is shown and no errors appear
- [ ] While the gift is added or removed, the spinner shows and clicks, typing and checkout do nothing
- [ ] The drawer unlocks afterward, including when the gift fails to add

### Stage 4: Upsells

- [ ] An upsell that crosses the threshold adds the free gift
- [ ] The price shown matches checkout for every plan
- [ ] A failed add unlocks the button and shows a message

### Stage 5: Birthday gift

- [ ] Every customer state shows the right message or button
- [ ] Clicking two cards quickly adds only one gift
- [ ] Removing the gift in the drawer brings the claim buttons back
- [ ] Both gifts can be in the cart together

### Stage 6: Cart page and final checks

- [ ] `/cart` opens the drawer on the home page, with items and when empty
- [ ] With JavaScript turned off, Dawn’s cart page still works
- [ ] Switching the cart type to `page` or `notification` loads none of the custom cart code
- [ ] A slow connection causes no wrong totals or missing gifts
- [ ] The whole flow works with a keyboard only, and a screen reader announces gift changes
- [ ] `shopify theme check` reports no new errors
- [ ] The browser console shows no errors from the cart scripts

## Open questions

The developer should fill in the answers here. Claude should ask about any that are blank, starting with the first three, because they change the design.

| # | Question | Suggested default | Answer |
| --- | --- | --- | --- |
| 1 | Is the new theme for the same store as the first build? | Yes, so the metafields, tags and app can be reused |  |
| 2 | Should the gift threshold count prices before discount codes? | Yes. The first build counted prices after discounts, which the function cannot match |  |
| 3 | Will Rebuy be active on this store? | If so, turn off its Smart Cart |  |
| 4 | Which Dawn version is the theme based on? | Check `config/settings_schema.json` |  |
| 5 | Should the birthday tag follow the current month automatically? | Yes, such as `Birthday_` plus the month name |  |
| 6 | What adds `Gift_Claimed`, and is it removed each year? | Added when the order is placed, removed yearly |  |
| 7 | Should the free gift’s name come from the product itself? | Yes, instead of typing it into the message |  |
| 8 | Should pressing minus at quantity 1 remove the item? | No. Keep 1 and use the remove button |  |
| 9 | Which countries and languages must be supported? | US and English |  |
