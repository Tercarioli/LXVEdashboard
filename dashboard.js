const cards = document.querySelector("#cards");
const dialog = document.querySelector("#project");
const projectContent = document.querySelector("#project-content");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function artwork(project) {
  if (project.cover) {
    return `<img class="cover" src="media/${encodeURIComponent(project.cover)}" alt="${escapeHtml(project.alt)}">`;
  }
  return `<div class="graphic" aria-hidden="true"><span>${project.id === "ironman" ? "70.3" : "90"}</span></div>`;
}

document.querySelector("#portfolio-count").textContent = `${portfolio.length} plataformas`;
cards.innerHTML = portfolio.map(project => `
  <button type="button" class="card card-${project.id}" data-project="${project.id}" aria-haspopup="dialog">
    ${artwork(project)}
    <span class="card-shade"></span>
    <span class="card-arrow" aria-hidden="true">↗</span>
    <span class="card-caption">
      <span class="category">${escapeHtml(project.category)}</span>
      <strong>${escapeHtml(project.name)}</strong>
      ${project.hook ? `<span class="card-hook">${escapeHtml(project.hook)}</span>` : ""}
    </span>
    ${project.audience ? `<span class="card-insight">
      <span class="category">${escapeHtml(project.category)}</span>
      <strong>${escapeHtml(project.name)}</strong>
      <span class="hover-offers">${escapeHtml(project.opportunities.join(" · "))}</span>
      <span><b>Audiencia</b> ${escapeHtml(project.audience)}</span>
      <span><b>Potencial</b> ${escapeHtml(project.growth)}</span>
      <span class="open-label">Ver ficha ↗</span>
    </span>` : ""}
  </button>`).join("");

function openProject(project) {
  const tags = project.opportunities?.map(label => `<li>${escapeHtml(label)}</li>`).join("");
  const metrics = project.metrics?.map(([value, label]) => `
    <div><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`).join("");
  const gallery = project.gallery?.map(([file, caption]) => `
    <figure><img src="media/${encodeURIComponent(file)}" alt="${escapeHtml(caption)}"><figcaption>${escapeHtml(caption)}</figcaption></figure>`).join("");
  projectContent.innerHTML = `
    <div class="detail-cover card-${project.id}">${artwork(project)}</div>
    <div class="detail-body">
      <span class="category">${escapeHtml(project.category)}</span>
      <h2 id="project-title">${escapeHtml(project.name)}</h2>
      <p class="description">${escapeHtml(project.description)}</p>
      ${project.audience ? `<dl class="detail-facts">
        <div><dt>Audiencia</dt><dd>${escapeHtml(project.audience)}</dd></div>
        <div><dt>Potencial de crecimiento</dt><dd>${escapeHtml(project.growth)}</dd></div>
      </dl>` : ""}
      ${metrics ? `<div class="metrics">${metrics}</div>` : ""}
      ${project.note ? `<p class="source-note">${escapeHtml(project.note)}</p>` : ""}
      ${tags ? `<section class="detail-section"><h3>Oportunidades para marcas</h3><ul class="tags">${tags}</ul></section>` : ""}
      ${gallery ? `<section class="detail-section"><h3>Galería</h3><div class="gallery">${gallery}</div></section>` : ""}
      ${tags ? `<a class="detail-contact" href="mailto:start@lxve.com?subject=${encodeURIComponent("LXVE | " + project.name)}">Consultar por esta plataforma ↗</a>` : ""}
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
