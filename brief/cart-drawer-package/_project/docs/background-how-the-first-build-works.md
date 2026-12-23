# How your cart drawer, free gift and birthday gift work

Dec 19, 2026 · @Greg Azores

Your cart works by asking Shopify for fresh HTML after every change, then swapping that HTML into the page. JavaScript announces that the cart changed. The drawer, the free gift script and the birthday gift section each listen for that announcement and react on their own.

This guide explains your **original** code, before any fixes. Where a step has a known bug, it says so briefly. The companion document, [Code review: cart drawer, free gift and birthday gift](https://claude.ai/artifact/6svPphA6KcDBrRiEYKmNjC), covers the bugs in full.

## The big picture

Liquid runs on Shopify’s servers and produces HTML. JavaScript runs in the customer’s browser and changes the page after it loads. Each file belongs to one side or the other.

| File | Runs on | Job |
| --- | --- | --- |
| `snippets/isshy-nice-cart.liquid` | Server | Draws the whole drawer: header, progress bar, items, upsells, footer |
| `sections/isshy-nice-cart.liquid` | Server | One line that renders the snippet, so Shopify can return the drawer by name |
| `cart-isshy-nice-drawer.js` | Browser | Opens, closes and redraws the drawer |
| `cart-isshy-nice.js` | Browser | Quantity changes, removals, and refreshing after a cart change |
| `product-isshy-nice-form.js` | Browser | Sends the product to the cart when a customer clicks Add to cart |
| `cart-gwp-progress.js` | Browser | Adds or removes the free gift |
| `cart-upsell.js` | Browser | Adds a suggested product from inside the drawer |
| `birthday-club-gifts-section.liquid` | Server | Draws the birthday gift page section and its status message |
| `card-product-gifts.liquid` | Server | Draws one gift card and decides whether it gets a claim button |
| `birthday-gift-section.js` | Browser | Adds the birthday gift and refreshes the gift list |
| `constants.js`, `pubsub.js`, `global.js` | Browser | Shared tools the other scripts depend on |

### Why the loading order matters

Your scripts use `defer`, so they run in the order they appear in the page, after the HTML is ready. That order is important because later files use things that earlier files create:

1. `constants.js`, `pubsub.js` and `global.js` create `PUB_SUB_EVENTS`, `publish`, `subscribe` and `debounce`.
2. `cart-isshy-nice.js` uses those tools to define the `CartItems` class.
3. `cart-isshy-nice-drawer.js` loads last and defines `CartDrawerItems extends CartItems`. If `CartItems` did not exist yet, this line would fail.

`theme.liquid` only renders the drawer and loads its drawer script when the `cart_type` theme setting is `isshy-nice`.

## Five ideas to know first

Everything in the cart is built from five ideas. Once these make sense, the rest of the code is mostly plumbing.

### 1. Custom elements

A custom element is an HTML tag you invent and attach a JavaScript class to. `<gwp-cart-progress>` is one. The browser calls certain methods for you:

| Method | When the browser calls it | Example in your code |
| --- | --- | --- |
| `constructor()` | The element is created | `CartDrawer` attaches its Escape key listener |
| `connectedCallback()` | The element enters the page | The gift script starts listening for cart changes |
| `disconnectedCallback()` | The element leaves the page | The gift script stops listening |

Replacing an element’s HTML destroys the elements inside it and creates new ones. Any data stored on the old elements with `this.something` is lost. Several bugs in your cart come from this one fact.

### 2. Publish and subscribe

One script announces that something happened, and any script that cares reacts. The announcer does not need to know who is listening.

```js
// A listener signs up
subscribe(PUB_SUB_EVENTS.cartUpdate, (event) => { /* react */ });

// Someone announces a change
publish(PUB_SUB_EVENTS.cartUpdate, { source: 'product-form', cartData: response });
```

The `source` value says who made the announcement. A script can use it to ignore its own announcements, which prevents endless loops.

### 3. Section rendering

Shopify can return the HTML of a single section instead of a full page. Your code requests it like this:

```js
fetch(`${routes.cart_url}?section_id=isshy-nice-cart`)
```

Shopify runs the Liquid again with the current cart and returns the result. Your JavaScript never has to build the cart’s HTML itself.

### 4. Line item properties

A property is a label attached to a product in the cart. Your code uses labels to recognize gifts:

| Gift | Property name | Property value |
| --- | --- | --- |
| Free gift (GWP) | `Free gift` | `Added by promotion` |
| Birthday gift | `Gift` | `Birthday Gift` |

A label does not change the price, and anyone can send one in a request. Your discount app is what makes a gift free, so it must check eligibility itself.

### 5. Debounce

Debouncing means waiting for a pause before acting. If five events arrive quickly, the function runs once, after the last one. Quantity changes wait 300 ms, and the gift script waits 200 ms.

## What happens when a customer adds a product

The product form does two things with Shopify’s answer: it redraws the drawer directly, and it announces the change so other scripts can react.

*Diagram: One add to cart can redraw the drawer three times (add to cart · from click to free gift)*

The highlighted box is the center of the system. Everything below it happens because a script chose to listen.

### Step by step

1. **The customer clicks Add to cart.** `onSubmitHandler()` in `product-isshy-nice-form.js` calls `preventDefault()`, so the browser does not leave the page. It locks the button to block double clicks.
2. **The form prepares the request.** It collects the form’s fields and asks for two pieces of HTML at the same time: the drawer and the cart icon.

   ```js
   formData.append('sections', this.cart.getSectionsToRender().map((section) => section.id));
   ```
3. **Shopify adds the product.** The response describes the added product and includes the requested HTML under `sections`.
4. **The form publishes `cartUpdate`.** The listeners start right away, but their work takes time, so they finish later.
5. **The form calls `renderContents()`.** The drawer gets its new HTML and opens. The cart icon’s count updates too.
6. **`CartItems` hears the announcement.** `onCartUpdate()` requests the drawer again and replaces it a second time.
7. **The gift script hears it too.** It waits 200 ms, fetches the full cart and compares the total with the threshold.
8. **If the cart qualifies, the gift is added.** The script publishes `cartUpdate` again, and the drawer redraws with the gift inside.

On the birthday page there is one more listener. `<birthday-gift-container>` hears the same announcement and refreshes the gift cards.

### If something goes wrong

When Shopify refuses the product, for example because it is sold out, the response contains a `status` field. The form shows the error message, publishes `cartError` instead of `cartUpdate`, and unlocks the button. The drawer does not change.

### Why the gift script survives the redraw

Step 5 destroys the original `<gwp-cart-progress>` element while its 200 ms timer is still counting. The timer is not cancelled, so it still runs and adds the gift. The new element was created too late to hear the first announcement.

This works, but mostly by luck. Clearing the timer in `disconnectedCallback()` looks like good tidying, yet it would stop the gift from being added.

## How the free gift works

After every cart change, the gift script compares the cart total with a threshold, then adds the gift, removes it, or does nothing. The customer never clicks anything.

### Where the settings come from

The threshold and the gift’s variant ID are stored in two shop metafields. Liquid writes them onto the element, and JavaScript reads them back:

```liquid
<gwp-cart-progress
  data-threshold-cents="{{ shop.metafields.custom.gwp_threshold.value | default: 0 | escape }}"
  data-variant-id="{{ shop.metafields.custom.gwp_variant_id.value | escape }}"
>
```

```js
this.gwpThresholdCents = Number(this.dataset.thresholdCents);
this.gwpVariantID = Number(rawVariantId.split('/').pop());
```

The `split('/').pop()` part keeps only the text after the last slash. It turns `gid://shopify/ProductVariant/123` into `123`, and leaves a plain `123` unchanged. Shopify amounts are in cents, so a $100 threshold is `10000`.

### The decision

`processCartChangeFromOutside(cart)` asks two questions: does the cart qualify, and is the gift already there?

| Cart total | Gift already in cart? | What the script does |
| --- | --- | --- |
| At or above the threshold | No | Adds the gift |
| At or above the threshold | Yes | Nothing |
| Below the threshold | Yes | Removes the gift |
| Below the threshold | No | Nothing |

### Adding the gift

1. The script sends the gift’s variant ID to `/cart/add`, with a quantity of 1 and the `Free gift` property.
2. It fetches the full cart, because `/cart/add` returns only the product that was added.
3. It publishes `cartUpdate` with the source `gwp-cart-progress`.
4. `CartItems` hears that and redraws the drawer, so the gift appears.
5. The gift script hears it too, but ignores it:

```js
if (event.source === 'gwp-cart-progress') return;
```

Without that line, the script would keep reacting to its own announcements.

### Removing the gift

The script finds the gift line, then sends its line key to `/cart/update` with a quantity of 0. A line key identifies one exact row in the cart. If the customer also bought the same product, that row stays.

### Showing the gift

JavaScript does not draw the progress bar. `updateUI()` only writes a message to the console. The bar, the “You’re $X away” text and the Free Gifts box all come from Liquid when the drawer is redrawn. Liquid also skips the gift in the normal item list, so it appears only in its own box.

## How the birthday gift works

The customer chooses a birthday gift and clicks a button. That is the main difference from the free gift, which the script adds by itself.

### 1. Liquid decides what the customer sees

When the page loads, the section looks through the cart for `Gift: Birthday Gift` and remembers the answer in `has_birthday_gift`. It then picks one status message, checking in this order:

1. The customer has the `Gift_Claimed` tag: “You have already claimed your Birthday Gift!”
2. The gift is in the cart: “already in your cart”
3. The customer is not logged in: a login link
4. The customer has the birthday tag: “choose one gift”
5. Anyone else: “not currently eligible”

The birthday tag comes from a section setting. In your theme export it is `Birthday_December`.

### 2. Each card makes its own check

`card-product-gifts.liquid` decides what goes at the bottom of each card. A customer sees **Claim This Gift** only if all of these are true:

- They do not have the `Gift_Claimed` tag
- They are logged in and have the birthday tag
- Their default address is in the US
- No birthday gift is in the cart
- The product is in stock

The form also contains a hidden field. This is how the product gets its label:

```html
<input type="hidden" name="properties[Gift]" value="Birthday Gift">
```

### 3. The customer clicks the button

`<product-form-gift>` handles the click in almost the same way as a normal Add to cart:

1. It stops the browser’s normal form submission with `preventDefault()`.
2. It locks the button and shows the spinner.
3. It sends the form to `/cart/add`, including the hidden property.
4. It publishes `cartUpdate` with the source `product-form-gift`.
5. It calls `renderContents()`, which redraws and opens the drawer.

### 4. The gift page updates itself

`<birthday-gift-container>` is subscribed to `cartUpdate`. On every cart change it asks Shopify for the section again, then swaps in the new cards and message. The button becomes “Gift Already in Cart”.

This also works in reverse. If the customer removes the gift in the drawer, `cartUpdate` is published and the claim buttons return.

### 5. The drawer treats the gift differently

The drawer hides the plus and minus buttons for a birthday gift and makes the quantity box `readonly`. The remove button stays.

### The two gifts side by side

|  | Free gift (GWP) | Birthday gift |
| --- | --- | --- |
| What triggers it | Cart total | The customer’s click |
| Who qualifies | Any cart above the threshold | Logged-in US customers with the birthday tag |
| Added by | `cart-gwp-progress.js` | `birthday-gift-section.js` |
| Where it shows in the drawer | Its own Free Gifts box | The normal item list, with a locked quantity |
| Removed by | The script, when the total drops | The customer |
| Made free by | Your discount app | Your discount app |

## Changing quantities, removing items and upsells

Quantity changes and removals redraw the drawer in a single request. Upsells take two, because they announce the change and let `CartItems` fetch the new HTML.

### Changing a quantity

1. The customer clicks plus. `QuantityInput` in `global.js` raises the number and sends out a `change` event that bubbles, meaning it travels up through the parent elements.
2. `CartDrawerItems` is one of those parents. It catches the event and waits 300 ms in case more clicks follow.
3. `validateQuantity()` checks the minimum, maximum and step.
4. `updateQuantity()` sends the line number and new quantity to `/cart/change`. The same request asks for fresh drawer HTML.
5. The response contains both the updated cart and the HTML, so the drawer redraws immediately.
6. It publishes `cartUpdate` with the source `cart-items`. `CartItems` ignores that source because the drawer is already up to date. The gift script reacts and checks the threshold.

### Removing an item

`CartRemoveButton` calls the same `updateQuantity()` with a quantity of 0. Shopify treats 0 as a removal, so one function covers both jobs.

### Adding an upsell

1. Liquid lists products from the collection chosen in the theme settings. It skips products already in the cart and products without a subscription plan.
2. The customer picks a frequency and clicks **Add**.
3. `cart-upsell.js` sends the variant and the selected `selling_plan` to `/cart/add.js`.
4. It publishes `cartUpdate`, and `CartItems` fetches and replaces the drawer.

### Two ways to redraw the drawer

| Function | Called by | Where the new HTML comes from |
| --- | --- | --- |
| `renderContents()` | Product forms, directly | Included in the add-to-cart response |
| `onCartUpdate()` | The `cartUpdate` announcement | A separate request |

A normal add to cart uses both, so the drawer is drawn twice. The second redraw replaced the dark overlay without reattaching its click listener, which is why clicking outside stopped closing the drawer.

## Try it yourself

Watching the code run teaches more than reading it. Use your duplicate theme, and open the browser’s developer tools with F12.

- [ ] **Watch the requests.** Open the Network tab, filter by `cart`, and add a product. Match each request to a step in this guide.
- [ ] **Listen to the announcements.** Paste this into the Console, then add, change and remove products:

  ```js
  subscribe(PUB_SUB_EVENTS.cartUpdate, (e) => console.log(e.source, e.cartData));
  ```
- [ ] **Look at the raw cart.** Visit `/cart.json` with a gift in the cart. Find its `properties`, `key` and `final_line_price`.
- [ ] **Request one section.** Visit `/cart?section_id=isshy-nice-cart`. This is the HTML your JavaScript receives.
- [ ] **Cross the threshold.** Raise a quantity until the gift appears, then lower it. Note which `source` values appear.
- [ ] **Slow the network down.** Set the Network tab to Slow 3G and click quickly. Timing bugs become much easier to see.

## Glossary

| Term | Meaning |
| --- | --- |
| GWP | Gift with purchase: a free product for spending enough |
| Variant ID | The number for one exact version of a product, such as a color |
| Line item | One row in the cart |
| Line key | A unique ID for one cart row |
| Metafield | A custom setting stored in Shopify |
| Selling plan | A subscription option, such as delivery every 30 days |
| Payload | The data sent in a request or event |
| Race condition | A bug where the result depends on which task finishes first |
| Focus trap | Code that keeps the Tab key inside an open drawer |
