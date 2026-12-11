const cards = document.querySelector("#cards");
const dialog = document.querySelector("#project");
const projectContent = document.querySelector("#project-content");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function artwork(project, decorative = false) {
  if (project.cover) {
    return `<img class="cover" src="media/${encodeURIComponent(project.cover)}" alt="${decorative ? "" : escapeHtml(project.alt)}">`;
  }
  return `<span class="graphic" aria-hidden="true">${escapeHtml(project.name)}</span>`;
}

cards.innerHTML = portfolio.map(project => `
  <button type="button" class="card card-${project.id}" data-project="${project.id}" aria-haspopup="dialog" aria-labelledby="card-title-${project.id}">
    <span class="card-media">
      ${artwork(project, true)}
    </span>
    <span class="card-caption">
      <strong id="card-title-${project.id}">${escapeHtml(project.name)}</strong>
      ${project.audience ? `<span class="card-insight"><span class="card-insight-content">
        <span class="category">${escapeHtml(project.category)}</span>
        ${project.hook ? `<span class="card-hook">${escapeHtml(project.hook)}</span>` : ""}
        <span class="card-offers">${escapeHtml(project.opportunities.slice(0, 3).join(" · "))}</span>
        <span><b>Audiencia</b>${escapeHtml(project.audience)}</span>
        <span><b>Potencial</b>${escapeHtml(project.growth)}</span>
      </span></span>` : ""}
    </span>
  </button>`).join("");

function openProject(project) {
  const tags = project.opportunities?.map(label => `<li>${escapeHtml(label)}</li>`).join("");
  const metrics = project.metrics?.map(([value, label]) => `
    <div><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`).join("");
  const gallery = project.gallery?.filter(([file]) => file !== project.cover).map(([file, caption]) => `
    <figure><img src="media/${file.split("/").map(encodeURIComponent).join("/")}" alt="${escapeHtml(caption)}" loading="lazy"></figure>`).join("");
  projectContent.innerHTML = `
    <div class="detail-body detail-${project.id}">
      <div class="detail-intro">
        <div>
          <span class="category">${escapeHtml(project.category)}</span>
          <h2 id="project-title">${escapeHtml(project.name)}</h2>
          <p class="description">${escapeHtml(project.description)}</p>
        </div>
        ${project.cover ? `<div class="detail-cover card-${project.id}">${artwork(project)}</div>` : ""}
      </div>
      ${metrics ? `<section class="detail-section">
        <h3>${project.id === "erika" ? "Alcance digital" : "Cifras clave"}</h3>
        <div class="metrics">${metrics}</div>
        ${project.note ? `<p class="source-note">${escapeHtml(project.note)}</p>` : ""}
      </section>` : ""}
      ${project.audience ? `<dl class="detail-facts">
        <div><dt>Audiencia</dt><dd>${escapeHtml(project.audience)}</dd></div>
        <div><dt>Potencial de crecimiento</dt><dd>${escapeHtml(project.growth)}</dd></div>
      </dl>` : ""}
      ${tags ? `<section class="detail-section"><h3>Oportunidades para marcas</h3><ul class="tags">${tags}</ul></section>` : ""}
      ${tags ? `<a class="detail-contact" href="mailto:start@lxve.agency?subject=${encodeURIComponent("LXVE | " + project.name)}">Consultar por esta plataforma <span aria-hidden="true">↗</span></a>` : ""}
      ${gallery ? `<section class="detail-section"><h3>Galería</h3><div class="gallery">${gallery}</div></section>` : ""}
    </div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
}

cards.addEventListener("click", event => {
  const card = event.target.closest("[data-project]");
  if (card) openProject(portfolio.find(project => project.id === card.dataset.project));
});

dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

const texture = document.querySelector(".dashboard-texture");
const cursorEffects = window.matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");
let textureFrame;

function dimTexture() {
  cancelAnimationFrame(textureFrame);
  texture.style.removeProperty("--texture-active");
}

window.addEventListener("pointermove", event => {
  if (event.pointerType === "touch" || !cursorEffects.matches || dialog.open) return;
  cancelAnimationFrame(textureFrame);
  textureFrame = requestAnimationFrame(() => {
    texture.style.setProperty("--pointer-x", `${event.clientX}px`);
    texture.style.setProperty("--pointer-y", `${event.clientY}px`);
    texture.style.setProperty("--texture-active", "1");
  });
}, { passive: true });

document.documentElement.addEventListener("pointerleave", dimTexture);
window.addEventListener("blur", dimTexture);
cursorEffects.addEventListener("change", dimTexture);

if (window.gsap) {
  gsap.matchMedia().add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
    const interactionEvents = ["pointerenter", "pointerleave", "focus", "blur"];
    const cleanup = Array.from(cards.querySelectorAll(".card:has(.card-insight)"), card => {
      const photo = card.querySelector(".card-media > *");
      const insight = card.querySelector(".card-insight");
      const content = insight.querySelector(".card-insight-content");
      card.classList.add("card-gsap");

      const motion = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } })
        .to(photo, { y: -10, duration: 0.32 }, 0)
        .fromTo(insight, { "--insight-size": "0fr" }, { "--insight-size": "1fr", duration: 0.34 }, 0)
        .fromTo(content, { y: 6 }, { y: 0, duration: 0.25 }, 0.07)
        .fromTo(insight, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.07);

      function updateMotion() {
        if (card.matches(":hover, :focus-visible")) motion.play();
        else motion.reverse();
      }

      for (const event of interactionEvents) card.addEventListener(event, updateMotion);
      updateMotion();

      return () => {
        for (const event of interactionEvents) card.removeEventListener(event, updateMotion);
        card.classList.remove("card-gsap");
      };
    });

    return () => cleanup.forEach(removeListeners => removeListeners());
  });
}
