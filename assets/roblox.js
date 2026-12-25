/* Keep discovery state separate from the Addons browser and existing themes. */
(() => {
  "use strict";
  const RB = { hits: null, busy: false, error: "", query: "", request: 0, loadedAt: 0, instanceKey: "" };
  const active = () => document.documentElement.dataset.style === "roblox";
  const imageUrl = (value) => /^(https:\/\/|data:image\/)/i.test(String(value || "")) ? String(value) : "";
  const img = (url, className = "") => {
    const src = imageUrl(url);
    return src ? `<img src="${esc(src)}" class="${className}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
  };
  const card = document.createElement("button");
  card.type = "button";
  card.className = "sty-card";
  card.dataset.style = "roblox";
  card.setAttribute("role", "radio");
  card.setAttribute("aria-checked", String(active()));
   card.innerHTML = `<span class="sty-prev"><img src="assets/roblox-preview.svg" alt="" loading="lazy"></span><span class="sty-name">Roblox</span><span class="sty-desc sty-link" data-ext="https://critlauncher.xyz" role="link" tabindex="0">Crit Launcher</span><span class="sty-check">${icon("check", 13)}</span>`;
  card.classList.toggle("on", active());
  $("#style-seg").appendChild(card);

  const header = $("#topbar");
  header.insertAdjacentHTML("afterbegin", `
    <button type="button" class="rb-only rb-menu" data-rb-action="menu" aria-label="Expand navigation" aria-expanded="false"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    <button type="button" class="rb-only rb-wordmark" data-rb-action="home" aria-label="Crit Launcher home"><strong>CRIT</strong><span>LAUNCHER</span></button>
    <form class="rb-only rb-search" id="rb-search-form" role="search" aria-label="Search modpacks">
      <button type="submit" aria-label="Search modpacks">${icon("search", 24)}</button>
      <input id="rb-search-input" type="search" placeholder="Search modpacks" aria-label="Search modpacks" autocomplete="off" maxlength="120">
    </form>`);
  $(".top-right", header).insertAdjacentHTML("beforeend", `
    <div class="rb-only rb-tools">
      <button type="button" class="rb-tool" data-rb-action="instances" aria-label="Your instances" data-tip="Your instances">${icon("box", 24)}</button>
      <button type="button" class="rb-tool" data-rb-action="settings" aria-label="Settings" data-tip="Settings">${icon("settings", 24)}</button>
      <button type="button" class="rb-tool" data-rb-action="activity" aria-label="Downloads and activity" data-tip="Downloads and activity">${icon("download", 24)}<span class="rb-count" id="rb-activity-count" hidden></span></button>
    </div>`);

  $("#page-home").insertAdjacentHTML("afterbegin", `
     <div id="rb-home">
       <section aria-labelledby="rb-instances-heading">
         <div class="rb-heading"><h2 id="rb-instances-heading">Instances</h2></div>
         <div class="rb-instances" id="rb-instances" role="group" aria-labelledby="rb-instances-heading"></div>
       </section>
      <section id="rb-discovery" aria-labelledby="rb-pack-heading">
        <div class="rb-heading"><h2 id="rb-pack-heading">Popular modpacks for you</h2><button type="button" class="rb-see-all" data-rb-action="browse">See all ${icon("chevron-right", 13)}</button></div>
        <div class="rb-pack-grid" id="rb-packs" aria-live="polite" aria-busy="false"></div>
        <div class="rb-pack-grid secondary" id="rb-packs-more"></div>
        <div class="rb-source">Modpacks from <button type="button" data-rb-action="source">Modrinth</button> · Open a pack to choose a version and install.</div>
      </section>
    </div>`);

  function renderInstancesRow() {
    const key = JSON.stringify([STATE.instances, STATE.running, STATE.installing, STATE.active_instance && STATE.active_instance.name]);
    if (key === RB.instanceKey) return;
    RB.instanceKey = key;
    const instances = STATE.instances || [];
    const current = STATE.active_instance && STATE.active_instance.name;
    $("#rb-instances").innerHTML = `<button type="button" class="rb-instance" data-rb-action="create" aria-label="Create an instance"><span class="rb-avatar">${icon("plus", 42)}</span><span class="rb-instance-name">Add instance</span></button>` + instances.map((inst) => {
      const running = (STATE.running || []).includes(inst.name);
      const installing = (STATE.installing || []).includes(inst.name);
      const label = running ? "Running" : installing ? "Installing…" : `${inst.version || "Minecraft"} · ${loaderLabel(inst)}`;
      return `<button type="button" class="rb-instance${current === inst.name ? " active" : ""}" data-rb-instance="${esc(inst.name)}" aria-label="Manage ${esc(inst.name)}${running ? ", running" : ""}"><span class="rb-avatar">${icon(instanceIconKey(inst), 56)}${running ? '<span class="rb-online" aria-hidden="true"></span>' : ""}</span><span class="rb-instance-name">${esc(inst.name)}</span><span class="rb-instance-meta">${esc(label)}</span></button>`;
    }).join("") + (!instances.length ? '<span class="rb-instances-empty">Your instances live here. Create your first one, or install a modpack below.</span>' : "");
  }

  function renderStatus() {
    if (!active()) return;
    const count = (STATE.installing || []).length;
    const badge = $("#rb-activity-count");
    badge.hidden = !count;
    badge.textContent = String(count);
  }

  function packCard(hit, index) {
    const gallery = imageUrl(hit.featured_gallery) || (Array.isArray(hit.gallery) ? hit.gallery.map(imageUrl).find(Boolean) : "");
    const image = gallery ? img(gallery) : img(hit.icon_url, "rb-pack-icon");
    return `<button type="button" class="rb-pack" data-rb-pack="${index}" aria-label="View ${esc(hit.title)} modpack"><span class="rb-pack-cover">${icon("box", 40)}${image}</span><span class="rb-pack-title">${esc(hit.title)}</span><span class="rb-pack-meta">${icon("download", 14)}${fmtCount(hit.downloads)}<span class="rb-pack-author">by ${esc(hit.author || "the community")}</span></span></button>`;
  }

  function renderPacks() {
    const first = $("#rb-packs"), more = $("#rb-packs-more");
    $("#rb-pack-heading").textContent = RB.query ? `Results for “${RB.query}”` : "Popular modpacks for you";
    first.setAttribute("aria-busy", String(RB.busy));
    if (RB.busy) {
      first.innerHTML = Array.from({ length: 4 }, () => '<div class="rb-pack rb-loading" aria-hidden="true"><span class="rb-pack-cover"></span><span class="rb-pack-title"></span><span class="rb-pack-meta"></span></div>').join("");
      more.innerHTML = "";
      return;
    }
    if (RB.error) {
      first.innerHTML = `<div class="rb-empty"><strong>Couldn't load modpacks</strong>${esc(RB.error)} Your instances are still available.<br><button type="button" data-rb-action="retry">Try again</button></div>`;
      more.innerHTML = "";
      return;
    }
    if (!RB.hits || !RB.hits.length) {
      first.innerHTML = '<div class="rb-empty"><strong>No modpacks found</strong>Try a different name or explore the popular packs.<br><button type="button" data-rb-action="reset">Explore modpacks</button></div>';
      more.innerHTML = "";
      return;
    }
    first.innerHTML = RB.hits.slice(0, 4).map(packCard).join("");
    more.innerHTML = RB.hits.slice(4).map((hit, i) => packCard(hit, i + 4)).join("");
  }

  async function loadPacks(force = false) {
    if (!active() || currentPage !== "home") return;
    if (!force && (RB.busy || RB.error || (RB.hits && Date.now() - RB.loadedAt < 300000))) return;
    const request = ++RB.request;
    RB.busy = true;
    RB.error = "";
    renderPacks();
    const result = await callApi("search_addons", RB.query, "modpack", RB.query ? "relevance" : "downloads", 0, 19, null, "modrinth");
    if (request !== RB.request) return;
    RB.busy = false;
    if (result && result.success) {
      RB.hits = (Array.isArray(result.hits) ? result.hits : []).filter((hit) => hit && hit.project_id && typeof hit.title === "string");
      RB.loadedAt = Date.now();
    } else {
      RB.error = result && result.error || "Check your connection and try again.";
    }
    renderPacks();
  }

  function render() {
    if (!active()) return;
    renderInstancesRow();
    renderStatus();
    loadPacks();
  }
  function sync() {
    if (!active()) {
      document.documentElement.classList.remove("rb-nav-wide");
      $(".rb-menu").setAttribute("aria-expanded", "false");
      $(".rb-menu").setAttribute("aria-label", "Expand navigation");
    }
    render();
  }
  function browse() {
    addonType = "modpack";
    addonSource = "modrinth";
    syncAddonSource();
    $("#addon-query").value = RB.query;
    if (addonTypeSel) addonTypeSel.setOptions(ADDON_TYPES.map((type) => ({ value: type.value, label: type.label, icon: type.icon })), "modpack");
    const loaded = addonLoaded;
    navigateTo("addons");
    if (loaded) runAddonSearch();
  }
  function activity() {
    const installing = STATE.installing || [];
    const running = STATE.running || [];
    modalHit = null;
    const progress = PROGRESS ? `<p class="m-desc">${esc(PROGRESS.current || PROGRESS.title || "Working")} · ${Math.round(Number(PROGRESS.percent) || 0)}%</p>` : "";
    $("#modal-body").innerHTML = `<div class="m-title">Downloads and activity</div><div class="m-desc">${installing.length ? `${installing.length} installation${installing.length === 1 ? "" : "s"} in progress.` : "No downloads in progress."}</div>${progress}${installing.map((name) => `<div class="tag">${esc(name)} · Installing</div>`).join("")}<div class="section-title">Running instances</div><p class="m-desc">${running.length ? running.map(esc).join(", ") : "No instances are running."}</p>`;
    openModal();
  }
  $("#rb-search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const query = $("#rb-search-input").value.trim();
    RB.query = query;
    const atHome = currentPage === "home";
    if (!atHome) {
      RB.hits = null;
      RB.loadedAt = 0;
      navigateTo("home");
    } else loadPacks(true);
  });
  $("#rb-search-input").addEventListener("search", (event) => {
    if (!event.target.value && RB.query) { RB.query = ""; loadPacks(true); }
  });
  document.addEventListener("click", async (event) => {
    if (!active()) return;
    const pack = event.target.closest("[data-rb-pack]");
    if (pack) {
      const hit = RB.hits && RB.hits[Number(pack.dataset.rbPack)];
      if (!hit) return;
      addonType = "modpack";
      openAddon(hit);
      return;
    }
    const instance = event.target.closest("[data-rb-instance]");
    if (instance) {
      const result = await callApi("set_active_instance", instance.dataset.rbInstance);
      if (!result || !result.success) { toast(result && result.error || "Couldn't select this instance.", "error"); return; }
      navigateTo("instances");
      return;
    }
    const action = event.target.closest("[data-rb-action]");
    if (!action) return;
    switch (action.dataset.rbAction) {
      case "menu": {
        const expanded = document.documentElement.classList.toggle("rb-nav-wide");
        action.setAttribute("aria-expanded", String(expanded));
        action.setAttribute("aria-label", expanded ? "Collapse navigation" : "Expand navigation");
        break;
      }
      case "home": navigateTo("home"); break;
      case "instances": navigateTo("instances"); break;
      case "settings": openSettings(); break;
      case "create": navigateTo("instances"); showAddView(); break;
      case "browse": browse(); break;
      case "activity": activity(); break;
      case "retry": loadPacks(true); break;
      case "reset": RB.query = ""; $("#rb-search-input").value = ""; loadPacks(true); break;
      case "source": callApi("open_url", "https://modrinth.com/modpacks"); break;
    }
  });
  window.CritRoblox = { sync, render, renderStatus };
  sync();
})();
