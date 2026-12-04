/* ==========================================================================
   AURUM MOTORS — js/gallery.js
   Masonry gallery + video card + lightbox (lightbox engine lives in main.js).
   ========================================================================== */
(function () {
  "use strict";
  const { GALLERY } = window.AURUM;
  const $ = (s, c) => (c || document).querySelector(s);
  const grid = $("#galleryGrid");
  if (!grid) return;

  grid.innerHTML = GALLERY.map(
    (g, i) => `
    <figure class="m-item" data-lightbox data-group="gallery" data-index="${i}"
            tabindex="0" role="button"
            data-caption="${g.title} — ${g.cat}">
      <img src="${g.src}" alt="${g.title}" loading="lazy" width="1200" height="800">
      <figcaption>
        <div><span>${g.cat}</span><strong>${g.title}</strong></div>
      </figcaption>
    </figure>`
  ).join("");

  // lifestyle film card — opens the video in the shared lightbox
  const videoCard = document.createElement("figure");
  videoCard.className = "m-item";
  videoCard.tabIndex = 0;
  videoCard.setAttribute("role", "button");
  videoCard.setAttribute("aria-label", "Play the Night Session film");
  videoCard.setAttribute("data-lightbox", "");
  videoCard.dataset.group = "gallery";
  videoCard.dataset.index = String(GALLERY.length);
  videoCard.dataset.type = "video";
  videoCard.dataset.src = "assets/video/lifestyle.mp4";
  videoCard.dataset.caption = "Night Session — Aurum Motors film";
  videoCard.innerHTML = `
    <img src="assets/img/gallery-8.webp" alt="Night drive film" loading="lazy" width="1200" height="800">
    <span class="play" aria-hidden="true"><i><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg></i></span>
    <figcaption>
      <div><span>Film</span><strong>Night Session</strong></div>
    </figcaption>`;
  grid.appendChild(videoCard);
})();
