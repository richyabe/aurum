/* ==========================================================================
   AURUM MOTORS — js/inventory.js
   Filters (brand / price / year / body / fuel), live search, sorting,
   grid ⇄ list toggle. Reads AURUM.CARS from js/data.js.
   ========================================================================== */
(function () {
  "use strict";
  const { CARS, fmtCompact, fmtPrice, carCard, ico } = window.AURUM;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  const grid = $("#invGrid");
  if (!grid) return;

  /* --- state --------------------------------------------------------------- */
  const PRICE_MIN = Math.floor(Math.min(...CARS.map((c) => c.price)) / 5000) * 5000;
  const PRICE_MAX = Math.ceil(Math.max(...CARS.map((c) => c.price)) / 50000) * 50000;
  const YEARS = [...new Set(CARS.map((c) => c.year))].sort((a, b) => b - a);

  const state = {
    q: "",
    brands: new Set(),
    years: new Set(),
    bodies: new Set(),
    fuels: new Set(),
    minPrice: PRICE_MIN,
    maxPrice: PRICE_MAX,
    sort: "featured",
    view: "grid",
  };

  // Support deep links like inventory.html?brand=Porsche
  const params = new URLSearchParams(location.search);
  (params.get("brand") || "").split(",").filter(Boolean)
    .forEach((b) => state.brands.add(b));

  /* --- build filter options ------------------------------------------------ */
  const countBy = (key) => {
    const m = {};
    CARS.forEach((c) => (m[c[key]] = (m[c[key]] || 0) + 1));
    return m;
  };
  const brandCounts = countBy("brand");
  const bodyCounts = countBy("body");
  const fuelCounts = countBy("fuel");

  const checkbox = (group, value, count) => `
    <label class="check">
      <input type="checkbox" data-filter="${group}" value="${value}">
      <span class="box" aria-hidden="true"></span>
      <span class="label">${value}</span>
      <span class="count">${count}</span>
    </label>`;

  const fill = (id, entries) => {
    const host = $(id);
    if (host) host.innerHTML = entries.map(([v, n]) => checkbox(id.slice(1), v, n)).join("");
  };
  fill("#fBrand", Object.entries(brandCounts).sort((a, b) => a[0].localeCompare(b[0])));
  fill("#fBody", Object.entries(bodyCounts).sort((a, b) => a[0].localeCompare(b[0])));
  fill("#fFuel", Object.entries(fuelCounts).sort((a, b) => a[0].localeCompare(b[0])));
  const yearHost = $("#fYear");
  if (yearHost) yearHost.innerHTML = YEARS.map((y) => checkbox("years", String(y), CARS.filter((c) => c.year === y).length)).join("");

  /* --- price range sliders -------------------------------------------------- */
  const minR = $("#priceMin");
  const maxR = $("#priceMax");
  const minOut = $("#priceMinOut");
  const maxOut = $("#priceMaxOut");
  [minR, maxR].forEach((r) => {
    if (!r) return;
    r.min = PRICE_MIN; r.max = PRICE_MAX; r.step = 5000;
  });
  if (minR) minR.value = PRICE_MIN;
  if (maxR) maxR.value = PRICE_MAX;

  const paintRange = () => {
    if (minOut) minOut.textContent = fmtCompact(state.minPrice);
    if (maxOut) maxOut.textContent = fmtCompact(state.maxPrice);
    [[minR, state.minPrice], [maxR, state.maxPrice]].forEach(([el, val]) => {
      if (!el) return;
      const pct = ((val - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
      el.style.setProperty("--fill", pct + "%");
    });
  };

  minR && minR.addEventListener("input", () => {
    state.minPrice = Math.min(+minR.value, state.maxPrice - 5000);
    minR.value = state.minPrice;
    paintRange(); apply();
  });
  maxR && maxR.addEventListener("input", () => {
    state.maxPrice = Math.max(+maxR.value, state.minPrice + 5000);
    maxR.value = state.maxPrice;
    paintRange(); apply();
  });

  /* --- filter / sort pipeline ---------------------------------------------- */
  const matches = (car) => {
    if (state.brands.size && !state.brands.has(car.brand)) return false;
    if (state.years.size && !state.years.has(String(car.year))) return false;
    if (state.bodies.size && !state.bodies.has(car.body)) return false;
    if (state.fuels.size && !state.fuels.has(car.fuel)) return false;
    if (car.price < state.minPrice || car.price > state.maxPrice) return false;
    if (state.q) {
      const hay = `${car.brand} ${car.name} ${car.year} ${car.body} ${car.fuel} ${car.engine}`.toLowerCase();
      if (!state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  };

  const SORTS = {
    featured: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.year - a.year,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "year-desc": (a, b) => b.year - a.year || a.mileage - b.mileage,
    "power-desc": (a, b) => b.power - a.power,
    "mileage-asc": (a, b) => a.mileage - b.mileage,
  };

  const resultCount = $("#resultCount");
  const empty = $("#noResults");

  function apply() {
    const list = CARS.filter(matches).sort(SORTS[state.sort] || SORTS.featured);
    grid.classList.toggle("is-list", state.view === "list");
    grid.innerHTML = list.map((c) => carCard(c, { list: state.view === "list" })).join("");
    if (empty) empty.hidden = list.length > 0;
    if (resultCount) {
      resultCount.innerHTML = `<strong>${list.length}</strong> ${list.length === 1 ? "vehicle" : "vehicles"} match your selection`;
    }
    // deep-link the brand filter so the URL stays shareable
    const url = new URL(location.href);
    state.brands.size ? url.searchParams.set("brand", [...state.brands].join(",")) : url.searchParams.delete("brand");
    history.replaceState(null, "", url);
  }

  /* --- events --------------------------------------------------------------- */
  document.addEventListener("change", (e) => {
    const box = e.target.closest("[data-filter]");
    if (!box) return;
    const group = box.dataset.filter;
    const map = { fBrand: state.brands, years: state.years, fBody: state.bodies, fFuel: state.fuels };
    const set = map[group];
    if (!set) return;
    box.checked ? set.add(box.value) : set.delete(box.value);
    apply();
  });

  const search = $("#invSearch");
  let searchTimer;
  search && search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = search.value.trim(); apply(); }, 140);
  });

  const sort = $("#invSort");
  sort && sort.addEventListener("change", () => { state.sort = sort.value; apply(); });

  $$(".view-toggle button").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$(".view-toggle button").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      state.view = btn.dataset.view;
      apply();
    })
  );

  const reset = $("#filterReset");
  reset &&
    reset.addEventListener("click", () => {
      state.brands.clear(); state.years.clear(); state.bodies.clear(); state.fuels.clear();
      state.minPrice = PRICE_MIN; state.maxPrice = PRICE_MAX;
      state.q = ""; state.sort = "featured";
      $$("[data-filter]").forEach((b) => (b.checked = false));
      if (minR) minR.value = PRICE_MIN;
      if (maxR) maxR.value = PRICE_MAX;
      if (search) search.value = "";
      if (sort) sort.value = "featured";
      paintRange(); apply();
    });

  /* --- mobile filter drawer -------------------------------------------------- */
  const panel = $("#filterPanel");
  const backdrop = $("#filterBackdrop");
  const openFilters = (open) => {
    panel && panel.classList.toggle("is-open", open);
    backdrop && backdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  };
  $("[data-open-filters]")?.addEventListener("click", () => openFilters(true));
  $("#filtersClose")?.addEventListener("click", () => openFilters(false));
  backdrop?.addEventListener("click", () => openFilters(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape") openFilters(false); });

  /* --- boot ------------------------------------------------------------------ */
  // reflect deep-linked brands in the checkboxes
  $$('[data-filter="fBrand"]').forEach((b) => {
    if (state.brands.has(b.value)) b.checked = true;
  });
  paintRange();
  apply();
})();
