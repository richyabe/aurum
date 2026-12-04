/* ==========================================================================
   AURUM MOTORS — js/financing.js
   Loan calculator for the Financing & Trade-In page.
   ========================================================================== */
(function () {
  "use strict";
  const { fmtPrice, CARS } = window.AURUM;
  const $ = (s, c) => (c || document).querySelector(s);
  const calc = $("#loanCalc");
  if (!calc) return;

  const priceIn = $("#lcPrice");
  const priceR = $("#lcPriceRange");
  const downR = $("#lcDown");
  const termR = $("#lcTerm");
  const aprR = $("#lcApr");
  const results = {
    downOut: $("#lcDownOut"),
    termOut: $("#lcTermOut"),
    aprOut: $("#lcAprOut"),
    priceOut: $("#lcPriceOut"),
    monthly: $("#lcMonthly"),
    financed: $("#lcFinanced"),
    interest: $("#lcInterest"),
    total: $("#lcTotal"),
  };

  const paint = (el) => {
    if (!el) return;
    const pct = ((+el.value - +el.min) / (+el.max - +el.min)) * 100;
    el.style.setProperty("--fill", Math.max(0, Math.min(100, pct)) + "%");
  };

  const sync = () => {
    const price = Math.max(20000, Math.min(4000000, +priceIn.value || 150000));
    const downPct = +downR.value;
    const months = +termR.value;
    const apr = +aprR.value;

    const down = Math.round(price * (downPct / 100));
    const principal = price - down;
    const r = apr / 100 / 12;
    const monthly = r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months));
    const total = monthly * months + down;

    results.priceOut.textContent = fmtPrice(price);
    results.downOut.textContent = `${downPct}% · ${fmtPrice(down)}`;
    results.termOut.textContent = `${months} months`;
    results.aprOut.textContent = `${apr.toFixed(1)}%`;
    results.monthly.textContent = fmtPrice(Math.round(monthly));
    results.financed.textContent = fmtPrice(principal);
    results.interest.textContent = fmtPrice(Math.round(total - price));
    results.total.textContent = fmtPrice(Math.round(total));
    [downR, termR, aprR].forEach(paint);
  };

  priceIn.addEventListener("input", () => { priceR.value = priceIn.value; sync(); });
  priceR.addEventListener("input", () => { priceIn.value = priceR.value; sync(); });
  [downR, termR, aprR].forEach((el) => el.addEventListener("input", sync));

  // prefill from a deep link: financing.html?car=<id>&price=150000
  const params = new URLSearchParams(location.search);
  const linked = CARS.find((c) => c.id === params.get("car"));
  if (linked) {
    priceIn.value = linked.price;
    priceR.value = linked.price;
    $("#lcHeading") && ($("#lcHeading").textContent = `${linked.brand} ${linked.name}`);
  } else if (params.get("price")) {
    priceIn.value = params.get("price");
    priceR.value = params.get("price");
  }
  sync();
})();
