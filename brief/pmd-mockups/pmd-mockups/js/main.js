/* PMD Beauty mockups — shared behaviour. Vanilla JS, no libraries.
   Each feature is wired by data-attributes so it maps 1:1 to a theme section's JS later. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reduced() { return mqReduce.matches || root.dataset.motion === "reduce"; }
  function money(v) { return "$" + (Math.round(v * 100) % 100 ? v.toFixed(2) : v.toFixed(0)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && getComputedStyle(el).visibility !== "hidden"; }

  /* ---------- Catalogue used by search and cart (prices in USD from the brief) ---------- */
  var CATALOG = {
    "wave-pro": { name: "PMD Wave Pro", price: 129, url: "product.html", img: "PMD Wave Pro" },
    "elite-pro": { name: "Personal Microderm Elite Pro", price: 299, img: "Elite Pro" },
    "micro-pro": { name: "Personal Microderm Pro", price: 199, img: "Microderm Pro" },
    "micro-classic": { name: "Personal Microderm Classic", price: 159, img: "Microderm Classic" },
    "led-mask": { name: "PMD LED Mask", price: 399, img: "LED Mask" },
    "smas": { name: "PMD SMAS Lifting Massage Band", price: 159, img: "SMAS band" },
    "clean": { name: "PMD Clean", price: 99, img: "PMD Clean" },
    "clean-pro-rq": { name: "PMD Clean Pro RQ", price: 179, img: "Clean Pro RQ" },
    "led-clean-acne": { name: "PMD LED Clean Acne", price: 229, img: "LED Clean Acne" },
    "led-redvolution": { name: "PMD LED Clean Redvolution", price: 229, img: "Redvolution" },
    "hifu": { name: "PMD HIFU", price: 1300, img: "PMD HIFU" },
    "kiss": { name: "PMD Kiss System", price: 139, img: "Kiss System" },
    "silksteam": { name: "PMD SilkSteam Pro", price: 159, img: "SilkSteam Pro" },
    "reflect": { name: "PMD Reflect Pro", price: 119, img: "Reflect Pro" },
    "gua-sha": { name: "PMD Gua Sha RQ", price: 45, img: "Gua Sha RQ" },
    "resurface-lift": { name: "Resurface & Lift Bundle", price: 312.3, was: 347, img: "Bundle" },
    "radiant": { name: "radiant 20% Vitamin C Serum", price: 80, img: "Serum" },
    "recovery-mask": { name: "recovery Anti-Aging Collagen Infused Sheet Mask", price: 30, img: "Sheet mask box", note: "Set of 5 · Delivered every 2 months" },
    "discs": { name: "Replacement discs", price: 20, img: "Discs" },
    "redvolution": { name: "PMD LED Clean Redvolution", price: 229, img: "Redvolution" },
    "clean-body": { name: "PMD Clean Body", price: 159, img: "Clean Body" },
    "daily-cell": { name: "Daily Cell Regeneration System", price: 79, img: "Skincare set" },
    "silversilk": { name: "silversilk Pillowcase", price: 99, img: "Pillowcase" },
    "discs-sensitive": { name: "Replacement Discs, Ultra Sensitive", price: 20, img: "Discs" },
    "discs-moderate": { name: "Replacement Discs, Moderate", price: 20, img: "Discs" },
    "discs-intense": { name: "Replacement Discs, Intense", price: 20, img: "Discs" }
  };

  /* ---------- Toasts ---------- */
  function toast(msg, kind) {
    var region = $("[data-toasts]"); if (!region) return;
    var n = doc.createElement("p");
    n.className = "notice notice--" + (kind || "success");
    n.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>' + esc(msg) + "</span>";
    region.appendChild(n);
    setTimeout(function () { n.remove(); }, 4000);
  }

  /* ---------- Reduce motion switch + view transitions ---------- */
  var sw = $("[data-motion-switch]");
  function syncSwitch() { if (sw) sw.setAttribute("aria-checked", reduced() ? "true" : "false"); }
  if (sw) {
    syncSwitch();
    sw.addEventListener("click", function () {
      var on = root.dataset.motion !== "reduce";
      if (on) root.dataset.motion = "reduce"; else delete root.dataset.motion;
      try { localStorage.setItem("pmd-motion", on ? "reduce" : "full"); } catch (e) {}
      syncSwitch();
      toast(on ? "Motion reduced on every page" : "Motion turned back on", "info");
    });
  }
  ["pageswap", "pagereveal"].forEach(function (t) {
    window.addEventListener(t, function (ev) { if (ev.viewTransition && reduced()) ev.viewTransition.skipTransition(); });
  });

  /* ---------- Announcement bar ---------- */
  var ann = $("[data-announcement]");
  if (ann) {
    try { if (sessionStorage.getItem("pmd-ann-closed")) ann.hidden = true; } catch (e) {}
    var msgs = $$("[data-msg]", ann), mi = 0;
    function showMsg(i) { mi = (i + msgs.length) % msgs.length; msgs.forEach(function (m, j) { m.hidden = j !== mi; }); }
    var prev = $("[data-msg-prev]", ann), next = $("[data-msg-next]", ann);
    if (prev) prev.addEventListener("click", function () { showMsg(mi - 1); });
    if (next) next.addEventListener("click", function () { showMsg(mi + 1); });
    $("[data-announcement-close]", ann).addEventListener("click", function () {
      ann.hidden = true; try { sessionStorage.setItem("pmd-ann-closed", "1"); } catch (e) {}
      var logo = $(".header__logo"); if (logo) logo.focus();
    });
  }

  /* ---------- Header: shadow after 8px, hide on scroll down, show on scroll up ---------- */
  var header = $("[data-header]");
  if (header) {
    var lastY = window.scrollY, ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        header.classList.toggle("is-scrolled", y > 8);
        var busy = $(".mega.is-open") || $(".search-panel.is-open");
        if (y > lastY && y > 240 && !busy) header.classList.add("is-hidden");
        else if (y < lastY - 4) header.classList.remove("is-hidden");
        lastY = y; ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Mega menus ---------- */
  var triggers = $$("[data-mega-trigger]"), hoverTimer;
  function panelOf(t) { return doc.getElementById(t.getAttribute("aria-controls")); }
  function closeMega(except) {
    triggers.forEach(function (t) { if (t !== except) { t.setAttribute("aria-expanded", "false"); panelOf(t).classList.remove("is-open"); } });
  }
  function openMega(t) { closeSearch(); closeMega(t); t.setAttribute("aria-expanded", "true"); panelOf(t).classList.add("is-open"); }
  triggers.forEach(function (t) {
    var item = t.closest(".nav-item"), panel = panelOf(t);
    t.addEventListener("click", function () { t.getAttribute("aria-expanded") === "true" ? closeMega() : openMega(t); });
    item.addEventListener("mouseenter", function () { clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { openMega(t); }, 200); });
    item.addEventListener("mouseleave", function () { clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { if (!item.contains(doc.activeElement)) closeMega(); }, 150); });
    item.addEventListener("focusout", function (ev) { if (!item.contains(ev.relatedTarget)) { t.setAttribute("aria-expanded", "false"); panel.classList.remove("is-open"); } });
    t.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); openMega(t); var f = $("a", panel); if (f) f.focus(); }
    });
    panel.addEventListener("keydown", function (ev) {
      var cols = $$(".mega__col", panel).map(function (c) { return $$("a", c); }).filter(function (l) { return l.length; });
      var ci = -1, li = -1;
      cols.forEach(function (links, i) { var j = links.indexOf(doc.activeElement); if (j > -1) { ci = i; li = j; } });
      if (ci < 0) return;
      var go = null;
      if (ev.key === "ArrowDown") go = cols[ci][Math.min(li + 1, cols[ci].length - 1)];
      if (ev.key === "ArrowUp") go = li === 0 ? t : cols[ci][li - 1];
      if (ev.key === "ArrowRight" && cols[ci + 1]) go = cols[ci + 1][Math.min(li, cols[ci + 1].length - 1)];
      if (ev.key === "ArrowLeft" && cols[ci - 1]) go = cols[ci - 1][Math.min(li, cols[ci - 1].length - 1)];
      if (go) { ev.preventDefault(); go.focus(); }
    });
  });

  /* ---------- Search panel with live results ---------- */
  var sToggle = $("[data-search-toggle]"), sPanel = $("[data-search-panel]"), sInput = $("[data-search-input]");
  function closeSearch(returnFocus) {
    if (!sPanel || !sPanel.classList.contains("is-open")) return;
    sPanel.classList.remove("is-open"); sToggle.setAttribute("aria-expanded", "false");
    if (returnFocus) sToggle.focus();
  }
  function renderResults(q) {
    var list = $("[data-search-results]"), count = $("[data-search-count]");
    q = (q || "").trim().toLowerCase();
    var keys = Object.keys(CATALOG).filter(function (k) { return !q || CATALOG[k].name.toLowerCase().indexOf(q) > -1 || k.indexOf(q) > -1; });
    if (!q) keys = ["wave-pro", "elite-pro", "led-mask", "smas"];
    list.innerHTML = keys.slice(0, 8).map(function (k) {
      var p = CATALOG[k];
      return '<li><a class="result" href="' + (p.url || "product.html") + '"><div class="ph ph--quiet" aria-hidden="true"></div><span><span class="result__name">' + esc(p.name) + '</span><br><span class="result__meta">' + money(p.price) + "</span></span></a></li>";
    }).join("") || '<li class="t-muted">No products match "' + esc(q) + '". Try a device name or a concern.</li>';
    if (q) count.textContent = keys.length + (keys.length === 1 ? " result" : " results");
  }
  if (sToggle && sPanel) {
    sToggle.addEventListener("click", function () {
      if (sPanel.classList.contains("is-open")) return closeSearch(true);
      closeMega(); renderResults(sInput.value); sPanel.classList.add("is-open"); sToggle.setAttribute("aria-expanded", "true");
      setTimeout(function () { sInput.focus(); }, 50);
    });
    var debounce;
    sInput.addEventListener("input", function () { clearTimeout(debounce); debounce = setTimeout(function () { renderResults(sInput.value); }, 150); });
    $$("[data-suggest]", sPanel).forEach(function (b) { b.addEventListener("click", function () { sInput.value = b.dataset.suggest; renderResults(sInput.value); sInput.focus(); }); });
    $("[data-search-form]").addEventListener("submit", function (ev) { ev.preventDefault(); renderResults(sInput.value); });
  }

  /* ---------- Drawers (cart, mobile menu): focus moves in, is trapped, Escape closes, focus returns ---------- */
  var overlay = $("[data-overlay]"), openDrawer = null, lastTrigger = null;
  function trap(ev) {
    if (!openDrawer) return;
    if (ev.key === "Escape") { closeDrawer(); return; }
    if (ev.key !== "Tab") return;
    var f = $$(FOCUSABLE, openDrawer).filter(visible);
    if (!f.length) return;
    if (ev.shiftKey && doc.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
    else if (!ev.shiftKey && doc.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
  }
  function showDrawer(id, trigger) {
    var d = doc.getElementById(id); if (!d) return;
    closeMega(); closeSearch();
    lastTrigger = trigger || doc.activeElement; openDrawer = d;
    d.classList.add("is-open"); overlay.classList.add("is-open"); doc.body.classList.add("is-locked");
    $$('[aria-controls="' + id + '"]').forEach(function (t) { t.setAttribute("aria-expanded", "true"); });
    d.addEventListener("keydown", trap);
    setTimeout(function () { var c = $("[data-close-drawer]", d); if (c) c.focus(); }, 60);
  }
  function closeDrawer() {
    if (!openDrawer) return;
    var d = openDrawer, id = d.id;
    d.classList.remove("is-open"); overlay.classList.remove("is-open"); doc.body.classList.remove("is-locked");
    $$('[aria-controls="' + id + '"]').forEach(function (t) { t.setAttribute("aria-expanded", "false"); });
    d.removeEventListener("keydown", trap); openDrawer = null;
    if (id === "mobile-menu") resetMnav();
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
  }
  $$("[data-open-drawer]").forEach(function (b) { b.addEventListener("click", function () { showDrawer(b.dataset.openDrawer, b); }); });
  $$("[data-close-drawer]").forEach(function (b) { b.addEventListener("click", closeDrawer); });
  if (overlay) overlay.addEventListener("click", closeDrawer);
  doc.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape" || openDrawer) return;
    var t = triggers.filter(function (x) { return x.getAttribute("aria-expanded") === "true"; })[0];
    if (t) { closeMega(); t.focus(); }
    closeSearch(true);
  });
  doc.addEventListener("click", function (ev) {
    if (!ev.target.closest(".nav-item")) closeMega();
    if (sPanel && !ev.target.closest("[data-search-panel], [data-search-toggle]")) closeSearch();
  });

  /* Mobile menu drill-down */
  var mnav = $("[data-mnav]");
  function resetMnav() {
    if (!mnav) return;
    $$('[data-level="2"]', mnav).forEach(function (p) { p.classList.remove("is-active"); });
    $('[data-level="1"]', mnav).classList.remove("is-behind");
    $$("[data-mnav-open]", mnav).forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  if (mnav) {
    $$("[data-mnav-source]", mnav).forEach(function (panel) {
      var src = doc.getElementById(panel.dataset.mnavSource), out = $("[data-mnav-groups]", panel);
      if (!src || !out) return;
      $$(".mega__heading", src).forEach(function (h) {
        var list = h.nextElementSibling; if (!list || !list.classList.contains("mega__list")) return;
        var g = doc.createElement("div"); g.className = "mnav__group";
        g.innerHTML = "<h3>" + h.textContent + '</h3><ul role="list">' + $$("a", list).map(function (a) {
          return '<li><a href="' + a.getAttribute("href") + '">' + esc(a.textContent.trim()) + "</a></li>";
        }).join("") + "</ul>";
        out.appendChild(g);
      });
    });
    $$("[data-mnav-open]", mnav).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = doc.getElementById(b.dataset.mnavOpen);
        $('[data-level="1"]', mnav).classList.add("is-behind"); p.classList.add("is-active"); b.setAttribute("aria-expanded", "true");
        setTimeout(function () { $("[data-mnav-back]", p).focus(); }, 60);
      });
    });
    $$("[data-mnav-back]", mnav).forEach(function (b) {
      b.addEventListener("click", function () {
        var p = b.closest('[data-level="2"]'), opener = $('[data-mnav-open="' + p.id + '"]', mnav);
        resetMnav(); opener.focus();
      });
    });
  }

  /* ---------- Cart ---------- */
  var FREE_SHIP = 75, PROTECT = 7.73;
  var cart = [{ id: "recovery-mask", qty: 1 }], gifts = 1, discount = null;
  var cartEl = $("[data-cart]");
  function lineHTML(it) {
    var p = CATALOG[it.id];
    return '<li class="line" data-line="' + it.id + '"><div class="ph ph--pink" role="img" aria-label="Placeholder image: ' + esc(p.img) + '"></div><div>' +
      '<div class="line__top"><div><p class="line__name">' + esc(p.name) + '</p><p class="line__note">' + esc(p.note || "Ships in 1–2 business days") + "</p></div>" +
      '<button class="icon-btn line__remove" type="button" data-remove="' + it.id + '" aria-label="Remove ' + esc(p.name) + '"><svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button></div>' +
      '<div class="line__bottom"><div class="stepper" role="group" aria-label="Quantity, ' + esc(p.name) + '">' +
      '<button type="button" data-qty="-1" data-id="' + it.id + '" aria-label="Decrease quantity"' + (it.qty <= 1 ? " disabled" : "") + '><svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
      '<output aria-live="polite">' + it.qty + "</output>" +
      '<button type="button" data-qty="1" data-id="' + it.id + '" aria-label="Increase quantity"><svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>' +
      (p.was ? '<span class="price"><span class="price__sale">' + money(p.price * it.qty) + '</span><s class="price__was">' + money(p.was * it.qty) + "</s></span>" : '<span class="price">' + money(p.price * it.qty) + "</span>") +
      "</div></div></li>";
  }
  function renderCart(pop) {
    if (!cartEl) return;
    var sub = cart.reduce(function (s, it) { return s + CATALOG[it.id].price * it.qty; }, 0);
    var saved = cart.reduce(function (s, it) { var p = CATALOG[it.id]; return s + (p.was ? (p.was - p.price) * it.qty : 0); }, 0);
    var off = discount ? Math.round(sub * 0.25 * 100) / 100 : 0;
    var count = cart.reduce(function (s, it) { return s + it.qty; }, 0) + (cart.length ? gifts : 0);
    $("[data-cart-lines]", cartEl).innerHTML = cart.map(lineHTML).join("");
    var empty = !cart.length;
    $("[data-cart-empty]", cartEl).hidden = !empty;
    $("[data-cart-items-group]", cartEl).hidden = empty;
    $("[data-cart-gifts]", cartEl).hidden = empty;
    $("[data-cart-foot]", cartEl).hidden = empty;
    $("[data-ship-bar]", cartEl).hidden = empty;
    var left = Math.max(0, FREE_SHIP - (sub - off));
    var bar = $("[data-ship-bar]", cartEl);
    bar.classList.toggle("is-complete", !left);
    $("[data-ship-msg]", cartEl).innerHTML = left ? "You're <strong>" + money(left) + "</strong> away from free US shipping" : "You've unlocked <strong>free US shipping</strong>";
    var prog = $("[data-ship-progress]", cartEl);
    prog.setAttribute("aria-valuenow", Math.round(Math.min(FREE_SHIP, sub - off)));
    $(".progress__fill", prog).style.transform = "scaleX(" + Math.min(1, (sub - off) / FREE_SHIP).toFixed(3) + ")";
    var totals = $(".cart__totals", cartEl);
    totals.innerHTML = '<div class="cart__subtotal"><span>Subtotal</span><span data-cart-subtotal>' + money(sub - off) + "</span></div>" +
      (saved + off ? '<div class="cart__savings"><span>You save</span><span>' + money(saved + off) + "</span></div>" : "") +
      '<div class="t-small t-muted"><span>Shipping and taxes calculated at checkout</span></div>';
    $("[data-cart-heading-count]", cartEl).textContent = "(" + count + ")";
    $$("[data-cart-count]").forEach(function (c) {
      c.textContent = count; c.hidden = !count;
      if (pop && !reduced()) { c.classList.remove("is-pop"); void c.offsetWidth; c.classList.add("is-pop"); }
    });
    $$("[data-cart-button]").forEach(function (b) { b.setAttribute("aria-label", "Cart, " + count + (count === 1 ? " item" : " items")); });
  }
  function addToCart(ids, btn) {
    ids.split(",").forEach(function (id) {
      var it = cart.filter(function (x) { return x.id === id; })[0];
      if (it) it.qty++; else cart.push({ id: id, qty: 1 });
    });
    var label = btn.innerHTML;
    btn.setAttribute("aria-busy", "true");
    setTimeout(function () {
      btn.removeAttribute("aria-busy"); btn.classList.add("is-added");
      btn.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>Added</span>';
      renderCart(true);
      toast("Item added to cart");
      showDrawer("cart-drawer", btn);
      setTimeout(function () { btn.classList.remove("is-added"); btn.innerHTML = label; }, 2000);
    }, reduced() ? 0 : 400);
  }
  doc.addEventListener("click", function (ev) {
    var add = ev.target.closest("[data-add-to-cart]");
    if (add) { ev.preventDefault(); addToCart(add.dataset.addToCart, add); return; }
    var q = ev.target.closest("[data-qty]");
    if (q) {
      var it = cart.filter(function (x) { return x.id === q.dataset.id; })[0];
      if (it) { it.qty = Math.max(1, it.qty + Number(q.dataset.qty)); renderCart(); var again = $('[data-qty="' + q.dataset.qty + '"][data-id="' + it.id + '"]'); if (again && !again.disabled) again.focus(); else { var o = $('[data-line="' + it.id + '"] [data-qty="1"]'); if (o) o.focus(); } }
      return;
    }
    var r = ev.target.closest("[data-remove]");
    if (r) {
      var name = CATALOG[r.dataset.remove].name;
      cart = cart.filter(function (x) { return x.id !== r.dataset.remove; });
      renderCart(); toast(name + " removed from cart", "info");
      var next = $("[data-remove]", cartEl) || $("[data-cart-empty] a", cartEl) || $("[data-close-drawer]", cartEl);
      if (next) next.focus();
    }
  });
  var dForm = $("[data-discount-form]");
  if (dForm) dForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var input = $("input", dForm), msg = $("[data-discount-msg]", dForm), code = input.value.trim().toUpperCase();
    msg.hidden = false;
    if (code === "HOLIDAY") {
      discount = code; input.removeAttribute("aria-invalid");
      msg.className = "notice notice--success"; msg.setAttribute("role", "status");
      msg.innerHTML = '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>HOLIDAY applied: 25% off sitewide</span>';
      renderCart();
    } else {
      input.setAttribute("aria-invalid", "true");
      msg.className = "field__error"; msg.setAttribute("role", "alert");
      msg.innerHTML = '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg><span>' + (code ? "We don't recognise that code. Check the spelling and try again." : "Enter a discount code.") + "</span>";
      input.focus();
    }
  });
  renderCart();

  /* ---------- Product row carousels ---------- */
  $$("[data-carousel]").forEach(function (c) {
    var section = c.closest("section") || doc;
    var track = $("[data-carousel-track]", c), prev = $("[data-carousel-prev]", section), next = $("[data-carousel-next]", section), status = $("[data-carousel-status]", section);
    var items = Array.prototype.slice.call(track.children);
    function step() { return items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth; }
    function update() {
      var s = step(), per = Math.max(1, Math.round(track.clientWidth / s)), first = Math.round(track.scrollLeft / s) + 1;
      var last = Math.min(items.length, first + per - 1);
      if (status) status.textContent = first + "–" + last + " of " + items.length;
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    }
    function go(dir) { track.scrollBy({ left: dir * Math.max(step(), track.clientWidth - step() / 2), behavior: reduced() ? "auto" : "smooth" }); }
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    track.addEventListener("keydown", function (ev) {
      if (ev.target !== track) return;
      if (ev.key === "ArrowRight") { ev.preventDefault(); go(1); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); go(-1); }
    });
    var t; track.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener("resize", update); update();
  });

  /* ---------- Before and after slider ---------- */
  $$("[data-ba]").forEach(function (ba) {
    var range = $("[data-ba-range]", ba), after = $("[data-ba-after]", ba), handle = $("[data-ba-handle]", ba);
    function set() {
      var v = Number(range.value);
      after.style.clipPath = "inset(0 0 0 " + v + "%)";
      handle.style.transform = "translateX(" + v + "cqw)";
      range.setAttribute("aria-valuetext", (100 - v) + "% after, " + v + "% before");
    }
    range.addEventListener("input", set); set();
  });

  /* ---------- Hero slider: buttons, dots, arrow keys, swipe. No autoplay. ---------- */
  $$("[data-hero-slider]").forEach(function (h) {
    var slides = $$("[data-slide]", h), dots = $$("[data-slide-to]", h), status = $("[data-slide-status]", h), cur = 0;
    function go(n, focusDot) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, j) {
        var on = j === cur;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
        s.inert = !on;
      });
      dots.forEach(function (d, j) { d.setAttribute("aria-current", j === cur ? "true" : "false"); });
      if (status) status.textContent = "Slide " + (cur + 1) + " of " + slides.length;
      if (focusDot) dots[cur].focus();
    }
    dots.forEach(function (d, j) { d.addEventListener("click", function () { go(j); }); });
    h.addEventListener("keydown", function (ev) {
      if (!ev.target.closest(".hero__controls")) return;
      if (ev.key === "ArrowRight") { ev.preventDefault(); go(cur + 1, !!ev.target.closest(".hero__dots")); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); go(cur - 1, !!ev.target.closest(".hero__dots")); }
    });
    var x0 = null, track = $(".hero__slides", h);
    track.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; });
    track.addEventListener("pointerup", function (ev) {
      if (x0 === null) return; var dx = ev.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    });
  });

  /* ---------- Press marquee pause ---------- */
  $$("[data-marquee-toggle]").forEach(function (b) {
    var m = $("[data-marquee]", b.closest("section"));
    b.addEventListener("click", function () {
      var paused = m.classList.toggle("is-paused");
      b.setAttribute("aria-pressed", paused ? "true" : "false");
      b.innerHTML = paused
        ? '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><span>Play</span>'
        : '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><span>Pause</span>';
    });
  });

  /* ---------- Newsletter ---------- */
  $$("[data-newsletter]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = $("input[type=email]", f), err = $("[data-error]", f), ok = $("[data-success]", f);
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      err.hidden = valid; ok.hidden = !valid;
      if (valid) { input.removeAttribute("aria-invalid"); input.value = ""; }
      else { input.setAttribute("aria-invalid", "true"); input.focus(); }
    });
  });

  /* ---------- Collection: filters, sort, layout, load more, compare ---------- */
  var grid = $("[data-product-grid]");
  if (grid) {
    var PAGE = 11, shown = PAGE; /* 11 products + the promo tile fill three rows of four */
    var cells = $$("li[data-order]", grid), promo = $("[data-promo]", grid);
    var countEl = $("[data-result-count]"), loadBtn = $("[data-load-more-btn]"), loadCount = $("[data-load-count]"), loadBox = $("[data-load-more]");
    var activeBox = $("[data-active-filters]");
    function selected() {
      var f = {};
      $$("[data-filter]:checked").forEach(function (c) { (f[c.dataset.filter] = f[c.dataset.filter] || []).push(c.value); });
      return f;
    }
    function matches(li, f) {
      return Object.keys(f).every(function (k) {
        if (k === "rating") return true; /* ratings come from the review app; not filterable in the mockup */
        var v = (li.dataset[k] || "").split(" ");
        return f[k].some(function (x) { return v.indexOf(x) > -1; });
      });
    }
    function apply() {
      var f = selected(), visible = cells.filter(function (li) { return matches(li, f); });
      cells.forEach(function (li) { li.hidden = true; });
      visible.slice(0, shown).forEach(function (li) { li.hidden = false; });
      var n = Math.min(shown, visible.length);
      if (countEl) countEl.textContent = "Showing " + n + " of " + visible.length + " devices";
      if (loadCount) loadCount.textContent = "You've viewed " + n + " of " + visible.length + " devices";
      if (loadBox) { loadBox.hidden = visible.length <= shown; $(".progress__fill", loadBox).style.transform = "scaleX(" + (visible.length ? n / visible.length : 1).toFixed(3) + ")"; }
      if (promo) promo.hidden = Object.keys(f).length > 0;
      activeBox.innerHTML = $$("[data-filter]:checked").map(function (c) {
        return '<button class="chip" type="button" data-remove-filter="' + c.name + ":" + c.value + '" aria-label="Remove filter: ' + esc(c.parentNode.textContent.trim()) + '">' + esc(c.parentNode.textContent.trim()) +
          ' <svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-close"></use></svg></button>';
      }).join("");
    }
    $$("[data-filter]").forEach(function (c) { c.addEventListener("change", function () { shown = PAGE; apply(); }); });
    activeBox.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-remove-filter]"); if (!b) return;
      var parts = b.dataset.removeFilter.split(":"), c = $('[data-filter][name="' + parts[0] + '"][value="' + parts[1] + '"]');
      if (c) { c.checked = false; shown = PAGE; apply(); if (countEl) countEl.focus && countEl.setAttribute("tabindex", "-1"), countEl.focus(); }
    });
    var clr = $("[data-filters-clear]");
    if (clr) clr.addEventListener("click", function () { $$("[data-filter]").forEach(function (c) { c.checked = false; }); shown = PAGE; apply(); });
    if (loadBtn) loadBtn.addEventListener("click", function () {
      var before = cells.filter(function (li) { return !li.hidden; }).length;
      shown += PAGE; apply();
      var first = cells.filter(function (li) { return !li.hidden; })[before];
      if (first) { var a = $(".card__link", first); if (a) a.focus(); }
    });
    var sort = $("[data-sort]");
    if (sort) sort.addEventListener("change", function () {
      var v = sort.value;
      cells.sort(function (a, b) {
        if (v === "price-asc") return a.dataset.value - b.dataset.value;
        if (v === "price-desc") return b.dataset.value - a.dataset.value;
        return a.dataset.order - b.dataset.order;
      });
      cells.forEach(function (li) { grid.appendChild(li); });
      if (promo && v === "featured") grid.insertBefore(promo, cells[4] || null); else if (promo) grid.insertBefore(promo, cells[4] || null);
      apply();
      toast("Sorted: " + sort.options[sort.selectedIndex].text, "info");
    });
    $$("[data-cols]").forEach(function (b) {
      if (b === grid) return;
      b.addEventListener("click", function () {
        grid.dataset.cols = b.dataset.cols;
        $$("button[data-cols]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
    apply();
  }
  var tray = $("[data-compare-tray]");
  if (tray) {
    var list = $("[data-compare-list]", tray), go = $("[data-compare-go]", tray);
    function syncCompare(changed) {
      var picked = $$("[data-compare]:checked");
      if (picked.length > 4 && changed) { changed.checked = false; toast("You can compare up to 4 devices", "warning"); picked = $$("[data-compare]:checked"); }
      list.innerHTML = picked.map(function (c) { return "<li>" + esc(c.dataset.name) + "</li>"; }).join("");
      go.textContent = "Compare " + picked.length + " devices";
      tray.classList.toggle("is-open", picked.length >= 2);
      if (picked.length === 1 && changed && changed.checked) toast("Select one more device to compare", "info");
    }
    $$("[data-compare]").forEach(function (c) { c.addEventListener("change", function () { syncCompare(c); }); });
    $("[data-compare-clear]", tray).addEventListener("click", function () { $$("[data-compare]").forEach(function (c) { c.checked = false; }); syncCompare(); var f = $("[data-compare]"); if (f) f.focus(); });
  }

  /* ---------- Blog: topic chips ---------- */
  var postGrid = $("[data-post-grid]");
  if (postGrid) {
    $$("[data-topic-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.dataset.topicFilter, n = 0;
        $$("[data-topic-filter]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        $$("li[data-topic]", postGrid).forEach(function (li) { var on = t === "all" || li.dataset.topic === t; li.hidden = !on; if (on) n++; });
        $("[data-topic-count]").textContent = n ? n + " articles shown" : "No articles in this topic on this page";
      });
    });
  }

  /* ---------- Article: table of contents highlight, copy link ---------- */
  var toc = $("[data-toc]");
  if (toc && "IntersectionObserver" in window) {
    var links = $$("a", toc), map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var tio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) { links.forEach(function (a) { a.removeAttribute("aria-current"); }); map[x.target.id].setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var h = doc.getElementById(id); if (h) tio.observe(h); });
  }
  $$("[data-copy-link]").forEach(function (b) {
    b.addEventListener("click", function () {
      var done = function () { toast("Link copied"); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
    });
  });

  /* ---------- Product page ---------- */
  var mainImg = $("[data-gallery-main]");
  $$("[data-thumb]").forEach(function (t) {
    t.addEventListener("click", function () {
      $$("[data-thumb]").forEach(function (x) { x.setAttribute("aria-current", x === t ? "true" : "false"); });
      if (mainImg) { mainImg.setAttribute("aria-label", "Placeholder image: " + t.dataset.thumb); }
      var z = $("[data-zoom-stage] .ph"); if (z) z.setAttribute("aria-label", "Placeholder image: " + t.dataset.thumb);
    });
  });
  var zd = $("[data-zoom-dialog]");
  if (zd && zd.showModal) {
    var stage = $("[data-zoom-stage]", zd), zimg = $(".ph", stage);
    $("[data-zoom-open]").addEventListener("click", function () { zd.showModal(); });
    $("[data-zoom-close]", zd).addEventListener("click", function () { zd.close(); });
    zd.addEventListener("click", function (ev) { if (ev.target === zd) zd.close(); });
    zd.addEventListener("close", function () { stage.classList.remove("is-zoomed"); zimg.style.transformOrigin = ""; });
    stage.addEventListener("click", function () { stage.classList.toggle("is-zoomed"); });
    stage.addEventListener("pointermove", function (ev) {
      var r = stage.getBoundingClientRect();
      zimg.style.transformOrigin = ((ev.clientX - r.left) / r.width * 100) + "% " + ((ev.clientY - r.top) / r.height * 100) + "%";
    });
  }
  $$("[data-colour]").forEach(function (r) {
    r.addEventListener("change", function () { $$("[data-colour-name]").forEach(function (n) { n.textContent = r.value; }); });
  });
  var pq = 1, pqOut = $("[data-pdp-qty-value]");
  $$("[data-pdp-qty]").forEach(function (b) {
    b.addEventListener("click", function () {
      pq = Math.max(1, pq + Number(b.dataset.pdpQty)); pqOut.textContent = pq;
      $('[data-pdp-qty="-1"]').disabled = pq <= 1;
    });
  });
  var tabbar = $("[data-tabbar]");
  if (tabbar && "IntersectionObserver" in window) {
    var tlinks = $$("a", tabbar), tmap = {};
    tlinks.forEach(function (a) { tmap[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        tlinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var a = tmap[x.target.id]; a.setAttribute("aria-current", "true");
        a.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced() ? "auto" : "smooth" });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(tmap).forEach(function (id) { var s = doc.getElementById(id); if (s) obs.observe(s); });
  }
  var satc = $("[data-sticky-atc]"), matc = $("[data-main-atc]");
  if (satc && matc && "IntersectionObserver" in window) {
    var footerIn = false, mainOut = false;
    function syncAtc() {
      var on = mainOut && !footerIn;
      satc.classList.toggle("is-visible", on);
      satc.setAttribute("aria-hidden", on ? "false" : "true");
      $("button", satc).tabIndex = on ? 0 : -1;
    }
    new IntersectionObserver(function (en) { mainOut = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; syncAtc(); }).observe(matc);
    new IntersectionObserver(function (en) { footerIn = en[0].isIntersecting; syncAtc(); }).observe($(".site-footer"));
  }
  $$("[data-video-play]").forEach(function (b) {
    b.addEventListener("click", function () { toast("Video placeholder: the product film plays here, muted, with captions on.", "info"); });
  });
  $$("[data-video-hero-toggle]").forEach(function (b) {
    var h = b.closest("[data-video-hero]");
    if (reduced()) { h.classList.add("is-paused"); b.setAttribute("aria-pressed", "true"); $("span", b).textContent = "Play background video"; }
    b.addEventListener("click", function () {
      var p = h.classList.toggle("is-paused");
      b.setAttribute("aria-pressed", p ? "true" : "false");
      $("span", b).textContent = p ? "Play background video" : "Pause background video";
    });
  });

  /* ---------- Device finder quiz ---------- */
  $$("[data-quiz]").forEach(function (q) {
    var steps = $$("[data-quiz-step]", q), i = 0, status = $("[data-quiz-status]", q), bar = $("[data-quiz-bar]", q);
    var back = $("[data-quiz-back]", q), next = $("[data-quiz-next]", q), err = $("[data-quiz-error]", q), result = $("[data-quiz-result]", q), nav = $("[data-quiz-nav]", q);
    var MATCH = {
      lines: ["micro-classic", "Personal Microderm Classic", "Professional-inspired microdermabrasion for smoother-looking texture and fine lines."],
      breakouts: ["led-clean-acne", "PMD LED Clean Acne", "Sonic cleansing with blue light, for clearer-looking skin."],
      dull: ["clean-pro-rq", "PMD Clean Pro RQ", "A deeper daily cleanse for a brighter, fresher look."],
      firmness: ["smas", "PMD SMAS Lifting Massage Band", "A hands-free band for a lifted, sculpted-looking jawline."]
    };
    function show(n) {
      i = n; err.hidden = true;
      steps.forEach(function (s, j) { s.classList.toggle("is-active", j === i); });
      status.textContent = "Question " + (i + 1) + " of " + steps.length;
      bar.style.transform = "scaleX(" + ((i + 1) / steps.length).toFixed(3) + ")";
      back.disabled = i === 0;
      next.innerHTML = (i === steps.length - 1 ? "See my match" : "Next") + ' <svg class="icon btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-arrow-right"></use></svg>';
      var first = $("input", steps[i]); if (first && n > 0) first.focus();
    }
    q.addEventListener("change", function (ev) { if (ev.target.type === "radio") err.hidden = true; });
    next.addEventListener("click", function () {
      if (!$("input:checked", steps[i])) { err.hidden = false; err.setAttribute("role", "alert"); return; }
      if (i < steps.length - 1) return show(i + 1);
      var m = MATCH[$('input[name="concern"]:checked', q).value];
      steps.forEach(function (s) { s.classList.remove("is-active"); });
      nav.hidden = true; result.hidden = false;
      $("[data-quiz-name]", q).textContent = m[1];
      $("[data-quiz-why]", q).textContent = m[2];
      $("[data-quiz-price]", q).textContent = money(CATALOG[m[0]].price);
      $("[data-quiz-add]", q).dataset.addToCart = m[0];
      status.textContent = "Your match is ready"; bar.style.transform = "scaleX(1)";
      result.focus();
    });
    back.addEventListener("click", function () { if (i > 0) show(i - 1); });
    $("[data-quiz-restart]", q).addEventListener("click", function () { q.reset(); result.hidden = true; nav.hidden = false; show(0); $("input", steps[0]).focus(); });
  });

  /* ---------- Brand guide: copy buttons, motion demo ---------- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.dataset.copy, done = function () { toast("Copied " + v); };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, done); else done();
    });
  });
  $$("[data-motion-demo]").forEach(function (b) {
    var box = $("[data-motion-box]", b.parentNode);
    b.addEventListener("click", function () {
      box.classList.add("is-out"); void box.offsetWidth;
      setTimeout(function () { box.classList.remove("is-out"); }, 30);
    });
  });

  /* ---------- Section reveals (15% in view, plays once, children stagger 55ms) ---------- */
  var stagger = parseFloat(getComputedStyle(root).getPropertyValue("--stagger")) || 120;
  $$("[data-stagger]").forEach(function (g) {
    $$(".reveal", g).forEach(function (el, i) { el.style.transitionDelay = reduced() ? "0ms" : (i * stagger) + "ms"; });
  });
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced()) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Count-up stats: only elements with a numeric data-count (placeholders stay static) ---------- */
  $$("[data-count]").forEach(function (el) {
    var target = Number(el.dataset.count), suffix = el.dataset.suffix || "";
    if (isNaN(target) || reduced() || !("IntersectionObserver" in window)) return;
    var ob = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; ob.disconnect();
      var t0 = performance.now();
      (function tick(now) {
        var k = Math.min(1, (now - t0) / 1400), v = Math.round(target * (1 - Math.pow(1 - k, 3)));
        el.textContent = v + suffix; if (k < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.5 });
    ob.observe(el);
  });
})();
