/* ==========================================================================
   AURUM MOTORS — js/home.js
   Renders data-driven blocks on the home page: featured carousel,
   brand marquee and testimonials.
   ========================================================================== */
(function () {
  "use strict";
  const { CARS, BRANDS, TESTIMONIALS, carCard } = window.AURUM;
  const $ = (s, c) => (c || document).querySelector(s);

  /* --- featured carousel ---------------------------------------------------- */
  const track = $("#featuredTrack");
  if (track) {
    const featured = CARS.filter((c) => c.featured);
    const list = featured.length >= 4 ? featured : CARS.slice(0, 6);
    track.innerHTML = list.map((c) => carCard(c)).join("");
  }

  /* --- brand marquee --------------------------------------------------------- */
  const marquee = $("#brandMarquee");
  if (marquee) {
    const group = () =>
      `<div class="marquee__group">${BRANDS.map(
        (b) => `<span class="marquee__item">${b}</span>`
      ).join("")}</div>`;
    marquee.innerHTML = group() + group(); // duplicated for a seamless loop
  }

  /* --- testimonials ------------------------------------------------------------ */
  const slider = $("#tSlider");
  if (slider) {
    const trackEl = $(".t-track", slider);
    const dotsEl = $(".t-dots", slider);
    trackEl.innerHTML = TESTIMONIALS.map(
      (t, i) => `
      <figure class="t-slide${i === 0 ? " is-active" : ""}">
        <span class="t-quote-mark" aria-hidden="true">&ldquo;</span>
        <div class="t-stars" aria-label="5 out of 5 stars">
          ${Array(5)
            .fill('<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8L12 2.5Z"/></svg>')
            .join("")}
        </div>
        <blockquote class="t-text">${t.quote}</blockquote>
        <figcaption class="t-author"><strong>${t.name}</strong><span>${t.role}</span></figcaption>
      </figure>`
    ).join("");
    dotsEl.innerHTML = TESTIMONIALS.map(
      (_, i) => `<button class="t-dot${i === 0 ? " is-active" : ""}" aria-label="Testimonial ${i + 1}"></button>`
    ).join("");
  }
})();
