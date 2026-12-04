/* ==========================================================================
   AURUM MOTORS — js/blog.js
   Article cards on blog.html + full article on blog-post.html?id=<post-id>.
   ========================================================================== */
(function () {
  "use strict";
  const { POSTS } = window.AURUM;
  const $ = (s, c) => (c || document).querySelector(s);

  /* --- article cards ---------------------------------------------------------- */
  const grid = $("#blogGrid");
  if (grid) {
    const cat = new URLSearchParams(location.search).get("cat");
    const list = cat ? POSTS.filter((p) => p.category.toLowerCase() === cat.toLowerCase()) : POSTS;
    const shown = list.length ? list : POSTS;

    grid.innerHTML = shown
      .map(
        (p, i) => `
      <article class="post-card" data-reveal data-delay="${(i % 3) * 0.12}">
        <div class="post-card__media">
          <span class="tag post-card__cat">${p.category}</span>
          <img src="${p.image}" alt="${p.title}" loading="lazy" width="1000" height="675">
        </div>
        <div class="post-card__body">
          <p class="post-meta"><span>${p.dateLabel}</span><span class="dot">◆</span><span>${p.readTime}</span></p>
          <h3><a href="blog-post.html?id=${p.id}">${p.title}</a></h3>
          <p>${p.excerpt}</p>
        </div>
      </article>`
      )
      .join("");

    const count = $("#postCount");
    if (count) count.textContent = `${shown.length} ${shown.length === 1 ? "story" : "stories"}`;
  }

  /* --- single article --------------------------------------------------------- */
  const article = $("#articleRoot");
  if (!article) return;
  const id = new URLSearchParams(location.search).get("id");
  const post = POSTS.find((p) => p.id === id) || POSTS[0];

  document.title = `${post.title} — Aurum Motors Journal`;
  const metaDesc = $('meta[name="description"]');
  if (metaDesc) metaDesc.content = post.excerpt;

  $("#aCategory").textContent = post.category;
  $("#aTitle").textContent = post.title;
  $("#aDate").textContent = post.dateLabel;
  $("#aRead").textContent = post.readTime;
  $("#aCrumb").textContent = post.title;
  $("#aImage").src = post.image;
  $("#aImage").alt = post.title;

  const renderBlock = (b) => {
    if (b.t === "p") return `<p>${b.v}</p>`;
    if (b.t === "h2") return `<h2>${b.v}</h2>`;
    if (b.t === "quote") return `<blockquote>${b.v}</blockquote>`;
    if (b.t === "ul") return `<ul>${b.v.map((li) => `<li>${li}</li>`).join("")}</ul>`;
    return "";
  };
  $("#aBody").innerHTML = post.body.map(renderBlock).join("");

  $("#aAuthorName").textContent = post.author;
  $("#aAuthorRole").textContent = post.authorRole;
  $("#aAvatar").textContent = post.initials;

  /* --- related stories --------------------------------------------------------- */
  const related = POSTS.filter((p) => p.id !== post.id).slice(0, 3);
  const relHost = $("#aRelated");
  if (relHost) {
    relHost.innerHTML = related
      .map(
        (p) => `
      <article class="post-card">
        <div class="post-card__media">
          <span class="tag post-card__cat">${p.category}</span>
          <img src="${p.image}" alt="${p.title}" loading="lazy" width="1000" height="675">
        </div>
        <div class="post-card__body">
          <p class="post-meta"><span>${p.dateLabel}</span><span class="dot">◆</span><span>${p.readTime}</span></p>
          <h3><a href="blog-post.html?id=${p.id}">${p.title}</a></h3>
        </div>
      </article>`
      )
      .join("");
  }
})();
