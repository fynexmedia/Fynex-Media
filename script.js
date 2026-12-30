/* =========================================================
   FYNEX MEDIA — site interactions
   ========================================================= */

/* ---- Business settings: edit these ---- */
const CONFIG = {
  whatsappNumber: "916300916664",          // WhatsApp: country code + number, digits only
  phoneDisplay: "+91 6300 916 664",
  callNumber: "+917330924511",             // number for phone calls ("Call us")
  callDisplay: "+91 73309 24511",
  email: "fynexmedia.info@gmail.com",
  whatsappGreeting: "Hi FYNEX Media! I'd like to know more about your services.",
  whatsappLink: "https://wa.aisensy.com/aabus9",        // WhatsApp buttons & icons (AiSensy). The contact form uses whatsappNumber.
  // Contact form: every enquiry is emailed to this address (free service: formsubmit.co).
  // The very first enquiry sends an "Activate form" email to this inbox; click the
  // button in it once, and from then on every enquiry arrives as an email.
  // Leave empty to send enquiries to WhatsApp instead.
  formEmail: "fynexmedia.info@gmail.com",
};
CONFIG.formEndpoint = CONFIG.formEmail ? `https://formsubmit.co/ajax/${CONFIG.formEmail}` : "";

/* Google Analytics helper — safe no-op until GA is enabled in index.html */
const track = (event, params = {}) => {
  if (typeof window.gtag === "function") window.gtag("event", event, params);
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Loading screen: FYNEX logo draws itself while a 0-100% counter runs ----------
   Plays on every page load: a full run on the first page of a visit, a shorter one after that. */
(() => {
  const pre = document.getElementById("preloader");
  if (!pre) return;
  let seen = false;
  try { seen = sessionStorage.getItem("am-loaded") === "1"; sessionStorage.setItem("am-loaded", "1"); } catch (e) {}
  // Fast: a short intro on the first page of a visit only (good for Google's speed score);
  // later pages open instantly.
  if (seen || reduceMotion) { pre.remove(); return; }
  const minShow = 1100;
  const started = performance.now();
  const countEl = document.getElementById("plCount");
  const bar = pre.querySelector(".pl-progress__bar");
  let loaded = false, done = false;
  const tick = () => {
    if (done) return;
    const t = performance.now() - started;
    // creep towards 90% until the page has loaded, then run to 100%
    let p = Math.min(1, t / Math.max(minShow, 1));
    if (!loaded) p = Math.min(p, 0.9);
    const pct = Math.round(p * 100);
    if (countEl) countEl.textContent = pct;
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (loaded && p >= 1) return finish();
    requestAnimationFrame(tick);
  };
  const finish = () => {
    if (done) return;
    done = true;
    if (countEl) countEl.textContent = "100";
    if (bar) bar.style.transform = "scaleX(1)";
    setTimeout(() => {
      pre.classList.add("is-done");
      setTimeout(() => pre.remove(), 700);
    }, 150);
  };
  const onLoad = () => { loaded = true; };
  // wait for the page itself, not for every image/video, so visitors see content sooner
  if (document.readyState !== "loading") onLoad();
  else document.addEventListener("DOMContentLoaded", onLoad, { once: true });
  setTimeout(() => { loaded = true; }, 2000); // hard cap
  requestAnimationFrame(tick);
})();

/* ---------- Glowing cursor light (desktop mice only) ---------- */
(() => {
  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const glow = document.createElement("div"); glow.className = "cursor-glow";
  const dot = document.createElement("div"); dot.className = "cursor-dot";
  document.body.append(glow, dot);
  let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y, dx = x, dy = y, shown = false;
  window.addEventListener("mousemove", (e) => {
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; gx = dx = x; gy = dy = y; document.body.classList.add("has-cursor"); }
    const t = e.target.closest && e.target.closest("a, button, .folder, .ind, .creative, input, select, textarea, [role=button]");
    document.body.classList.toggle("cursor-hover", !!t);
  }, { passive: true });
  document.addEventListener("mouseleave", () => { document.body.classList.remove("has-cursor"); shown = false; });
  window.addEventListener("mousedown", () => document.body.classList.add("cursor-down"));
  window.addEventListener("mouseup", () => document.body.classList.remove("cursor-down"));
  const loop = () => {
    dx += (x - dx) * 0.35; dy += (y - dy) * 0.35;   // small light: follows closely
    gx += (x - gx) * 0.12; gy += (y - gy) * 0.12;   // soft glow: trails behind
    dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

/* ---------- Contact details / WhatsApp links ---------- */
const waLink = (text = CONFIG.whatsappGreeting) =>
  `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

$$(".js-whatsapp").forEach((a) => {
  a.href = CONFIG.whatsappLink || waLink();
  a.target = "_blank";
  a.rel = "noopener";
  a.addEventListener("click", () => track("whatsapp_click", { location: a.className }));
});
$$(".js-email").forEach((a) => {
  a.href = `mailto:${CONFIG.email}`;
  a.addEventListener("click", () => track("email_click"));
});
$$(".js-email-text").forEach((el) => (el.textContent = CONFIG.email));
$$(".js-phone-text").forEach((el) => (el.textContent = CONFIG.phoneDisplay));
$$(".js-call").forEach((a) => {
  a.href = `tel:${CONFIG.callNumber}`;
  a.addEventListener("click", () => track("phone_call_click"));
});
$$(".js-call-text").forEach((el) => (el.textContent = CONFIG.callDisplay));
$$("#year").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Sticky nav + mobile menu ---------- */
const nav = $("#nav");
const toTop = $("#toTop");
const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 30);
  toTop.classList.toggle("show", y > 700);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

const toggle = $("#navToggle");
const links = $("#navLinks");
const setMenu = (open) => {
  links.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
};
toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
$$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* Active link on scroll */
const sectionIds = ["home", "about", "services", "portfolio", "industries", "contact"];
const navAnchors = $$(".nav__links a:not(.btn)");
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
if (document.getElementById("home")) sectionIds.forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

/* ---------- Hero headline: 3D word flip-in ---------- */
(() => {
  const h1 = $(".hero__title");
  if (!h1 || h1.hasAttribute("data-no-split")) return;
  let d = 0;
  [...h1.childNodes].forEach((node) => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement("span");
        w.className = "w"; w.style.setProperty("--d", d++); w.textContent = part;
        frag.appendChild(w);
      });
      node.replaceWith(frag);
    } else if (node.nodeType === 1 && node.tagName !== "BR") {
      node.classList.add("w"); node.style.setProperty("--d", d++);
    }
  });
  h1.classList.remove("reveal");
})();

/* ---------- Hero 3D scene follows the mouse ---------- */
(() => {
  const scene = $("#heroScene");
  const hero = $(".hero");
  if (!scene || reduceMotion || !window.matchMedia("(hover: hover)").matches) return;
  hero.addEventListener("mousemove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    scene.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 16}deg)`;
  });
  hero.addEventListener("mouseleave", () => (scene.style.transform = ""));
})();

/* ---------- Our Valued Clients: continuous slideshow of every client logo ----------
   Logos come from the <ul id="clientLogos"> list in index.html (add a client there). */
(() => {
  const row = $("#clientRow");
  const list = $("#clientLogos");
  if (!row || !list) return;
  const brands = $$("li", list).map((li) => {
    const img = $("img", li);
    return { src: img.getAttribute("src"), alt: img.alt, dark: li.hasAttribute("data-dark"), small: li.hasAttribute("data-small") };
  });
  list.hidden = true;
  const card = (b) => `<div class="client-card${b.dark ? " client-card--dark" : ""}${b.small ? " client-card--small" : ""}"><img src="${b.src}" alt="${b.alt}" loading="lazy" /></div>`;
  // Two identical halves make the loop seamless; speed scales with the number of clients
  const half = brands.map(card).join("");
  row.innerHTML = `<div class="client-track" style="--dur:${Math.max(30, brands.length * 3.2)}s">${half}${half}</div>`;
})();

/* ---------- Assign 3D entrance styles per section ---------- */
const set3d = (sel, v) => $$(sel).forEach((el, i) => { if (!el.dataset["3d"]) el.dataset["3d"] = typeof v === "function" ? v(i) : v; });
set3d(".about__visual", "slide");
set3d(".about__copy > .reveal", "right");
set3d(".service", (i) => (i % 2 ? "flipx" : "flip"));
set3d(".why__intro > .reveal", "left");
set3d(".why__item", (i) => (i % 2 ? "right" : "left"));
set3d(".work", "zoom");
set3d(".step", "flipx");
set3d(".ind", "flip");
set3d(".t-slider", "zoom");
set3d(".cta-band__inner", "zoom");
set3d(".contact__info > .reveal", "left");
set3d(".form", "right");

/* ---------- Reveal on scroll (staggered) ---------- */
const revealIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 80}ms`;
      el.classList.add("in");
      el.addEventListener("transitionend", () => (el.style.transitionDelay = ""), { once: true });
      revealIO.unobserve(el);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
$$(".reveal").forEach((el) => revealIO.observe(el));

/* ---------- Counters ---------- */
const countIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const target = +el.dataset.target;
      const dur = reduceMotion ? 0 : 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = dur ? Math.min((now - start) / dur, 1) : 1;
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  },
  { threshold: 0.6 }
);
$$(".counter").forEach((el) => countIO.observe(el));

/* ---------- Card tilt + spotlight ---------- */
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  $$(".tilt, .work, .why__item").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      if (card.classList.contains("reveal") && !card.classList.contains("in")) return;
      card.style.transition = "transform .15s ease-out, border-color .4s, box-shadow .4s";
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transition = "";
      card.style.transform = "";
    });
  });
}

/* "Learn More" pre-selects the service in the form */
$$(".link-more[data-service]").forEach((a) =>
  a.addEventListener("click", () => {
    const sel = $("#service");
    if (!sel) return;
    const match = [...sel.options].find((o) => o.text === a.dataset.service);
    if (match) sel.value = match.value;
    track("learn_more_click", { service: a.dataset.service });
  })
);

/* ---------- Portfolio folders: one folder per industry, each with a grid of client creatives ----------
   Creatives come from assets/portfolio/portfolio.js (built by update_portfolio.py). */
(() => {
  const folders = $$(".folder");
  if (!folders.length) return;
  const panels = $$(".folder-panel");
  const data = window.PORTFOLIO || {};
  const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Build each category's grid
  $$(".creative-grid").forEach((grid) => {
    const cat = grid.dataset.category;
    const items = data[cat] || [];
    const folder = $(`.folder[data-folder="${cat}"]`);
    const count = folder && $(".folder__count", folder);
    if (items.length) {
      grid.innerHTML = items.map((it, i) => `
        <button class="creative reveal" type="button" data-3d="zoom" data-index="${i}" aria-label="View ${escH(it.client)} creative ${i + 1}">
          <img src="${it.thumb || it.src}" alt="${escH(it.client)} creative ${i + 1}" width="540" height="675" loading="lazy" decoding="async" />
          <span class="creative__client">${escH(it.client)}</span>
        </button>`).join("");
      if (count) count.textContent = `${items.length} ${items.length === 1 ? "creative" : "creatives"}`;
      // Show the first creatives peeking out of the folder instead of logos
      const papers = folder && $$(".folder__papers i", folder);
      papers && items.slice(0, 3).forEach((it, i) => {
        papers[i].innerHTML = `<img src="${it.thumb || it.src}" alt="" loading="lazy" />`;
        papers[i].classList.add("has-creative");
      });
      $$(".creative", grid).forEach((b) => b.addEventListener("click", () => openViewer(cat, +b.dataset.index)));
    } else {
      // No creatives yet: one "coming soon" tile per client (or generic tiles)
      const logos = $$(".panel-clients img", grid.closest(".folder-panel"));
      const tiles = logos.length
        ? logos.map((l) => `<div class="creative creative--empty reveal" data-3d="zoom"><img src="${l.getAttribute("src")}" alt="" /><span>Creatives coming soon</span></div>`)
        : Array.from({ length: 4 }, () => `<div class="creative creative--empty reveal" data-3d="zoom"><b aria-hidden="true">🏢</b><span>Creatives coming soon</span></div>`);
      grid.innerHTML = tiles.join("");
      if (count) count.textContent = logos.length ? `${logos.length} ${logos.length === 1 ? "client" : "clients"}` : "Coming soon";
    }
    $$(".reveal", grid).forEach((el) => revealIO.observe(el));
  });

  const open = (key) => {
    folders.forEach((f) => {
      const on = f.dataset.folder === key;
      f.classList.toggle("active", on);
      f.setAttribute("aria-selected", String(on));
    });
    panels.forEach((p) => (p.hidden = p.dataset.folder !== key));
    track("portfolio_folder_open", { folder: key });
  };
  folders.forEach((f) => f.addEventListener("click", () => open(f.dataset.folder)));
  open(folders[0].dataset.folder);

  // ---- Full-size viewer (lightbox) ----
  const box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Creative viewer");
  box.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Close">✕</button>
    <button class="lightbox__nav lightbox__prev" type="button" aria-label="Previous creative">←</button>
    <figure class="lightbox__figure"><img alt="" /><figcaption><b></b><span></span></figcaption></figure>
    <button class="lightbox__nav lightbox__next" type="button" aria-label="Next creative">→</button>`;
  document.body.appendChild(box);
  const img = $("img", box), capName = $("figcaption b", box), capPos = $("figcaption span", box);
  let cur = { cat: null, i: 0 }, lastFocus = null;

  const show = () => {
    const items = data[cur.cat] || [];
    const it = items[cur.i];
    img.src = it.src;
    img.alt = `${it.client} creative ${cur.i + 1}`;
    capName.textContent = it.client;
    capPos.textContent = `${cur.i + 1} / ${items.length}`;
    const many = items.length > 1;
    $(".lightbox__prev", box).hidden = !many;
    $(".lightbox__next", box).hidden = !many;
  };
  const step = (d) => { const n = (data[cur.cat] || []).length; cur.i = (cur.i + d + n) % n; show(); };
  function openViewer(cat, i) {
    cur = { cat, i };
    lastFocus = document.activeElement;
    show();
    box.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lightbox__close", box).focus();
    track("portfolio_creative_view", { category: cat });
  }
  const close = () => {
    box.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus();
  };
  $(".lightbox__close", box).addEventListener("click", close);
  $(".lightbox__prev", box).addEventListener("click", () => step(-1));
  $(".lightbox__next", box).addEventListener("click", () => step(1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  let sx = null;
  box.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  box.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    sx = null;
  });
})();

/* ---------- Testimonials: 3D coverflow ---------- */
(() => {
  const trackEl = $("#tTrack");
  if (!trackEl || trackEl.closest("[hidden]")) return; // section hidden until real testimonials are added
  const cards = $$(".t-card", trackEl);
  const dotsWrap = $("#tDots");
  const n = cards.length;
  let index = 0;
  let timer;

  cards.forEach((c, i) => {
    c.addEventListener("click", () => go(i, true));
    const d = document.createElement("button");
    d.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
    d.addEventListener("click", () => go(i, true));
    dotsWrap.appendChild(d);
  });

  const layout = () => {
    const shift = window.innerWidth <= 640 ? 62 : 72;
    let maxH = 0;
    cards.forEach((c, i) => {
      let off = i - index;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      const abs = Math.abs(off);
      c.style.transform = `perspective(1400px) translateX(calc(-50% + ${off * shift}%)) translateZ(${-abs * 220}px) rotateY(${-off * 38}deg)`;
      c.style.opacity = abs > 1.5 ? 0 : abs ? 0.55 : 1;
      c.style.zIndex = 10 - abs;
      c.style.pointerEvents = abs > 1.5 ? "none" : "auto";
      c.setAttribute("aria-hidden", String(abs !== 0));
      maxH = Math.max(maxH, c.offsetHeight);
    });
    trackEl.style.height = `${maxH + 30}px`;
    $$("button", dotsWrap).forEach((d, k) => d.classList.toggle("active", k === index));
  };
  const go = (i, user) => { index = (i + n) % n; layout(); if (user) restart(); };
  const restart = () => { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => go(index + 1), 5000); };

  $("#tPrev").addEventListener("click", () => go(index - 1, true));
  $("#tNext").addEventListener("click", () => go(index + 1, true));
  let sx = null;
  trackEl.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  trackEl.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
    sx = null;
  });
  window.addEventListener("resize", layout);
  layout();
  restart();
})();

/* ---------- Contact form validation ---------- */
(() => {
  const form = $("#contactForm");
  if (!form) return;
  const status = $("#formStatus");
  const btn = $("#submitBtn");

  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."),
    phone: (v) => (/^\+?[\d\s\-()]{7,16}$/.test(v.trim()) && v.replace(/\D/g, "").length >= 7 ? "" : "Please enter a valid phone number."),
    company: () => "",
    service: (v) => (v ? "" : "Please select a service."),
    message: (v) => (v.trim().length >= 10 ? "" : "Please tell us a little more (min 10 characters)."),
  };

  const validateField = (el) => {
    const fn = rules[el.name];
    if (!fn) return true;
    const msg = fn(el.value);
    const field = el.closest(".field");
    field.classList.toggle("invalid", !!msg);
    $(".error", field).textContent = msg;
    el.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  };

  Object.keys(rules).forEach((name) => {
    const el = form.elements[name];
    el.addEventListener("blur", () => validateField(el));
    el.addEventListener("input", () => el.closest(".field").classList.contains("invalid") && validateField(el));
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form__status";
    status.textContent = "";
    if (form.elements.website.value) return; // honeypot

    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const results = fields.map((el) => validateField(el));
    const firstBad = fields[results.indexOf(false)];
    if (firstBad) {
      firstBad.focus();
      status.classList.add("err");
      status.textContent = "Please fix the highlighted fields.";
      return;
    }

    const data = Object.fromEntries(fields.map((el) => [el.name, el.value.trim()]));
    track("generate_lead", { service: data.service });

    if (CONFIG.formEndpoint) {
      btn.disabled = true;
      btn.textContent = "Sending…";
      try {
        const res = await fetch(CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            Name: data.name,
            Email: data.email,
            Phone: data.phone,
            Company: data.company || "-",
            Service: data.service,
            Message: data.message,
            Page: location.href,
            _replyto: data.email,                       // "Reply" in your inbox goes to the customer
            _subject: `New enquiry: ${data.name} – ${data.service} (FYNEX Media website)`,
            _template: "table",
            _captcha: "false",
          }),
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) === "false") throw new Error(out.message || "send failed");
        form.reset();
        status.classList.add("ok");
        status.textContent = "Thank you! Your message has been sent. We'll be in touch within 24 hours.";
      } catch (err) {
        console.warn("Contact form:", err && err.message);
        status.classList.add("err");
        const why = String((err && err.message) || "");
        if (/activat/i.test(why)) {
          // First-ever enquiry: FormSubmit is waiting for the inbox owner to click "Activate Form"
          console.warn(`Activate the form from the email FormSubmit sent to ${CONFIG.formEmail}.`);
        }
        // Never lose the enquiry: offer WhatsApp with everything already filled in.
        const text =
          `New enquiry from the website\n\n` +
          `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\n` +
          `Company: ${data.company || "-"}\nService: ${data.service}\n\nMessage: ${data.message}`;
        const link = document.createElement("a");
        link.href = waLink(text);
        link.target = "_blank";
        link.rel = "noopener";
        link.style.cssText = "color:#25d366;font-weight:600;text-decoration:underline";
        link.textContent = "Send it on WhatsApp instead";
        status.textContent = "Sorry, we couldn't send your message right now. ";
        status.append(link, ` or email us at ${CONFIG.formEmail}.`);
      } finally {
        btn.disabled = false;
        btn.innerHTML = 'Submit <span aria-hidden="true">→</span>';
      }
      return;
    }

    // No backend configured: send the enquiry via WhatsApp
    const text =
      `New enquiry from the website\n\n` +
      `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\n` +
      `Company: ${data.company || "-"}\nService: ${data.service}\n\nMessage: ${data.message}`;
    window.open(waLink(text), "_blank", "noopener");
    form.reset();
    status.classList.add("ok");
    status.textContent = "Thanks! We've opened WhatsApp with your details — just hit send.";
  });
})();

/* ---------- Enquiry pop-up: opens 2 seconds after the website loads ----------
   Submit opens WhatsApp (CONFIG.whatsappNumber) with the details filled in; the visitor taps Send.
   A copy is emailed to CONFIG.formEmail so the lead is kept even if they never tap Send.
   Shown once per visit, and not again for 30 days after someone submits it. */
(() => {
  const DELAY = 2000, QUIET_DAYS = 30;
  if (/^\/(privacy|terms|404)(\.html)?\/?$/.test(location.pathname) || $(".notfound__visual")) return;
  if (typeof HTMLDialogElement !== "function") return;
  try {
    if (sessionStorage.getItem("fx-popup") === "1") return;
    if (Date.now() - Number(localStorage.getItem("fx-popup-sent") || 0) < QUIET_DAYS * 864e5) return;
  } catch (e) {}

  const box = document.createElement("dialog");
  box.className = "lead-pop";
  box.setAttribute("aria-labelledby", "leadTitle");
  box.innerHTML = `
    <button class="lead-pop__close" type="button" aria-label="Close">✕</button>
    <h2 id="leadTitle" tabindex="-1" autofocus>Grow your business with digital marketing</h2>
    <p class="lead-pop__intro">Share your details and chat with our team on WhatsApp.</p>
    <form class="lead-pop__form" novalidate>
      <div class="field"><label for="leadName">Name *</label>
        <input id="leadName" name="name" type="text" autocomplete="name" maxlength="80" placeholder="Your full name" aria-describedby="leadNameErr" />
        <small class="error" id="leadNameErr"></small></div>
      <div class="field"><label for="leadPhone">WhatsApp number *</label>
        <input id="leadPhone" name="phone" type="tel" autocomplete="tel" maxlength="20" placeholder="+91 98765 43210" aria-describedby="leadPhoneErr" />
        <small class="error" id="leadPhoneErr"></small></div>
      <div class="field"><label for="leadCompany">Business name</label>
        <input id="leadCompany" name="company" type="text" autocomplete="organization" maxlength="100" placeholder="Your business" /></div>
      <div class="field"><label for="leadService">What do you need? *</label>
        <select id="leadService" name="service" aria-describedby="leadServiceErr">
          <option value="">Choose a service…</option>
          <option>Social Media Marketing</option>
          <option>Meta Ads &amp; Performance Marketing</option>
          <option>Google Ads &amp; SEO</option>
          <option>Reels &amp; Video Marketing</option>
          <option>Graphic Design &amp; Social Media Creatives</option>
          <option>Website Development</option>
          <option>Branding &amp; Brand Identity</option>
          <option>Not sure yet – need guidance</option>
        </select>
        <small class="error" id="leadServiceErr"></small></div>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <button type="submit" class="btn btn--wa btn--block">Continue on WhatsApp</button>
      <p class="lead-pop__note">WhatsApp opens with your details filled in. Just tap Send. We also get a copy by email. <a href="/privacy.html">Privacy policy</a></p>
    </form>
    <div class="lead-pop__done" role="status" hidden></div>`;
  document.body.appendChild(box);

  const form = $("form", box), done = $(".lead-pop__done", box);
  const rules = {
    name: (v) => (v.length >= 2 ? "" : "Please enter your name."),
    phone: (v) => (/^\+?[\d\s\-()]+$/.test(v) && v.replace(/\D/g, "").length >= 10 ? "" : "Please enter a valid WhatsApp number."),
    service: (v) => (v ? "" : "Please select a service."),
  };
  const check = (name) => {
    const el = form.elements[name], msg = rules[name](el.value.trim());
    const field = el.closest(".field");
    field.classList.toggle("invalid", !!msg);
    $(".error", field).textContent = msg;
    el.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  };
  Object.keys(rules).forEach((n) =>
    form.elements[n].addEventListener("input", () => {
      if (form.elements[n].closest(".field").classList.contains("invalid")) check(n);
    }));

  const open = () => {
    // wait while the loading screen, another viewer or the visitor's own typing is in the way
    const pre = document.getElementById("preloader");
    const busy = (pre && !pre.classList.contains("is-done")) || $(".lightbox:not([hidden])") ||
      /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "");
    if (busy) return setTimeout(open, 1000);
    try { sessionStorage.setItem("fx-popup", "1"); } catch (e) {}
    box.showModal();
    document.documentElement.classList.add("lead-open");
    track("lead_popup_open");
  };
  $(".lead-pop__close", box).addEventListener("click", () => box.close());
  // close on a press outside the box (mousedown, so selecting text and releasing outside doesn't close it)
  box.addEventListener("mousedown", (e) => {
    if (e.target !== box) return;
    const r = box.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
  });
  box.addEventListener("close", () => document.documentElement.classList.remove("lead-open"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (form.elements.website.value) return; // honeypot
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) { form.elements[bad[0]].focus(); return; }

    const v = (n) => form.elements[n].value.trim();
    const data = { name: v("name"), phone: v("phone"), company: v("company") || "-", service: v("service") };
    const url = waLink(
      `Hi FYNEX Media! I'm interested in digital marketing.\n\n` +
      `Name: ${data.name}\nWhatsApp: ${data.phone}\nBusiness: ${data.company}\nService: ${data.service}`);
    track("generate_lead", { service: data.service, form: "popup" });
    try { localStorage.setItem("fx-popup-sent", String(Date.now())); } catch (err) {}

    // Email copy, in the background; WhatsApp opens whether or not this works
    if (CONFIG.formEndpoint) {
      fetch(CONFIG.formEndpoint, {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Name: data.name, Phone: data.phone, Company: data.company, Service: data.service, Page: location.href,
          _subject: `New pop-up enquiry: ${data.name} – ${data.service} (FYNEX Media website)`,
          _template: "table", _captcha: "false",
        }),
      }).catch((err) => console.warn("Pop-up email copy:", err && err.message));
    }

    const link = document.createElement("a");
    link.href = url; link.target = "_blank"; link.rel = "noopener";
    link.className = "btn btn--wa btn--block";
    link.textContent = "Open WhatsApp";
    const p = document.createElement("p");
    p.textContent = "Almost done! Tap Send in WhatsApp to reach our team. If WhatsApp didn't open, use this button:";
    done.replaceChildren(p, link);
    form.hidden = true; done.hidden = false;
    $(".lead-pop__intro", box).hidden = true;
    $("#leadTitle", box).textContent = `Thank you, ${data.name}!`;

    const w = window.open(url, "_blank"); // must run inside the click, or browsers block it
    if (w) w.opener = null;
  });

  setTimeout(open, DELAY);
})();

/* ---------- Performance: pause looping animations while they are off-screen ----------
   Saves battery/CPU on phones: astronauts, orbiting icons and sliders only run when visible. */
(() => {
  const targets = $$(".hero__visual, .astro-holder, .step__astro, .client-marquee, .marquee, .notfound__visual");
  if (!targets.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle("is-paused", !en.isIntersecting));
  }, { rootMargin: "120px 0px" });
  targets.forEach((t) => io.observe(t));
})();

/* ---------- Hero animated network background ---------- */
(() => {
  const canvas = $("#heroCanvas");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  const colors = ["#ffffff", "#8ef0ff", "#00d4ff", "#3fdcff"];
  let w, h, dpr, pts = [], raf, visible = true;
  const mouse = { x: -999, y: -999 };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, (w * h) / 16000));
    pts = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 0.6, c: colors[(Math.random() * colors.length) | 0],
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const mdx = p.x - mouse.x, mdy = p.y - mouse.y, md = Math.hypot(mdx, mdy);
      if (md < 120) { p.x += mdx / md; p.y += mdy / md; }
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(0,212,255,${(1 - d / 130) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (visible) raf = requestAnimationFrame(draw);
  };

  const hero = canvas.parentElement;
  hero.addEventListener("mousemove", (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(draw);
  }).observe(hero);

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  resize();
})();

/* =========================================================
   INNER PAGES
   ========================================================= */

/* Pricing buttons link to index.html?plan=gold#contact — pre-select it */
(() => {
  const sel = $("#service");
  const plan = new URLSearchParams(location.search).get("plan");
  if (!sel || !plan) return;
  const match = [...sel.options].find((o) => o.text.toLowerCase().startsWith(plan.toLowerCase()));
  if (match) sel.value = match.value;
})();

/* Ad budget bars animate when visible */
(() => {
  const el = $(".budget");
  if (!el) return;
  new IntersectionObserver(([en], io) => {
    if (en.isIntersecting) { el.classList.add("in"); io.disconnect(); }
  }, { threshold: 0.3 }).observe(el);
})();

/* Legal pages: highlight the current section in the contents list */
(() => {
  const toc = $$(".toc a");
  if (!toc.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) toc.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  $$(".legal .prose h2[id]").forEach((h) => io.observe(h));
})();

/* ---------- Blog ---------- */
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const postCard = (p, base, featured) => `
  <article class="post-card glass reveal${featured ? " post-card--featured" : ""}" data-3d="${featured ? "zoom" : "flip"}">
    <a href="${base}${p.slug}.html" class="post-card__cover cover-${p.cover}${p.image ? " post-card__cover--img" : ""}" aria-hidden="true" tabindex="-1">${p.image ? `<img src="${base ? "" : "../"}${esc(p.image)}" alt="" width="1200" height="630" loading="lazy" />` : `<span>${p.emoji}</span>`}</a>
    <div class="post-card__body">
      <span class="post-cat">${esc(p.category)}</span>
      <h3><a href="${base}${p.slug}.html">${esc(p.title)}</a></h3>
      <p>${esc(p.excerpt)}</p>
      <div class="post-meta"><span>${fmtDate(p.date)}</span><span>·</span><span>${esc(p.readTime)} read</span></div>
      <a href="${base}${p.slug}.html" class="link-more">Read article <span>→</span></a>
    </div>
  </article>`;

const sortedPosts = () => [...(window.BLOG_POSTS || [])].filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));

/* Blog listing page */
(() => {
  const grid = $("#blogGrid");
  if (!grid) return;
  const posts = sortedPosts();
  const filterWrap = $("#blogFilters");
  const search = $("#blogSearch");
  let cat = "All";

  ["All", ...new Set(posts.map((p) => p.category))].forEach((c) => {
    const b = document.createElement("button");
    b.className = "filter" + (c === "All" ? " active" : "");
    b.textContent = c;
    b.addEventListener("click", () => {
      cat = c;
      $$(".filter", filterWrap).forEach((x) => x.classList.toggle("active", x === b));
      render();
    });
    filterWrap.appendChild(b);
  });

  const render = () => {
    const q = search.value.trim().toLowerCase();
    const list = posts.filter((p) =>
      (cat === "All" || p.category === cat) &&
      (!q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q)));
    const featured = cat === "All" && !q;
    grid.innerHTML = list.length
      ? list.map((p, i) => postCard(p, "blog/", featured && i === 0)).join("")
      : `<p class="blog-empty">No articles found. Try another search.</p>`;
    $$(".reveal", grid).forEach((el) => revealIO.observe(el));
  };
  search.addEventListener("input", render);
  render();
})();

/* Article page: share buttons + related posts */
(() => {
  const share = $("#shareLinks");
  if (share) {
    const url = encodeURIComponent(location.href);
    const title = encodeURIComponent(document.title);
    const map = {
      wa: `https://wa.me/?text=${title}%20${url}`,
      li: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      fb: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://x.com/intent/tweet?url=${url}&text=${title}`,
    };
    $$("a[data-share]", share).forEach((a) => { a.href = map[a.dataset.share]; a.target = "_blank"; a.rel = "noopener"; });
    const copy = $(".copy", share);
    copy && copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); copy.textContent = "✓"; } catch { copy.textContent = "!"; }
      setTimeout(() => (copy.textContent = "🔗"), 1800);
    });
  }
  const rel = $("#relatedGrid");
  if (rel) {
    const current = rel.dataset.current;
    const list = sortedPosts().filter((p) => p.slug !== current).slice(0, 3);
    rel.innerHTML = list.map((p) => postCard(p, "", false)).join("");
    $$(".reveal", rel).forEach((el) => revealIO.observe(el));
  }
})();

/* ---------- Hero logo video: fade it in once it actually plays (animated logo shows until then) ---------- */
(() => {
  const v = document.getElementById("logoVideo");
  if (!v) return;
  const stage = v.closest(".logo-stage");
  const show = () => stage && stage.classList.add("is-playing");
  v.addEventListener("playing", show);
  if (!v.paused && v.readyState > 2) show();
  const p = v.play && v.play();
  if (p && p.catch) p.catch(() => {});
})();

/* Footer FYNEX word: glow follows the cursor */
(() => {
  const word = document.querySelector(".x-footer-word");
  if (!word || !window.matchMedia("(hover: hover)").matches) return;
  let raf = 0;
  word.addEventListener("pointermove", (e) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = word.getBoundingClientRect();
      word.style.setProperty("--mx", `${e.clientX - r.left}px`);
      word.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
  word.addEventListener("pointerenter", () => word.classList.add("is-glowing"));
  word.addEventListener("pointerleave", () => word.classList.remove("is-glowing"));
})();

/* Hero 3D social scene: orbiting icons, mouse tilt, rising hearts */
(() => {
  const stage = document.querySelector(".x-stage");
  if (!stage) return;
  const hero = stage.closest(".x-hero");
  const orbs = [...stage.querySelectorAll(".x-orb")];
  const hearts = stage.querySelector(".x-hearts");
  const likes = stage.querySelector(".js-likes");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = 0, last = 0, visible = true, raf = 0, likeN = 12480;

  const place = () => {
    const w = stage.clientWidth, rx = w * 0.47, ry = rx * 0.27;
    orbs.forEach((el, i) => {
      const a = t + (i / orbs.length) * Math.PI * 2;
      const depth = Math.sin(a);                  // -1 back … 1 front
      const s = 0.62 + 0.38 * (depth + 1) / 2;
      el.style.transform = `translate(${Math.cos(a) * rx}px, ${depth * ry}px) scale(${s}) rotateY(${(-Math.cos(a) * 38).toFixed(1)}deg)`;
      el.style.opacity = (0.45 + 0.55 * (depth + 1) / 2).toFixed(2);
      el.style.zIndex = depth > 0 ? 6 : 1;
      el.style.filter = depth < -0.3 ? "blur(1px)" : "none";
    });
  };
  const loop = (now) => {
    const dt = last ? Math.min(now - last, 50) : 16; last = now;
    t += dt * 0.00035;
    place();
    if (visible) raf = requestAnimationFrame(loop); else last = 0;
  };
  place();
  if (reduce) return;

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  }).observe(stage);

  if (hearts) setInterval(() => {
    if (!visible || document.hidden) return;
    const h = document.createElement("span");
    h.className = "x-heart"; h.textContent = "♥";
    h.style.setProperty("--dx", `${(Math.random() * 70 - 35).toFixed(0)}px`);
    h.style.fontSize = `${14 + Math.random() * 12}px`;
    hearts.appendChild(h);
    h.addEventListener("animationend", () => h.remove());
    likeN += Math.ceil(Math.random() * 9);
    if (likes) likes.textContent = likeN.toLocaleString("en-IN");
  }, 700);

  if (hero && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      stage.style.setProperty("--ry", `${(px * 14).toFixed(2)}deg`);
      stage.style.setProperty("--rx", `${(-py * 10).toFixed(2)}deg`);
    });
    hero.addEventListener("pointerleave", () => { stage.style.setProperty("--rx", "0deg"); stage.style.setProperty("--ry", "0deg"); });
  }
})();

/* Click anywhere: social icons blast out and drop at that spot */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ICONS = [
    '<svg viewBox="0 0 24 24"><defs><radialGradient id="bIg" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/><stop offset=".55" stop-color="#d62976"/><stop offset=".8" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></radialGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#bIg)"/><rect x="6" y="6" width="12" height="12" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.9" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1877f2"/><path fill="#fff" d="M13.4 23v-8h2.7l.4-3.2h-3.1V9.9c0-.9.3-1.5 1.6-1.5h1.6V5.6a21 21 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.3H7.5V15h2.7v8z"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0033"/><path d="M10 9v6l5.2-3z" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="#0a66c2"/><rect x="5.5" y="9.5" width="2.8" height="8.5" fill="#fff"/><circle cx="6.9" cy="6.6" r="1.6" fill="#fff"/><path fill="#fff" d="M10.3 9.5h2.7v1.2c.5-.8 1.5-1.4 2.9-1.4 2.6 0 3 1.7 3 3.9V18h-2.8v-4.3c0-1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V18h-2.8z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#25d366"/><path fill="#fff" d="M16.6 14.2c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1l-.7.9c-.1.2-.3.2-.5.1a6.4 6.4 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.1 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.4-.2Z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#111"/><path fill="#fff" d="M6.5 6.5h3.4l2.7 3.8 3.2-3.8h1.7l-4.2 4.9 4.6 6.1h-3.4l-2.9-4-3.4 4H6.5l4.4-5.1z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path fill="none" stroke="#4285f4" stroke-width="2.6" stroke-linecap="round" d="M18.6 12.2h-6"/><path fill="none" stroke="#ea4335" stroke-width="2.6" stroke-linecap="round" d="M16.6 7.4a6.6 6.6 0 0 0-10.4 1.5"/><path fill="none" stroke="#fbbc05" stroke-width="2.6" stroke-linecap="round" d="M6.2 8.9a6.6 6.6 0 0 0 .2 6.5"/><path fill="none" stroke="#34a853" stroke-width="2.6" stroke-linecap="round" d="M6.4 15.4a6.6 6.6 0 0 0 12.2-3.2"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#00d4ff"/><path fill="none" stroke="#041018" stroke-width="2" stroke-linecap="round" d="M14 7.5h-2.5a2 2 0 0 0-2 2V17M8 11.5h5"/></svg>'
  ];
  const live = [];
  let raf = 0, last = 0;
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016; last = now;
    for (let i = live.length - 1; i >= 0; i--) {
      const p = live[i];
      p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
      const o = Math.max(0, Math.min(1, p.life / 0.5));
      p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.s})`;
      p.el.style.opacity = o;
      if (p.life <= 0) { p.el.remove(); live.splice(i, 1); }
    }
    raf = live.length ? requestAnimationFrame(step) : 0;
  };
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const n = 9;
    for (let k = 0; k < n; k++) {
      if (live.length > 60) live.shift().el.remove();
      const el = document.createElement("span");
      el.className = "x-burst";
      el.innerHTML = ICONS[(Math.random() * ICONS.length) | 0];
      document.body.appendChild(el);
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
      const sp = 260 + Math.random() * 320;
      live.push({ el, x: e.clientX, y: e.clientY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        r: Math.random() * 60 - 30, vr: Math.random() * 600 - 300, s: 0.7 + Math.random() * 0.6, life: 1.1 + Math.random() * 0.4 });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }, { passive: true });
})();
