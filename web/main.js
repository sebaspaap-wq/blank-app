/* =========================================================
   NOMAD — interactions, product configurator & cart
   ========================================================= */
(() => {
  "use strict";

  /* ---------- Store configuration (edit prices / checkout here) ---------- */
  const CONFIG = {
    currency: "EUR",
    freeShippingFrom: 40,
    shippingFee: 4.95,
    subscribeDiscount: 0.15,
    // Paste your Shopify store domain + variant IDs to turn checkout on:
    // the cart is sent as a Shopify cart permalink (https://<domain>/cart/<id>:<qty>,...).
    shopifyDomain: "",
    variants: {
      // "obsidian-1": "1234567890", "obsidian-3": "...", "taupe-1": "...", "ladder-1": "..."
    },
  };

  const PRODUCTS = {
    obsidian: {
      name: "Obsidian", strength: "4 mg", pieces: 30,
      desc: "The stronger start. Deep black stone finish, brushed-gold lid, 30 pieces of smooth, clean-tasting nicotine gum.",
      prices: { 1: 12.95, 3: 34.95, 6: 62.15 },
      images: { pack: "assets/img/obsidian.webp", detail: "assets/img/detail-obsidian.webp", case: "assets/img/case-open.webp", life: "assets/img/night-obsidian.webp" },
      thumbs: { pack: "assets/img/obsidian-sm.webp", detail: "assets/img/detail-obsidian-sm.webp", case: "assets/img/case-open-sm.webp", life: "assets/img/night-obsidian-sm.webp" },
    },
    taupe: {
      name: "Taupe", strength: "2 mg", pieces: 30,
      desc: "The lighter step. Warm taupe stone finish, brushed-gold lid, 30 pieces of smooth, clean-tasting nicotine gum.",
      prices: { 1: 12.95, 3: 34.95, 6: 62.15 },
      images: { pack: "assets/img/taupe.webp", detail: "assets/img/detail-taupe.webp", case: "assets/img/case-open.webp", life: "assets/img/night-taupe.webp" },
      thumbs: { pack: "assets/img/taupe-sm.webp", detail: "assets/img/detail-taupe-sm.webp", case: "assets/img/case-open-sm.webp", life: "assets/img/night-taupe-sm.webp" },
    },
    ladder: {
      name: "Ladder Kit", strength: "4 + 2 mg", pieces: 180,
      desc: "The full 90 day ladder in one box: 3 × Obsidian 4 mg to start strong, 3 × Taupe 2 mg to step down. Our best value.",
      prices: { 1: 64.95 },
      compare: 77.70,
      images: { pack: "assets/img/duo-marble.webp", detail: "assets/img/terrace.webp", case: "assets/img/case-open.webp", life: "assets/img/sunset.webp" },
      thumbs: { pack: "assets/img/duo-marble-sm.webp", detail: "assets/img/terrace-sm.webp", case: "assets/img/case-open-sm.webp", life: "assets/img/sunset-sm.webp" },
    },
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: CONFIG.currency }).format(n);
  const round = (n) => Math.round(n * 100) / 100;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  /* ---------- Toast ---------- */
  const toastEl = $(".toast");
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2800);
  };
  $$("[data-toast]").forEach((b) => b.addEventListener("click", () => toast(b.dataset.toast)));

  /* ---------- Split hero heading into lines ---------- */
  $$("[data-split]").forEach((h) => {
    const lines = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = lines.map((l, i) => `<span class="split-line"><span style="transition-delay:${0.15 + i * 0.12}s">${l.trim()}</span></span>`).join("");
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      io.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  // stagger siblings
  $$("[data-reveal]").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal"));
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 6) * 0.09}s`);
  });

  function revealHero() {
    $$(".hero [data-reveal]").forEach((el, i) => {
      el.style.setProperty("--d", `${0.25 + i * 0.12}s`);
      requestAnimationFrame(() => el.classList.add("is-in"));
    });
    $$("[data-reveal]:not(.hero [data-reveal])").forEach((el) => io.observe(el));
  }

  /* ---------- Age gate ---------- */
  const gate = $("#gate");
  const startPage = () => { document.body.classList.remove("is-locked"); revealHero(); };
  if (store.get("nomad-age-ok", false)) {
    startPage();
  } else {
    gate.hidden = false;
    $("[data-gate='yes']", gate).focus();
    gate.addEventListener("click", (e) => {
      const b = e.target.closest("[data-gate]");
      if (!b) return;
      if (b.dataset.gate === "yes") {
        store.set("nomad-age-ok", true);
        gate.classList.add("is-leaving");
        setTimeout(() => { gate.hidden = true; }, 700);
        startPage();
      } else {
        $(".gate__denied", gate).hidden = false;
        $(".gate__actions", gate).hidden = true;
      }
    });
  }

  /* ---------- Count-up stats ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
      countIO.unobserve(el);
      if (reduceMotion) return;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Mobile menu ---------- */
  const burger = $(".nav__burger");
  const menu = $("#mobile-menu");
  const menuOpen = () => burger.getAttribute("aria-expanded") === "true";
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    $("#nav").classList.toggle("is-solid", open || scrollY > 40);
  };
  burger.addEventListener("click", () => setMenu(!menuOpen()));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  /* ---------- Nav: solid on scroll, hide on scroll down ---------- */
  const nav = $("#nav");
  const buybar = $(".buybar");
  const shopSec = $("#shop");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-solid", y > 40);
    nav.classList.toggle("is-hidden", y > 600 && y > lastY && !nav.contains(document.activeElement) && !menuOpen());
    lastY = y;

    const r = shopSec.getBoundingClientRect();
    const inShop = r.top < innerHeight && r.bottom > 0;
    buybar.classList.toggle("is-show", y > innerHeight * 0.8 && !inShop);

    // parallax
    if (!reduceMotion) {
      const jm = $(".journey__media > img");
      const jr = jm.parentElement.getBoundingClientRect();
      if (jr.top < innerHeight && jr.bottom > 0) jm.style.transform = `translate3d(0, ${(jr.top / innerHeight) * -60}px, 0)`;
    }
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  // active link
  const links = $$(".nav__links a");
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = en.target.id === "shop" ? "collection" : en.target.id === "craft" ? "collection" : en.target.id;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["top", "gum", "collection", "shop", "craft", "story", "faq"].forEach((id) => { const s = document.getElementById(id); if (s) secIO.observe(s); });

  /* ---------- Product configurator ---------- */
  const state = { edition: "obsidian", packs: 1, plan: "sub", view: "pack" };
  const els = {
    name: $("#p-name"), strength: $("#p-strength"), price: $("#p-price"), compare: $("#p-compare"),
    unit: $("#p-unit"), desc: $("#p-desc"), label: $("#opt-edition-label"), qty: $("#opt-qty"),
    stage: $("#stage-img"), total: $("#add-total"),
    sub: $("[data-plan-price='sub']"), once: $("[data-plan-price='once']"),
  };

  const priceFor = (edition, packs, plan) => {
    const p = PRODUCTS[edition];
    const base = p.prices[packs] ?? p.prices[1];
    return round(plan === "sub" ? base * (1 - CONFIG.subscribeDiscount) : base);
  };
  const compareFor = (edition, packs) => {
    const p = PRODUCTS[edition];
    if (p.compare) return p.compare;
    return packs > 1 ? round(p.prices[1] * packs) : null;
  };

  const swapStage = (src) => {
    if (els.stage.getAttribute("src") === src) return;
    els.stage.classList.add("is-swapping");
    const img = new Image();
    img.onload = () => { els.stage.src = src; requestAnimationFrame(() => els.stage.classList.remove("is-swapping")); };
    img.src = src;
  };

  const render = () => {
    const p = PRODUCTS[state.edition];
    const packs = state.edition === "ladder" ? 1 : state.packs;
    const once = priceFor(state.edition, packs, "once");
    const sub = priceFor(state.edition, packs, "sub");
    const now = state.plan === "sub" ? sub : once;
    const cmp = compareFor(state.edition, packs);

    els.name.textContent = p.name;
    els.strength.textContent = p.strength;
    els.label.textContent = `${p.name} · ${p.strength}`;
    els.desc.textContent = p.desc;
    els.price.textContent = fmt(now);
    els.compare.hidden = !(cmp && cmp > now);
    if (cmp) els.compare.textContent = fmt(cmp);
    els.unit.textContent = `${fmt(now / (p.pieces * packs))} / piece`;
    els.sub.textContent = fmt(sub);
    els.once.textContent = fmt(once);
    els.total.textContent = fmt(now);
    els.qty.hidden = state.edition === "ladder";

    swapStage(p.images[state.view]);
    $$(".shop__thumbs button").forEach((b) => {
      b.querySelector("img").src = p.thumbs[b.dataset.thumb];
      b.classList.toggle("is-active", b.dataset.thumb === state.view);
    });
  };

  $$("input[name='edition']").forEach((i) => i.addEventListener("change", () => { state.edition = i.value; render(); }));
  $$("input[name='packs']").forEach((i) => i.addEventListener("change", () => { state.packs = +i.value; render(); }));
  $$("input[name='plan']").forEach((i) => i.addEventListener("change", () => { state.plan = i.value; render(); }));
  $$(".shop__thumbs button").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.thumb; render(); }));

  const pick = (edition) => {
    state.edition = edition;
    const r = $(`input[name='edition'][value='${edition}']`);
    if (r) r.checked = true;
    render();
  };
  $$("[data-pick]").forEach((a) => a.addEventListener("click", (e) => {
    pick(a.dataset.pick);
    if (a.tagName === "BUTTON") { e.preventDefault(); shopSec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
  }));

  /* ---------- Cart ---------- */
  const validItem = (i) => i && PRODUCTS[i.edition] && ["sub", "once"].includes(i.plan)
    && PRODUCTS[i.edition].prices[i.packs] !== undefined && Number.isInteger(i.qty) && i.qty > 0 && i.qty < 100;
  let cart = (Array.isArray(store.get("nomad-cart", [])) ? store.get("nomad-cart", []) : []).filter(validItem);
  const cartEls = {
    drawer: $("#cart"), scrim: $(".drawer-scrim"), items: $("[data-cart-items]"), empty: $("[data-cart-empty]"),
    subtotal: $("[data-cart-subtotal]"), ship: $("[data-cart-ship]"), shipText: $("[data-ship-text]"),
    shipBar: $("[data-ship-bar]"), countText: $("[data-cart-count-text]"), upsell: $("[data-upsell]"),
  };
  const keyOf = (i) => `${i.edition}-${i.packs}-${i.plan}`;

  const addToCart = (edition, packs, plan, { open = true } = {}) => {
    if (edition === "ladder") packs = 1;
    const item = { edition, packs, plan, qty: 1 };
    const found = cart.find((c) => keyOf(c) === keyOf(item));
    if (found) found.qty += 1; else cart.push(item);
    saveCart();
    const btn = $(".cart-btn");
    btn.classList.remove("is-bump"); void btn.offsetWidth; btn.classList.add("is-bump");
    if (open) openCart(); else toast(`${PRODUCTS[edition].name} added to your bag`);
  };

  const saveCart = () => { store.set("nomad-cart", cart); renderCart(); };

  const renderCart = () => {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = round(cart.reduce((s, i) => s + priceFor(i.edition, i.packs, i.plan) * i.qty, 0));
    $$("[data-cart-count]").forEach((c) => { c.textContent = count; c.hidden = count === 0; });
    cartEls.countText.textContent = count ? `(${count})` : "";
    cartEls.empty.hidden = count > 0;
    cartEls.items.hidden = count === 0;

    cartEls.items.innerHTML = cart.map((i, idx) => {
      const p = PRODUCTS[i.edition];
      const line = priceFor(i.edition, i.packs, i.plan) * i.qty;
      const packTxt = i.edition === "ladder" ? "3 × 4 mg + 3 × 2 mg" : `${i.packs} ${i.packs > 1 ? "packs" : "pack"} · ${p.strength}`;
      return `<li class="citem">
        <img src="${p.thumbs.pack}" alt="">
        <div>
          <p class="citem__name">${p.name}</p>
          <p class="citem__meta">${packTxt}<br>${i.plan === "sub" ? "Subscription · every 4 weeks · −15%" : "One-time purchase"}</p>
          <div class="qty" aria-label="Quantity">
            <button data-q="-1" data-i="${idx}" aria-label="Decrease quantity">−</button>
            <span>${i.qty}</span>
            <button data-q="1" data-i="${idx}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="citem__right">
          <span class="citem__price">${fmt(line)}</span>
          <button class="citem__remove" data-rm="${idx}">Remove</button>
        </div>
      </li>`;
    }).join("");

    const left = round(CONFIG.freeShippingFrom - subtotal);
    cartEls.shipText.innerHTML = count === 0
      ? `Free shipping on orders over <b>${fmt(CONFIG.freeShippingFrom)}</b>`
      : left > 0 ? `You're <b>${fmt(left)}</b> away from free shipping` : `<b>You've unlocked free shipping.</b>`;
    cartEls.shipBar.style.width = `${Math.min(100, (subtotal / CONFIG.freeShippingFrom) * 100)}%`;
    cartEls.subtotal.textContent = fmt(subtotal);
    cartEls.ship.textContent = count === 0 ? "—" : left > 0 ? fmt(CONFIG.shippingFee) : "Free";

    // Upsell the other edition if only one is in the bag
    const has = new Set(cart.map((i) => i.edition));
    const other = has.has("obsidian") && !has.has("taupe") && !has.has("ladder") ? "taupe"
      : has.has("taupe") && !has.has("obsidian") && !has.has("ladder") ? "obsidian" : null;
    cartEls.upsell.hidden = !other;
    if (other) {
      const p = PRODUCTS[other];
      $("[data-upsell-img]").src = p.thumbs.pack;
      $("[data-upsell-name]").textContent = p.name;
      $("[data-upsell-meta]").textContent = `${p.strength} · ${other === "taupe" ? "your next step" : "for a stronger start"}`;
      $("[data-upsell-add]").dataset.edition = other;
    }
  };

  cartEls.items.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]");
    const rm = e.target.closest("[data-rm]");
    if (q) {
      const it = cart[+q.dataset.i];
      it.qty += +q.dataset.q;
      if (it.qty < 1) cart.splice(+q.dataset.i, 1);
      saveCart();
    } else if (rm) {
      cart.splice(+rm.dataset.rm, 1);
      saveCart();
    }
  });
  $("[data-upsell-add]").addEventListener("click", (e) => addToCart(e.currentTarget.dataset.edition, 1, "once", { open: true }));

  let lastFocus;
  const openCart = () => {
    lastFocus = document.activeElement;
    cartEls.scrim.hidden = false;
    requestAnimationFrame(() => { cartEls.scrim.classList.add("is-open"); cartEls.drawer.classList.add("is-open"); });
    cartEls.drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    setTimeout(() => $("[data-close-cart]", cartEls.drawer).focus(), 50);
  };
  const closeCart = () => {
    cartEls.scrim.classList.remove("is-open");
    cartEls.drawer.classList.remove("is-open");
    cartEls.drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    setTimeout(() => { cartEls.scrim.hidden = true; }, 500);
    lastFocus?.focus?.();
  };
  $$("[data-open-cart]").forEach((b) => b.addEventListener("click", openCart));
  $$("[data-close-cart]").forEach((b) => b.addEventListener("click", closeCart));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (cartEls.drawer.classList.contains("is-open")) closeCart(); if (menuOpen()) setMenu(false); }
    if (e.key === "Tab" && cartEls.drawer.classList.contains("is-open")) {
      const f = $$("button, a[href], input", cartEls.drawer).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  $("#add-main").addEventListener("click", () => addToCart(state.edition, state.packs, state.plan));
  $$("[data-add]").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.add, 1, "once", { open: false })));

  $("[data-checkout]").addEventListener("click", () => {
    if (!cart.length) return toast("Your bag is empty.");
    const lines = cart.map((i) => [CONFIG.variants[`${i.edition}-${i.packs}`], i.qty]);
    if (CONFIG.shopifyDomain && lines.every(([id]) => id)) {
      location.href = `https://${CONFIG.shopifyDomain}/cart/${lines.map(([id, q]) => `${id}:${q}`).join(",")}`;
    } else {
      toast("Checkout launches soon — connect your store in main.js.");
    }
  });

  /* ---------- 90 day ladder ---------- */
  const ladderNotes = [
    "Start with Obsidian. Build steady days.",
    "Step down to Taupe. Lighter, same ritual.",
    "Nothing left to buy. That's the point.",
  ];
  const steps = $$(".ladder__steps li");
  const setStep = (n) => {
    steps.forEach((s, i) => s.classList.toggle("is-active", i === n));
    $(".ladder__note").textContent = ladderNotes[n];
    $(".ladder__bar span").style.width = `${((n + 1) / 3) * 100}%`;
  };
  steps.forEach((s, i) => {
    s.addEventListener("click", () => setStep(i));
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(i); } });
  });

  /* ---------- Gallery: drag to scroll + arrows ---------- */
  const rail = $(".gallery__rail");
  let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 4) { moved = true; rail.classList.add("is-drag"); }
    rail.scrollLeft = sl - dx;
  });
  addEventListener("pointerup", () => { down = false; rail.classList.remove("is-drag"); });
  rail.addEventListener("click", (e) => { if (moved) e.preventDefault(); }, true);
  $$("[data-rail]").forEach((b) => b.addEventListener("click", () => {
    rail.scrollBy({ left: +b.dataset.rail * rail.clientWidth * 0.6, behavior: reduceMotion ? "auto" : "smooth" });
  }));

  /* ---------- Newsletter ---------- */
  $(".join__form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#email");
    const msg = $(".join__msg");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      msg.textContent = "Please enter a valid email address.";
      input.focus();
      return;
    }
    // Hook up your email platform (Klaviyo, Mailchimp, ...) here.
    store.set("nomad-subscribed", input.value.trim());
    msg.textContent = "Welcome to NOMAD. Your code: WELCOME10";
    e.target.reset();
  });

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$(".faq details");
  faqs.forEach((d) => d.addEventListener("toggle", () => { if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; }); }));

  $$("[data-year]").forEach((y) => { y.textContent = new Date().getFullYear(); });

  render();
  renderCart();
})();
