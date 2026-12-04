/* ==========================================================================
   AURUM MOTORS — js/main.js  (shared behaviour across every page)
   1.  Preloader & hero reveal
   2.  Custom cursor
   3.  Header: solid-on-scroll, progress bar, mobile menu, active link
   4.  Page transitions (internal links)
   5.  Scroll reveals / animated gold rules
   6.  Stat counters
   7.  Hero canvas: dust particles + light streaks
   8.  Magnetic buttons & 3D tilt cards
   9.  Parallax layers
   10. Carousel & testimonial slider
   11. Generic form validation (test drive, contact, trade-in, newsletter)
   12. Shared lightbox
   ========================================================================== */
(function () {
  "use strict";

  const doc = document;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (sel, ctx) => (ctx || doc).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || doc).querySelectorAll(sel));

  /* 1. PRELOADER & HERO REVEAL -------------------------------------------- */
  (function preloader() {
    const el = $("#preloader");
    const hero = () => doc.body.classList.add("hero-ready");
    let seen = false;
    try { seen = sessionStorage.getItem("aurum-seen") === "1"; } catch (e) {}

    if (!el || seen || reduced) {
      if (el) el.classList.add("is-done");
      doc.body.classList.remove("is-loading");
      requestAnimationFrame(hero);
      return;
    }

    const finish = () => {
      el.classList.add("is-done");
      doc.body.classList.remove("is-loading");
      try { sessionStorage.setItem("aurum-seen", "1"); } catch (e) {}
      setTimeout(hero, 220);
    };
    const minTime = new Promise((r) => setTimeout(r, 1500));
    const loaded = new Promise((r) => {
      if (doc.readyState === "complete") r();
      else window.addEventListener("load", r, { once: true });
    });
    Promise.all([minTime, loaded]).then(finish);
    setTimeout(finish, 4000); // hard safety net
  })();

  /* 2. CUSTOM CURSOR -------------------------------------------------------- */
  (function cursor() {
    if (!finePointer || reduced) return;
    const dot = doc.createElement("div");
    const ring = doc.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    doc.body.append(dot, ring);

    let mx = innerWidth / 2, my = innerHeight / 2;
    let dx = mx, dy = my, rx = mx, ry = my;
    let shown = false;

    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; doc.body.classList.add("cursor-on"); dx = rx = mx; dy = ry = my; }
    }, { passive: true });

    addEventListener("mousedown", () => doc.body.classList.add("cursor-down"));
    addEventListener("mouseup", () => doc.body.classList.remove("cursor-down"));
    doc.addEventListener("mouseleave", () => doc.body.classList.remove("cursor-on"));
    doc.addEventListener("mouseenter", () => shown && doc.body.classList.add("cursor-on"));

    // grow the ring over interactive elements
    doc.addEventListener("mouseover", (e) => {
      if (e.target.closest("a, button, input, select, textarea, label, [data-cursor]"))
        doc.body.classList.add("cursor-hover");
    });
    doc.addEventListener("mouseout", (e) => {
      if (e.target.closest("a, button, input, select, textarea, label, [data-cursor]"))
        doc.body.classList.remove("cursor-hover");
    });

    (function loop() {
      dx += (mx - dx) * 0.42;  dy += (my - dy) * 0.42;
      rx += (mx - rx) * 0.16;  ry += (my - ry) * 0.16;
      dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
  })();

  /* 3. HEADER -------------------------------------------------------------- */
  (function header() {
    const bar = $("#siteHeader");
    if (!bar) return;
    const progress = $("#scrollBar");
    const toggle = $("#navToggle");
    const menu = $("#mobileMenu");
    let lastY = scrollY;

    const onScroll = () => {
      const y = scrollY;
      bar.classList.toggle("is-scrolled", y > 40);
      // auto-hide on downward scroll (desktop only, never while menu open)
      if (!menu || !menu.classList.contains("is-open")) {
        bar.classList.toggle("is-hidden", y > 420 && y > lastY + 4);
      }
      lastY = y;
      if (progress) {
        const max = doc.documentElement.scrollHeight - innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // mobile menu
    if (toggle && menu) {
      const setOpen = (open) => {
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        menu.classList.toggle("is-open", open);
        doc.body.classList.toggle("is-locked", open);
        if (open) bar.classList.remove("is-hidden");
      };
      toggle.addEventListener("click", () =>
        setOpen(toggle.getAttribute("aria-expanded") !== "true"));
      menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
      addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    }

    // active link
    const page = doc.body.dataset.page;
    if (page) {
      $$(".main-nav a").forEach((a) => {
        if (a.dataset.nav === page) {
          a.classList.add("is-active");
          a.setAttribute("aria-current", "page");
        }
      });
    }
  })();

  /* 4. PAGE TRANSITIONS ----------------------------------------------------- */
  (function transitions() {
    const veil = $("#pageVeil");
    if (!veil) return;
    addEventListener("pageshow", (e) => { if (e.persisted) veil.classList.remove("is-active"); });
    if (reduced) return;

    doc.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank")
        return;
      if (!href || href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:") || href.startsWith("http"))
        return;
      if (a.classList.contains("no-transition") || href === location.pathname.split("/").pop()) return;
      e.preventDefault();
      veil.classList.add("is-active");
      setTimeout(() => { location.href = href; }, 280);
    });
  })();

  /* 5. SCROLL REVEALS ------------------------------------------------------- */
  (function reveals() {
    const targets = $$("[data-reveal], .section-head");
    if (!targets.length) return;
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("is-inview"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("is-inview");
          io.unobserve(en.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((t) => {
      if (t.dataset.delay) t.style.setProperty("--d", t.dataset.delay + "s");
      io.observe(t);
    });
  })();

  /* 6. STAT COUNTERS -------------------------------------------------------- */
  (function counters() {
    const nums = $$("[data-count]");
    if (!nums.length) return;
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const dur = 1900;
      if (reduced) { el.textContent = target.toLocaleString("en-US") + suffix; return; }
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
        el.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) { nums.forEach(run); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      }),
      { threshold: 0.5 }
    );
    nums.forEach((n) => io.observe(n));
  })();

  /* 7. HERO CANVAS — dust + light streaks ---------------------------------- */
  (function heroCanvas() {
    const canvas = $("#heroCanvas");
    if (!canvas || reduced) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, raf = 0, running = false;

    const dust = [];
    const streaks = [];

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dust.length = 0;
      const count = Math.round(Math.min(w / 16, 70));
      for (let i = 0; i < count; i++) {
        dust.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.6 + 0.4,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -Math.random() * 0.24 - 0.05,
          a: Math.random() * 0.5 + 0.12,
          gold: Math.random() > 0.45,
        });
      }
    };

    const spawnStreak = () => {
      const fromLeft = Math.random() > 0.5;
      streaks.push({
        x: fromLeft ? -80 : w + 80,
        y: Math.random() * h * 0.9,
        len: Math.random() * 160 + 90,
        sp: (fromLeft ? 1 : -1) * (Math.random() * 5 + 4.2),
        a: 0,
        life: 0,
        max: Math.random() * 60 + 50,
        gold: Math.random() > 0.35,
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of dust) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6;
        if (p.x > w + 6) p.x = -6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(201,162,75,${p.a})`
          : `rgba(255,255,255,${p.a * 0.6})`;
        ctx.fill();
      }

      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.x += s.sp; s.life++;
        const p = s.life / s.max;
        s.a = Math.sin(Math.PI * Math.min(p, 1)) * 0.55;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len * Math.sign(s.sp), s.y);
        const col = s.gold ? "201,162,75" : "255,255,255";
        grad.addColorStop(0, `rgba(${col},${s.a})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.len * Math.sign(s.sp), s.y);
        ctx.stroke();
        if (s.life >= s.max || s.x < -260 || s.x > w + 260) streaks.splice(i, 1);
      }

      if (streaks.length < 4 && Math.random() < 0.016) spawnStreak();
      raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    resize();
    addEventListener("resize", resize);
    doc.addEventListener("visibilitychange", () => (doc.hidden ? stop() : start()));

    // only animate while the hero is on screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => (en[0].isIntersecting ? start() : stop()), { threshold: 0.05 })
        .observe(canvas);
    } else start();
  })();

  /* 8. MAGNETIC BUTTONS & 3D TILT ------------------------------------------ */
  (function motionEffects() {
    if (!finePointer || reduced) return;

    $$(".magnetic").forEach((el) => {
      const strength = 0.28;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
      el.addEventListener("pointerdown", () => { el.style.transform += " scale(0.97)"; });
    });

    $$("[data-tilt]").forEach((card) => {
      const max = parseFloat(card.dataset.tilt) || 7;
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", (-py * max).toFixed(2) + "deg");
        card.style.setProperty("--ry", (px * max).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  })();

  /* 9. PARALLAX ------------------------------------------------------------- */
  (function parallax() {
    const layers = $$("[data-parallax]");
    if (!layers.length || reduced) return;
    let ticking = false;
    const update = () => {
      const vh = innerHeight;
      layers.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.15;
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* 10. CAROUSEL & TESTIMONIALS -------------------------------------------- */
  (function carousel() {
    $$(".carousel-wrap").forEach((wrap) => {
      const track = $(".carousel", wrap);
      const prev = $("[data-prev]", wrap);
      const next = $("[data-next]", wrap);
      if (!track || !prev || !next) return;
      const step = () => Math.min(track.clientWidth * 0.85, 430);
      const update = () => {
        prev.disabled = track.scrollLeft < 8;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      };
      prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
      next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
      track.addEventListener("scroll", update, { passive: true });
      addEventListener("resize", update);
      update();
    });
  })();

  (function testimonials() {
    const slider = $("#tSlider");
    if (!slider) return;
    const slides = $$(".t-slide", slider);
    const dots = $$(".t-dot", slider);
    const prev = $("[data-t-prev]", slider);
    const next = $("[data-t-next]", slider);
    if (slides.length < 2) return;
    let i = 0, timer = null;

    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
      dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
    };
    const autoplay = () => {
      if (reduced) return;
      clearInterval(timer);
      timer = setInterval(() => show(i + 1), 6500);
    };
    prev && prev.addEventListener("click", () => { show(i - 1); autoplay(); });
    next && next.addEventListener("click", () => { show(i + 1); autoplay(); });
    dots.forEach((d, k) => d.addEventListener("click", () => { show(k); autoplay(); }));
    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", autoplay);
    show(0); autoplay();
  })();

  /* 11. FORMS --------------------------------------------------------------- */
  (function forms() {
    const today = new Date().toISOString().split("T")[0];
    $$('input[type="date"]').forEach((d) => { if (!d.min) d.min = today; });

    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    const phoneOk = (v) => (v.replace(/\D/g, "").length >= 8);

    const validateField = (field) => {
      const input = $("input, select, textarea", field);
      if (!input) return true;
      let ok = true, msg = "";

      if (input.type === "radio") {
        const checked = field.querySelector('input[type="radio"]:checked');
        if (input.hasAttribute("required") && !checked) { ok = false; msg = "Choose a time slot."; }
        field.classList.toggle("has-error", !ok);
        return ok;
      }

      if (input.hasAttribute("required")) {
        const v = (input.value || "").trim();
        if (input.type === "checkbox" && !input.checked) { ok = false; msg = "Please accept to continue."; }
        else if (!v) { ok = false; msg = "This field is required."; }
        else if (input.type === "email" && !emailOk(v)) { ok = false; msg = "Enter a valid email address."; }
        else if (input.type === "tel" && !phoneOk(v)) { ok = false; msg = "Enter a valid phone number."; }
        else if (input.type === "date" && v < today) { ok = false; msg = "Choose a date from today onwards."; }
        else if (input.minLength > 0 && v.length < input.minLength) {
          ok = false; msg = `At least ${input.minLength} characters.`;
        }
      }
      field.classList.toggle("has-error", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      const err = $(".field-error span", field);
      if (err && msg) err.textContent = msg;
      return ok;
    };

    $$("[data-form]").forEach((form) => {
      const success = $(".form-success", form.closest("[data-form-scope]") || form.parentElement);

      $$(".field", form).forEach((field) => {
        const input = $("input, select, textarea", field);
        if (!input) return;
        input.addEventListener("blur", () => { if (input.value || field.classList.contains("has-error")) validateField(field); });
        input.addEventListener("input", () => { if (field.classList.contains("has-error")) validateField(field); });
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fields = $$(".field", form);
        const valid = fields.map(validateField).every(Boolean);
        if (!valid) {
          const firstBad = $(".has-error input, .has-error select, .has-error textarea", form);
          firstBad && firstBad.focus();
          return;
        }
        const btn = $("[type=submit]", form);
        const original = btn ? btn.innerHTML : "";
        if (btn) { btn.disabled = true; btn.innerHTML = "Sending…"; }

        // Simulated API call — wire to Supabase / your endpoint here.
        setTimeout(() => {
          if (btn) { btn.disabled = false; btn.innerHTML = original; }
          form.reset();
          if (success) {
            success.classList.add("is-visible");
            success.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
          } else {
            const note = $(".form-note, .nl-note", form.parentElement);
            if (note) { note.textContent = "Thank you — you're on the list. Watch your inbox."; note.classList.add("nl-success"); }
          }
        }, 700);
      });
    });
  })();

  /* 12. LIGHTBOX ------------------------------------------------------------ */
  (function lightbox() {
    const box = $("#lightbox");
    if (!box) return;
    const content = $(".lightbox__content", box);
    const caption = $(".lightbox__caption", box);
    const closeBtn = $(".lightbox__close", box);
    const prevBtn = $(".lightbox__prev", box);
    const nextBtn = $(".lightbox__next", box);
    let items = [], index = 0, lastFocus = null;

    // `data-trigger-only` elements open the viewer but are not part of its items
    // (used by the car-details main frame, which triggers the hidden photo pool)
    const collect = (group) =>
      $$(`[data-lightbox][data-group="${group}"]`).filter(
        (el) => !el.hasAttribute("data-trigger-only")
      );

    const render = () => {
      const it = items[index];
      if (!it) return;
      content.innerHTML = "";
      if (it.type === "video") {
        const v = doc.createElement("video");
        v.src = it.src; v.controls = true; v.autoplay = true; v.playsInline = true; v.loop = true;
        content.appendChild(v);
      } else {
        const img = doc.createElement("img");
        img.src = it.src; img.alt = it.caption || "Gallery image"; img.loading = "eager";
        content.appendChild(img);
      }
      caption.textContent = it.caption || "";
      const multi = items.length > 1;
      prevBtn.style.display = multi ? "grid" : "none";
      nextBtn.style.display = multi ? "grid" : "none";
    };

    const open = (group, startIndex) => {
      items = collect(group).map((el) => ({
        src: el.dataset.src || $("img", el)?.src || (el.tagName === "A" ? el.getAttribute("href") : "") || "",
        caption: el.dataset.caption || $("figcaption", el)?.textContent?.trim() || "",
        type: el.dataset.type || "image",
      }));
      if (!items.length) return;
      index = Math.min(startIndex, items.length - 1);
      lastFocus = doc.activeElement;
      render();
      box.classList.add("is-open");
      doc.body.classList.add("is-locked");
      closeBtn.focus();
    };

    const close = () => {
      box.classList.remove("is-open");
      doc.body.classList.remove("is-locked");
      setTimeout(() => { content.innerHTML = ""; }, 350);
      lastFocus && lastFocus.focus();
    };
    const step = (d) => { index = (index + d + items.length) % items.length; render(); };

    doc.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox]");
      if (trigger) {
        e.preventDefault();
        open(trigger.dataset.group || "default",
            parseInt(trigger.dataset.index || "0", 10) || 0);
      }
    });
    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !box.classList.contains("is-open")) {
        const el = e.target.closest("[data-lightbox]");
        if (el && el !== box) {
          e.preventDefault();
          open(el.dataset.group || "default", parseInt(el.dataset.index || "0", 10) || 0);
        }
        return;
      }
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  })();

  /* 13. SMALL PAGE HELPERS --------------------------------------------------- */
  // Populate a vehicle picker from the inventory (test-drive / trade-in forms)
  (function vehiclePicker() {
    const select = $("[data-car-options]");
    if (!select || !window.AURUM) return;
    const car = new URLSearchParams(location.search).get("car");
    select.insertAdjacentHTML(
      "beforeend",
      window.AURUM.CARS.map(
        (c) => `<option value="${c.name} ${c.year}">${c.year} ${c.brand} ${c.name}</option>`
      ).join("")
    );
    // a deep-linked car that isn't in the list still needs to be selectable
    if (car && !Array.from(select.options).some((o) => o.value === car)) {
      select.insertAdjacentHTML("beforeend", `<option value="${car}">${car}</option>`);
    }
    if (car) select.value = car;
  })();

  // Highlight today's row in opening-hours lists
  (function today() {
    const idx = new Date().getDay(); // 0 = Sunday
    $$(`[data-day="${idx}"]`).forEach((el) => el.classList.add("today"));
  })();

  /* Footer year -------------------------------------------------------------- */
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
