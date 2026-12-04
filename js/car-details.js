/* ==========================================================================
   AURUM MOTORS — js/car-details.js
   Renders car-details.html?id=<car-id>: gallery, specs, features,
   financing calculator, WhatsApp / test-drive CTAs and similar cars.
   ========================================================================== */
(function () {
  "use strict";
  const { CARS, fmtPrice, carCard, ico } = window.AURUM;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  const root = $("#carDetails");
  if (!root) return;
  const notFound = $("#carNotFound");

  const id = new URLSearchParams(location.search).get("id");
  const car = CARS.find((c) => c.id === id);

  if (!car) {
    root.hidden = true;
    if (notFound) notFound.hidden = false;
    return;
  }

  /* --- document meta & headings --------------------------------------------- */
  document.title = `${car.brand} ${car.name} ${car.year} — Aurum Motors`;
  const metaDesc = $('meta[name="description"]');
  if (metaDesc) metaDesc.content = `${car.brand} ${car.name} (${car.year}) — ${car.power} hp, ${car.zeroTo60}s 0–60. ${fmtPrice(car.price)} at Aurum Motors. ${car.desc}`;
  const ogTitle = $('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = `${car.brand} ${car.name} for sale — Aurum Motors`;

  $("#cdBrand").textContent = car.brand;
  $("#cdTitle").textContent = `${car.name}`;
  $("#cdSub").textContent = `${car.year} · ${car.body} · ${car.fuel} · ${car.color}`;
  $("#cdDesc").textContent = car.desc;
  $("#cdCrumb").textContent = `${car.brand} ${car.name}`;
  $("#cdPrice").textContent = fmtPrice(car.price);
  $("#cdBadges").innerHTML = [car.tag, car.condition, `${car.mileage.toLocaleString("en-US")} mi`]
    .filter(Boolean)
    .map((b) => `<span class="tag">${b}</span>`)
    .join("");

  /* --- gallery ---------------------------------------------------------------- */
  const mainImg = $("#cdMainImg img");
  const trigger = $("#cdMainImg [data-lightbox]");
  const thumbs = $("#cdThumbs");
  const counter = $("#cdCounter");
  let current = 0;

  // The selected photo is shown in the main frame; the main frame itself is the
  // lightbox trigger, and `#cdGallery` holds one hidden anchor per photo so the
  // shared lightbox can page through the whole set from any starting image.
  const caption = (i) => `${car.brand} ${car.name} — photo ${i + 1}`;

  const setImage = (i) => {
    current = i;
    if (mainImg) {
      mainImg.style.opacity = "0";
      setTimeout(() => {
        mainImg.src = car.images[i];
        mainImg.alt = `${car.brand} ${car.name} — photo ${i + 1}`;
        mainImg.style.opacity = "1";
      }, 160);
    }
    if (trigger) {
      trigger.dataset.index = String(i);
      trigger.dataset.caption = caption(i);
    }
    if (counter) counter.textContent = `${i + 1} / ${car.images.length}`;
    $$("button", thumbs).forEach((b, k) => b.classList.toggle("is-active", k === i));
  };

  thumbs.innerHTML = car.images
    .map(
      (src, i) => `
      <button type="button" class="${i === 0 ? "is-active" : ""}" aria-label="Show photo ${i + 1}">
        <img src="${src}" alt="" loading="lazy" width="300" height="200">
      </button>`
    )
    .join("");
  $$("button", thumbs).forEach((b, i) => b.addEventListener("click", () => setImage(i)));

  const pool = $("#cdGallery");
  if (pool) {
    pool.innerHTML = car.images
      .map(
        (src, i) =>
          `<a href="${src}" data-src="${src}" data-lightbox data-group="car" data-index="${i}" data-caption="${caption(i)}"></a>`
      )
      .join("");
  }
  setImage(0);

  /* --- specs & features -------------------------------------------------------- */
  const specs = [
    ["Engine", car.engine],
    ["Power", `${car.power} hp`],
    ["Torque", car.torque],
    ["0–60 mph", `${car.zeroTo60} s`],
    ["Top Speed", `${car.topSpeed} mph`],
    ["Transmission", car.transmission],
    ["Drivetrain", car.drivetrain],
    ["Fuel Type", car.fuel],
    ["Exterior Colour", car.color],
    ["Seats", String(car.seats)],
    ["Mileage", `${car.mileage.toLocaleString("en-US")} mi`],
    ["Condition", car.condition],
  ];
  $("#cdSpecs").innerHTML = specs
    .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`)
    .join("");

  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>';
  $("#cdFeatures").innerHTML = car.features
    .map((f) => `<li>${check}${f}</li>`)
    .join("");

  /* --- financing calculator ---------------------------------------------------- */
  const downR = $("#cdDown");
  const termR = $("#cdTerm");
  const aprR = $("#cdApr");
  const monthlyOut = $("#cdMonthly");
  const financedOut = $("#cdFinanced");
  const interestOut = $("#cdInterest");
  const downAmountOut = $("#cdDownOut2");
  const fromMonthly = $("#cdFromMonthly");

  const paintRange = (el) => {
    if (!el) return;
    const pct = ((+el.value - +el.min) / (+el.max - +el.min)) * 100;
    el.style.setProperty("--fill", pct + "%");
  };

  const calc = () => {
    if (!downR || !termR || !aprR) return;
    const downPct = +downR.value;
    const months = +termR.value;
    const apr = +aprR.value;
    const down = Math.round(car.price * (downPct / 100));
    const principal = car.price - down;
    const r = apr / 100 / 12;
    const monthly = r === 0
      ? principal / months
      : (principal * r) / (1 - Math.pow(1 + r, -months));
    const total = monthly * months + down;
    const interest = total - car.price;

    $("#cdDownOut").textContent = `${downPct}% · ${fmtPrice(down)}`;
    $("#cdTermOut").textContent = `${months} months`;
    $("#cdAprOut").textContent = `${apr.toFixed(1)}%`;
    monthlyOut.textContent = fmtPrice(Math.round(monthly));
    if (financedOut) financedOut.textContent = fmtPrice(principal);
    if (interestOut) interestOut.textContent = fmtPrice(Math.round(interest));
    if (downAmountOut) downAmountOut.textContent = fmtPrice(down);
    if (fromMonthly) fromMonthly.textContent = fmtPrice(Math.round(monthly));
    [downR, termR, aprR].forEach(paintRange);
  };
  [downR, termR, aprR].forEach((el) => el && el.addEventListener("input", calc));
  calc();

  /* --- CTAs -------------------------------------------------------------------- */
  const wa = $("#cdWhatsapp");
  if (wa) {
    const text = encodeURIComponent(
      `Hello Aurum Motors, I'm interested in the ${car.year} ${car.brand} ${car.name} listed at ${fmtPrice(car.price)} (${car.id}). Could we arrange a viewing?`
    );
    wa.href = `https://wa.me/15551234567?text=${text}`;
  }
  const book = $("#cdBook");
  if (book) book.href = `test-drive.html?car=${encodeURIComponent(car.name + " " + car.year)}`;

  /* --- similar cars -------------------------------------------------------------- */
  const similarHost = $("#cdSimilar");
  if (similarHost) {
    const related = CARS.filter(
      (c) => c.id !== car.id && (c.brand === car.brand || c.body === car.body)
    ).slice(0, 3);
    const fill = related.length ? related : CARS.filter((c) => c.id !== car.id).slice(0, 3);
    similarHost.innerHTML = fill.map((c) => carCard(c)).join("");
  }
})();
