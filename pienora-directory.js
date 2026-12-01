/* Pienora runtime integration for the existing Discover section.
   It augments app.js's existing UI without changing Firebase or database code.
*/
(function () {
  "use strict";

  const onlineSites = () => Array.isArray(window.PienoraOnlineSites) ? window.PienoraOnlineSites : [];
  const escapeHTML = value => String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));

  function openSite(entry) {
    if (!entry?.onlineUrl) return;
    window.open(entry.onlineUrl, "_blank", "noopener,noreferrer");
  }

  function card(entry) {
    return `<article class="app-card" data-online-app="${escapeHTML(entry.id)}">
      <div class="app-card-top">
        <img class="app-icon" src="${escapeHTML(entry.iconUrl)}" alt="${escapeHTML(entry.name)} icon" onerror="this.style.display='none'">
        <div class="app-info"><h3>${escapeHTML(entry.name)}</h3><p>${escapeHTML(entry.developerName)}</p></div>
      </div>
      <p class="app-description">${escapeHTML(entry.description)}</p>
      <div class="app-card-bottom"><span class="app-category">${escapeHTML(entry.category)}</span><div class="app-card-actions"><button type="button" class="view-app" data-open-online="${escapeHTML(entry.id)}">Open Online</button></div></div>
    </article>`;
  }

  function matches(entry, term, category) {
    if (category && category !== "All" && entry.category !== category) return false;
    if (!term) return true;
    return [entry.name, entry.category, entry.description, entry.developerName]
      .join(" ").toLowerCase().includes(term.toLowerCase());
  }

  function bind(container) {
    container?.querySelectorAll("[data-open-online]").forEach(button => {
      button.addEventListener("click", event => {
        event.stopPropagation();
        const entry = onlineSites().find(x => x.id === button.dataset.openOnline);
        openSite(entry);
      });
    });
  }

  function renderDiscover() {
    const grid = document.getElementById("appsGrid");
    if (!grid) return;
    const term = (document.getElementById("searchInput")?.value || "").trim();
    const active = document.querySelector(".category.active")?.dataset.category || "All";
    const sort = document.getElementById("sortSelect")?.value || "name";
    const matchesFound = onlineSites().filter(entry => matches(entry, term, active));
    matchesFound.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : a.name.localeCompare(b.name));

    let marker = grid.querySelector("[data-pienora-online-directory]");
    if (!marker) {
      marker = document.createElement("div");
      marker.dataset.pienoraOnlineDirectory = "1";
      marker.style.cssText = "grid-column:1/-1;display:grid;grid-template-columns:inherit;gap:inherit";
      grid.appendChild(marker);
    }
    marker.className = "apps-grid";
    marker.innerHTML = matchesFound.map(card).join("");
    bind(marker);
  }

  function renderSearch() {
    const input = document.getElementById("searchPageInput");
    const results = document.getElementById("searchResults");
    if (!input || !results) return;
    const term = input.value.trim();
    if (!term) return;
    const matchesFound = onlineSites().filter(entry => matches(entry, term, "All")).sort((a,b)=>a.name.localeCompare(b.name));
    const existing = Array.from(results.querySelectorAll("[data-online-app]")).map(x => x.dataset.onlineApp);
    matchesFound.forEach(entry => {
      if (existing.includes(entry.id)) return;
      const wrap = document.createElement("div");
      wrap.innerHTML = card(entry);
      results.appendChild(wrap.firstElementChild);
    });
    bind(results);
  }

  function addCategoryButtons() {
    const list = document.getElementById("categoryList");
    if (!list) return;
    const categories = ["AI & Chat","Productivity","Education","Design & Photos","Video & Audio","Development","Social","Storage & Files","Utilities","Creator Tools","PDF & File Tools","Business","Marketing","Writing","Research","Games"];
    categories.forEach(category => {
      if (list.querySelector(`[data-category="${CSS.escape(category)}"]`)) return;
      const button = document.createElement("button");
      button.className = "category";
      button.dataset.category = category;
      button.textContent = category;
      list.appendChild(button);
      button.addEventListener("click", () => {
        document.querySelectorAll(".category").forEach(x => x.classList.toggle("active", x === button));
        setTimeout(renderDiscover, 0);
      });
    });
  }

  function initialize() {
    addCategoryButtons();

    document.getElementById("searchInput")?.addEventListener("input", () => setTimeout(renderDiscover, 0));
    document.getElementById("searchPageInput")?.addEventListener("input", () => setTimeout(renderSearch, 0));
    document.getElementById("sortSelect")?.addEventListener("change", () => setTimeout(renderDiscover, 0));
    document.querySelectorAll(".category").forEach(button => {
      button.addEventListener("click", () => setTimeout(renderDiscover, 0));
    });

    const observer = new MutationObserver(() => {
      clearTimeout(window.__pienoraDirectoryTimer);
      window.__pienoraDirectoryTimer = setTimeout(() => {
        renderDiscover();
        renderSearch();
      }, 40);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(renderDiscover, 300);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize);
  else initialize();
})();
