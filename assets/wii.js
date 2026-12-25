(() => {
  "use strict";
  const active = () => document.documentElement.dataset.style === "wii";
  const Wii = { page: 0, key: "", clock: null, dialog: null };
  function miiCollage() {
    const skins = ["#f6d7b8", "#edc39e", "#d9a276", "#b77a50", "#8b5838", "#f2cda8"];
    const hairs = ["#4a3327", "#6c472c", "#b78344", "#d2ad6f", "#2f2825", "#7b5235"];
    const shirts = ["#4d9bcf", "#d5685a", "#5a9d67", "#e0a13d", "#7666b8", "#3f8f9c", "#c96d95"];
    const bgs = ["#ead3b6", "#d9c2a6", "#f1e3cd", "#dfc19f", "#cdb39a", "#f3e8d6", "#e4cdb5"];
    const styles = [0, 1, 2, 3, 0, 1, 3, 0, 2, 1, 2, 0, 1, 3, 0, 2, 3, 1, 0, 2];
    let out = "";
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const i = row * 5 + col, x = col * 64, y = row * 46;
        const cx = x + 32 + ((i % 3) - 1) * 2, cy = y + 20 + (i % 2);
        const skin = skins[(i * 5 + row * 2) % skins.length];
        const hair = hairs[(i * 3 + row) % hairs.length];
        const shirt = shirts[(i * 2 + col) % shirts.length];
        const style = styles[i];
        let hairPath;
        if (style === 0) hairPath = `M${cx - 14} ${cy + 18} C${cx - 15} ${cy + 1} ${cx - 6} ${cy} ${cx} ${cy + 2} C${cx + 6} ${cy} ${cx + 15} ${cy + 1} ${cx + 14} ${cy + 18} C${cx + 9} ${cy + 10} ${cx + 4} ${cy + 9} ${cx} ${cy + 9} C${cx - 5} ${cy + 9} ${cx - 10} ${cy + 11} ${cx - 14} ${cy + 18} Z`;
        else if (style === 1) hairPath = `M${cx - 15} ${cy + 25} C${cx - 18} ${cy + 3} ${cx - 8} ${cy} ${cx} ${cy + 1} C${cx + 8} ${cy} ${cx + 18} ${cy + 3} ${cx + 15} ${cy + 25} C${cx + 12} ${cy + 15} ${cx + 9} ${cy + 11} ${cx + 5} ${cy + 10} C${cx} ${cy + 8} ${cx - 6} ${cy + 10} ${cx - 10} ${cy + 13} C${cx - 12} ${cy + 17} ${cx - 13} ${cy + 21} ${cx - 15} ${cy + 25} Z`;
        else if (style === 2) hairPath = `M${cx - 14} ${cy + 14} L${cx - 12} ${cy + 4} L${cx - 7} ${cy + 9} L${cx - 3} ${cy + 1} L${cx + 2} ${cy + 6} L${cx + 7} ${cy + 2} L${cx + 10} ${cy + 8} L${cx + 14} ${cy + 14} C${cx + 7} ${cy + 8} ${cx - 6} ${cy + 8} ${cx - 14} ${cy + 14} Z`;
        else hairPath = `M${cx - 11} ${cy + 13} C${cx - 9} ${cy + 3} ${cx + 9} ${cy + 3} ${cx + 11} ${cy + 13} C${cx + 4} ${cy + 8} ${cx - 4} ${cy + 8} ${cx - 11} ${cy + 13} Z`;
        out += `<g><rect x="${x}" y="${y}" width="64" height="44" fill="${bgs[(i * 3 + row) % bgs.length]}"/>` +
          `<path d="M${cx - 21} ${y + 47} C${cx - 20} ${y + 38} ${cx - 13} ${y + 33} ${cx - 6} ${y + 31} H${cx + 6} C${cx + 13} ${y + 33} ${cx + 20} ${y + 38} ${cx + 21} ${y + 47} Z" fill="${shirt}" stroke="#5e4a3d" stroke-opacity=".35"/>` +
          `<circle cx="${cx - 13.5}" cy="${cy + 21}" r="3.2" fill="${skin}" stroke="#6e513f" stroke-opacity=".35"/><circle cx="${cx + 13.5}" cy="${cy + 21}" r="3.2" fill="${skin}" stroke="#6e513f" stroke-opacity=".35"/>` +
          `<ellipse cx="${cx}" cy="${cy + 19}" rx="13.5" ry="16" fill="${skin}" stroke="#6e513f" stroke-opacity=".35"/>` +
          `<path d="${hairPath}" fill="${hair}"/>` +
          `<circle cx="${cx - 4.8}" cy="${cy + 20}" r="1.7" fill="#3a2a22"/><circle cx="${cx + 4.8}" cy="${cy + 20}" r="1.7" fill="#3a2a22"/>` +
          `<path d="M${cx} ${cy + 23} q-1.4 2.2 0 3.2" fill="none" stroke="#8b5a44" stroke-width="1.2" stroke-linecap="round"/>` +
          `<path d="M${cx - 4.5} ${cy + 29} Q${cx} ${cy + 33.5} ${cx + 4.5} ${cy + 29}" fill="none" stroke="#8b4d3d" stroke-width="1.6" stroke-linecap="round"/></g>`;
      }
    }
    return out;
  }
  const artwork = {
    disc: `<defs>
      <radialGradient id="wiiDiscBg" cx=".5" cy=".3" r=".85"><stop stop-color="#fff"/><stop offset=".62" stop-color="#f6f8f9"/><stop offset="1" stop-color="#e5ebee"/></radialGradient>
      <radialGradient id="wiiDiscFace" cx=".38" cy=".32" r=".75"><stop stop-color="#fbfcfc"/><stop offset=".5" stop-color="#dfe4e7"/><stop offset="1" stop-color="#b7c1c7"/></radialGradient>
      <filter id="wiiDiscShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#667b88" flood-opacity=".35"/></filter>
    </defs>
    <rect width="320" height="184" fill="url(#wiiDiscBg)"/>
    <g filter="url(#wiiDiscShadow)">
      <circle cx="160" cy="84" r="50" fill="url(#wiiDiscFace)" stroke="#aebac1" stroke-width="2"/>
      <path d="M160 84V34a50 50 0 0 0-50 50Z" fill="#a8b4bb" opacity=".55"/>
      <path d="M160 84h50a50 50 0 0 0-50-50Z" fill="#fff" opacity=".55"/>
      <path d="M160 84v50a50 50 0 0 0 50-50Z" fill="#f4f7f8" opacity=".65"/>
      <path d="M160 84h-50a50 50 0 0 0 50 50Z" fill="#c2ccd1" opacity=".55"/>
      <circle cx="160" cy="84" r="48" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
      <circle cx="160" cy="84" r="34" fill="none" stroke="#f8fafb" stroke-opacity=".55" stroke-width="1.2"/>
      <circle cx="160" cy="84" r="21" fill="none" stroke="#fff" stroke-opacity=".45"/>
      <circle cx="160" cy="84" r="13" fill="#c4ced3" stroke="#a7b4bc" stroke-width="1.5"/>
      <circle cx="160" cy="84" r="6" fill="#f4f6f7"/>
      <path d="M130 58a44 44 0 0 1 42-15" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/>
    </g>`,
    mii: `<rect width="320" height="184" fill="#e8e1cf"/>
    ${miiCollage()}
    <rect width="320" height="184" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="4"/>`,
    photo: `<defs>
      <linearGradient id="wiiPhotoTop" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffb45b"/><stop offset=".48" stop-color="#ee8328"/><stop offset="1" stop-color="#cd5a12"/></linearGradient>
      <linearGradient id="wiiPhotoBg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b98c57"/><stop offset="1" stop-color="#6d4b2e"/></linearGradient>
      <linearGradient id="wiiPhotoSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#49a8ec"/><stop offset="1" stop-color="#1261ae"/></linearGradient>
      <linearGradient id="wiiPhotoGrass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8bc34c"/><stop offset="1" stop-color="#387326"/></linearGradient>
      <radialGradient id="wiiSunflower" cx=".35" cy=".3" r=".8"><stop stop-color="#ffe46b"/><stop offset=".6" stop-color="#f5b81d"/><stop offset="1" stop-color="#c67d11"/></radialGradient>
      <filter id="wiiPhotoShadow" x="-25%" y="-25%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#3b2614" flood-opacity=".45"/></filter>
    </defs>
    <rect width="320" height="184" fill="url(#wiiPhotoBg)"/>
    <rect width="320" height="58" fill="url(#wiiPhotoTop)"/>
    <path d="M0 2h320" stroke="#ffe0af" stroke-width="3" opacity=".7"/>
    <path d="M0 57h320" stroke="#aa450b" stroke-width="2" opacity=".6"/>
    <g transform="rotate(-8 68 116)" filter="url(#wiiPhotoShadow)">
      <rect x="22" y="76" width="96" height="78" rx="3" fill="#fbfbf8"/>
      <rect x="28" y="82" width="84" height="58" fill="url(#wiiPhotoSky)"/>
      <circle cx="51" cy="99" r="11" fill="#d9f1ff" opacity=".8"/><circle cx="59" cy="96" r="8" fill="#eefaff" opacity=".8"/>
      <path d="M28 140 55 110 71 124 86 107 112 137V140Z" fill="#17609f"/>
    </g>
    <g transform="rotate(-5 166 108)" filter="url(#wiiPhotoShadow)">
      <rect x="112" y="65" width="108" height="88" rx="3" fill="#fffdf8"/>
      <rect x="119" y="72" width="94" height="62" fill="url(#wiiPhotoGrass)"/>
      <path d="M119 118q22-16 44-4 26-18 50 2v18h-94Z" fill="#2f6e25" opacity=".8"/>
      <g transform="translate(163 100)">
        <g fill="#e84e2b"><ellipse rx="5.5" ry="12" transform="rotate(0)"/><ellipse rx="5.5" ry="12" transform="rotate(45)"/><ellipse rx="5.5" ry="12" transform="rotate(90)"/><ellipse rx="5.5" ry="12" transform="rotate(135)"/></g>
        <circle r="7" fill="#f6c244"/><circle r="3" fill="#a64a1d"/>
      </g>
    </g>
    <g transform="rotate(7 262 118)" filter="url(#wiiPhotoShadow)">
      <rect x="218" y="78" width="90" height="84" rx="3" fill="#fffdf7"/>
      <rect x="224" y="84" width="78" height="63" fill="#35591f"/>
      <path d="M224 135q20-29 38-9 18-18 40 7v14h-78Z" fill="#1f3e14" opacity=".8"/>
      <g transform="translate(263 114)">
        <g fill="url(#wiiSunflower)"><ellipse rx="7" ry="17" transform="rotate(0)"/><ellipse rx="7" ry="17" transform="rotate(45)"/><ellipse rx="7" ry="17" transform="rotate(90)"/><ellipse rx="7" ry="17" transform="rotate(135)"/></g>
        <circle r="11" fill="#8a4a1f"/><circle r="6" fill="#5d2f14"/>
      </g>
    </g>`,
    shop: `<defs>
      <radialGradient id="wiiShopBg" cx=".5" cy=".4" r=".72"><stop stop-color="#fff"/><stop offset=".62" stop-color="#f4fafd"/><stop offset="1" stop-color="#dcecf5"/></radialGradient>
      <linearGradient id="wiiShopBag" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#65dbff"/><stop offset=".45" stop-color="#1fb4ef"/><stop offset="1" stop-color="#087ebf"/></linearGradient>
      <linearGradient id="wiiShopSide" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#22a9e4"/><stop offset="1" stop-color="#086da8"/></linearGradient>
      <radialGradient id="wiiShopHalo"><stop stop-color="#a9e6ff" stop-opacity=".62"/><stop offset="1" stop-color="#a9e6ff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="320" height="184" fill="url(#wiiShopBg)"/>
    <ellipse cx="160" cy="88" rx="96" ry="72" fill="url(#wiiShopHalo)"/>
    <ellipse cx="160" cy="140" rx="50" ry="6" fill="#718fa2" opacity=".3"/>
    <path d="M177 70c0-26 30-26 30 0" fill="none" stroke="#168bc2" stroke-width="6" stroke-linecap="round"/>
    <path d="M140 77c0-33 32-33 32 0" fill="none" stroke="#38bcea" stroke-width="6" stroke-linecap="round"/>
    <path d="M130 76h55l6 59q0 5-5 5h-57q-5 0-5-5Z" fill="url(#wiiShopBag)" stroke="#0a77b1" stroke-width="2"/>
    <path d="m185 76 22 7 5 49q0 5-6 6l-15 2Z" fill="url(#wiiShopSide)" stroke="#0a6ca2" stroke-width="2"/>
    <path d="M138 83v47" stroke="#fff" stroke-opacity=".38" stroke-width="5" stroke-linecap="round"/>
    <rect x="145" y="94" width="27" height="27" rx="5" fill="#fff" fill-opacity=".93"/>
    <path d="M158.5 100v15M151 107.5h15" stroke="#1697d0" stroke-width="4.5" stroke-linecap="round"/>`,
    forecast: `<defs>
      <linearGradient id="wiiForecastBg" x1="0" y1="0" x2="1" y2=".25"><stop stop-color="#35b3f2"/><stop offset=".35" stop-color="#0f7fdb"/><stop offset=".7" stop-color="#0a3fa6"/><stop offset="1" stop-color="#061c74"/></linearGradient>
      <radialGradient id="wiiForecastGlow" cx=".2" cy=".1" r=".85"><stop stop-color="#8be0ff" stop-opacity=".62"/><stop offset="1" stop-color="#8be0ff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="320" height="184" fill="url(#wiiForecastBg)"/>
    <rect width="320" height="184" fill="url(#wiiForecastGlow)"/>
    <path d="M0 0h320v38C250 60 150 32 0 74Z" fill="#fff" opacity=".12"/>
    <g fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2">
      <ellipse cx="260" cy="138" rx="80" ry="48"/><ellipse cx="260" cy="138" rx="48" ry="48"/><path d="M180 138h140M260 90v96"/>
    </g>`,
    news: `<defs>
      <linearGradient id="wiiNewsBg" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#45b649"/><stop offset=".35" stop-color="#20912a"/><stop offset=".72" stop-color="#0f6a1d"/><stop offset="1" stop-color="#063f11"/></linearGradient>
      <radialGradient id="wiiNewsGlow" cx=".2" cy=".1" r=".85"><stop stop-color="#a6ed9e" stop-opacity=".5"/><stop offset="1" stop-color="#a6ed9e" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="320" height="184" fill="url(#wiiNewsBg)"/>
    <rect width="320" height="184" fill="url(#wiiNewsGlow)"/>
    <path d="M0 0h320v42C225 68 115 26 0 86Z" fill="#fff" opacity=".1"/>
    <g transform="translate(252 146)" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="4" stroke-linejoin="round">
      <path d="M0-28 26-14 0 0-26-14Z"/><path d="M-26-14V14L0 28 26 14V-14"/><path d="M0 0v28"/>
    </g>`
  };
  const art = (name) => `<svg viewBox="0 0 320 184" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${artwork[name] || artwork.disc}</svg>`;
  const theme = document.createElement("button");
  theme.type = "button";
  theme.className = "sty-card";
  theme.dataset.style = "wii";
  theme.setAttribute("role", "radio");
  theme.setAttribute("aria-checked", String(active()));
  theme.innerHTML = `<span class="sty-prev"><img src="assets/wii-preview.svg" width="480" height="300" alt="" loading="lazy"></span><span class="sty-name">Wii</span><span class="sty-desc sty-link" data-ext="https://critlauncher.xyz" role="link" tabindex="0">Crit Launcher</span><span class="sty-check">${icon("check", 13)}</span>`;
  document.querySelector("#style-seg").append(theme);

  document.querySelector("#topbar-history").insertAdjacentHTML("afterbegin", '<button type="button" class="wii-back" data-wii-go="home" aria-label="Back to Wii Menu">Wii Menu</button>');
  document.querySelector("#page-home").insertAdjacentHTML("afterbegin", `
    <div id="wii-home">
      <section class="wii-board" aria-labelledby="wii-heading">
        <div class="wii-board-heading"><h1 id="wii-heading">Instances</h1><span>Crit Launcher</span></div>
        <div class="wii-channel-area">
          <button type="button" class="wii-page-arrow previous" id="wii-previous" aria-label="Previous channels">${icon("chevron-left", 32)}</button>
          <div class="wii-channels" id="wii-channels" aria-label="Launcher channels"></div>
          <button type="button" class="wii-page-arrow next" id="wii-next" aria-label="Next channels">${icon("chevron-right", 32)}</button>
        </div>
        <div class="wii-board-footer"><span id="wii-channel-hint">Choose a channel</span><span id="wii-page-label" aria-live="polite"></span></div>
      </section>
      <footer class="wii-dock">
        <svg class="wii-dock-shape" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="wiiDockBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#f8f9fa"/><stop offset=".16" stop-color="#e9ebee"/><stop offset=".55" stop-color="#d7dade"/><stop offset="1" stop-color="#c5c9d0"/>
            </linearGradient>
            <linearGradient id="wiiDockLine" x1="0" y1="0" x2="1" y2="0">
              <stop stop-color="#9abcc9"/><stop offset=".2" stop-color="#58aac8"/><stop offset=".5" stop-color="#3d9bc0"/><stop offset=".8" stop-color="#58aac8"/><stop offset="1" stop-color="#9abcc9"/>
            </linearGradient>
            <linearGradient id="wiiDockGloss" x1="0" y1="0" x2="0" y2="1">
              <stop stop-color="#fff" stop-opacity=".7"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
            </linearGradient>
            <path id="wiiDockCurve" d="M0 0 H188 C248 0 250 78 318 78 H682 C750 78 752 0 812 0 H1000"/>
            <path id="wiiDockBodyPath" d="M0 0 H188 C248 0 250 78 318 78 H682 C750 78 752 0 812 0 H1000 V200 H0 Z"/>
          </defs>
          <use href="#wiiDockBodyPath" fill="url(#wiiDockBody)"/>
          <use href="#wiiDockBodyPath" fill="url(#wiiDockGloss)"/>
          <use href="#wiiDockCurve" fill="none" stroke="#f2fafc" stroke-width="9" opacity=".9"/>
          <use href="#wiiDockCurve" fill="none" stroke="url(#wiiDockLine)" stroke-width="4"/>
          <use href="#wiiDockCurve" fill="none" stroke="#fff" stroke-width="2" opacity=".65" transform="translate(0 8)"/>
        </svg>
        <div class="wii-dock-side left"><button type="button" class="wii-round wii-menu-button" data-wii-go="settings" aria-label="Settings" title="Settings"><span class="wii-logo" aria-hidden="true">Wii</span></button><button type="button" class="wii-sd" data-wii-go="import" aria-label="Import instances" title="Import instances"><svg viewBox="0 0 30 38" width="26" height="32" aria-hidden="true"><rect x="7" y="2" width="17" height="30" rx="2" fill="#fbfcfc" stroke="#7d8b93" stroke-width="1.6"/><path d="M11 3h9l3 5H10Z" fill="#c9d2d7" stroke="#7d8b93" stroke-width="1.4"/><rect x="9.5" y="13" width="12" height="15" rx="1" fill="#fff" stroke="#a6b3ba"/><path d="M12 17h7M12 20h7M12 23h4" stroke="#b7c3ca" stroke-width="1.2"/><rect x="5" y="30" width="21" height="6" rx="2" fill="#a9b4ba" stroke="#7d8b93" stroke-width="1.4"/></svg></button></div>
        <div class="wii-clock"><div class="wii-clock-time"><time id="wii-time"></time><span id="wii-ampm" aria-hidden="true"></span></div><time id="wii-date"></time></div>
        <div class="wii-dock-side right"><button type="button" class="wii-round wii-mail" data-wii-action="activity" aria-label="Downloads and activity" title="Downloads and activity"><svg viewBox="0 0 48 34" width="34" height="24" aria-hidden="true"><rect x="2" y="2" width="44" height="30" rx="3" fill="#fbfdfd" stroke="#7b8d99" stroke-width="2"/><path d="m3 4 21 16L45 4M3 30l15-13m27 13L30 17" fill="none" stroke="#7b8d99" stroke-width="2"/></svg><span id="wii-download-count" hidden></span></button></div>
      </footer>
    </div>`);

  function channels() {
    const tools = [
      { action: "play", label: "Disc Channel", art: "disc", className: "disc", detail: STATE.active_instance ? STATE.active_instance.name : "Choose an instance" },
      { go: "skins", label: "Skins Channel", art: "mii", className: "mii", detail: "Skins and capes" },
      { go: "screenshots", label: "Photo Channel", art: "photo", className: "photos", detail: "Your screenshots" },
      { go: "addons", label: "Addons Channel", art: "shop", className: "shop", detail: "Mods and modpacks" },
      { go: "servers", label: "Servers Channel", art: "forecast", className: "forecast", detail: "Multiplayer servers" },
      { go: "instances", label: "Instances", art: "news", className: "library", detail: "Your game library" }
    ];
    return [...tools, ...(STATE.instances || []).map((instance) => ({ instance, label: instance.name })) , { action: "create", label: "Add instance", detail: "Create a new game", className: "create" }];
  }

  function channel(item) {
    const inst = item.instance;
    const running = inst && (STATE.running || []).includes(inst.name);
    const installing = inst && (STATE.installing || []).includes(inst.name);
    const detail = inst ? running ? "Running" : installing ? "Installing…" : `${loaderLabel(inst)} · ${inst.version || "Minecraft"}` : item.detail;
    const action = inst ? `data-wii-instance="${esc(inst.name)}"` : item.go ? `data-wii-go="${item.go}"` : `data-wii-action="${item.action}"`;
    const graphic = inst ? `<span class="wii-instance-art">${icon(instanceIconKey(inst), 52)}</span>` : item.action === "create" ? `<span class="wii-create-art">+</span>` : art(item.art);
    const classes = ["wii-channel", item.className || "", inst ? "instance" : "", item.action === "create" ? "create" : "", inst && STATE.active_instance?.name === inst.name ? "selected" : ""].filter(Boolean).join(" ");
    return `<button type="button" class="${classes}" ${action} aria-label="${esc(item.label)}, ${esc(detail)}" title="${esc(item.label)} — ${esc(detail)}"><span class="wii-channel-picture">${graphic}</span><span class="wii-channel-title">${esc(item.label)}</span><span class="wii-channel-detail">${esc(detail)}</span></button>`;
  }

  function clock() {
    const now = new Date();
    const time = document.querySelector("#wii-time");
    const ampm = document.querySelector("#wii-ampm");
    const date = document.querySelector("#wii-date");
    const hours = now.getHours();
    const display = String(hours % 12 || 12) + ":" + String(now.getMinutes()).padStart(2, "0");
    time.textContent = display;
    time.dateTime = now.toISOString();
    ampm.textContent = hours < 12 ? "AM" : "PM";
    const weekday = now.toLocaleDateString([], { weekday: "short" });
    date.textContent = `${weekday} ${now.getMonth() + 1}/${now.getDate()}`;
    date.dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  function render(force = false) {
    if (!active()) return;
    const items = channels();
    const pages = Math.max(1, Math.ceil(items.length / 12));
    Wii.page = Math.min(Wii.page, pages - 1);
    const key = JSON.stringify([Wii.page, STATE.instances, STATE.active_instance, STATE.running, STATE.installing]);
    if (force || key !== Wii.key) {
      Wii.key = key;
      const shown = items.slice(Wii.page * 12, (Wii.page + 1) * 12);
      document.querySelector("#wii-channels").innerHTML = shown.map(channel).join("") + Array.from({ length: 12 - shown.length }, () => '<div class="wii-empty-channel" aria-hidden="true"></div>').join("");
      document.querySelector("#wii-previous").disabled = Wii.page === 0;
      document.querySelector("#wii-next").disabled = Wii.page === pages - 1;
      document.querySelector("#wii-page-label").textContent = `${Wii.page + 1} / ${pages}`;
      document.querySelector("#wii-channel-hint").textContent = (STATE.instances || []).length ? "Choose a channel" : "Add an instance to start playing";
    }
    const count = (STATE.installing || []).length;
    const badge = document.querySelector("#wii-download-count");
    badge.hidden = !count;
    badge.textContent = String(count);
  }

  function sync() {
    if (active()) {
      clock();
      if (!Wii.clock) Wii.clock = setInterval(clock, 1000);
      render();
    } else {
      clearInterval(Wii.clock);
      Wii.clock = null;
    }
  }

  async function selectInstance(inst) {
    const result = await callApi("set_active_instance", inst.name);
    if (!result?.success) { toast(result?.error || "Couldn't select this instance. Try again.", "error"); return false; }
    STATE.active_instance = (STATE.instances || []).find((item) => item.name === inst.name) || inst;
    renderAll();
    return true;
  }

  const modal = document.querySelector("#modal");
  const overlay = document.querySelector("#modal-overlay");
  function openDialog(initialFocus) {
    Wii.dialog = { opener: document.activeElement, label: modal.getAttribute("aria-labelledby") };
    modal.setAttribute("aria-labelledby", "wii-dialog-title");
    openModal();
    document.querySelector(initialFocus).focus();
  }
  new MutationObserver(() => {
    if (!Wii.dialog || overlay.classList.contains("open")) return;
    const { opener, label } = Wii.dialog;
    Wii.dialog = null;
    if (label) modal.setAttribute("aria-labelledby", label);
    else modal.removeAttribute("aria-labelledby");
    if (active() && currentPage === "home") {
      (opener?.isConnected ? opener : document.querySelector("#wii-channels button"))?.focus();
    }
  }).observe(overlay, { attributes: true, attributeFilter: ["class"] });
  modal.addEventListener("keydown", (event) => {
    if (!Wii.dialog || event.key !== "Tab") return;
    const controls = [...modal.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]')].filter((element) => element.getClientRects().length);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  function openChannel(inst) {
    modalHit = null;
    const running = inst && (STATE.running || []).includes(inst.name);
    const installing = inst && (STATE.installing || []).includes(inst.name);
    document.querySelector("#modal-body").innerHTML = `<div class="wii-channel-preview">${art("disc")}<h2 id="wii-dialog-title">${esc(inst ? inst.name : "Disc Channel")}</h2><p>${inst ? esc(`${loaderLabel(inst)} · ${inst.version || "Minecraft"}`) : "Create an instance to start playing."}</p></div><div class="wii-channel-actions"><button type="button" class="btn" id="wii-channel-back">Wii Menu</button>${inst ? `<button type="button" class="btn" id="wii-channel-manage">Manage</button><button type="button" class="btn primary" id="wii-channel-start"${running || installing ? " disabled" : ""}>${running ? "Running" : installing ? "Installing…" : "Start"}</button>` : '<button type="button" class="btn primary" id="wii-channel-create">Create instance</button>'}</div>`;
    document.querySelector("#wii-channel-back").addEventListener("click", closeModal);
    document.querySelector("#wii-channel-create")?.addEventListener("click", () => { closeModal(); navigateTo("instances"); showAddView(); });
    document.querySelector("#wii-channel-manage")?.addEventListener("click", async (event) => {
      event.currentTarget.disabled = true;
      if (await selectInstance(inst)) { closeModal(); navigateTo("instances"); }
      else if (event.target.isConnected) event.target.disabled = false;
    });
    document.querySelector("#wii-channel-start")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      button.textContent = "Starting…";
      if (await selectInstance(inst)) { closeModal(); launchInstance(inst.name); }
      else if (button.isConnected) { button.disabled = false; button.textContent = "Start"; }
    });
    openDialog("#wii-channel-back");
  }

  function activity() {
    modalHit = null;
    const installing = STATE.installing || [];
    const running = STATE.running || [];
    document.querySelector("#modal-body").innerHTML = `<h2 id="wii-dialog-title">Downloads and activity</h2><p class="m-desc">${installing.length ? installing.map((name) => `${esc(name)}: installing`).join("<br>") : "No downloads in progress."}</p>${PROGRESS ? `<p class="m-desc">${esc(PROGRESS.current || PROGRESS.title || "Working")} · ${Math.round(Number(PROGRESS.percent) || 0)}%</p>` : ""}<h3>Running instances</h3><p class="m-desc">${running.length ? running.map(esc).join(", ") : "No instances are running."}</p>`;
    openDialog("#modal-close");
  }

  for (const [id, direction] of [["#wii-previous", -1], ["#wii-next", 1]]) document.querySelector(id).addEventListener("click", () => { Wii.page += direction; render(true); document.querySelector("#wii-channels button")?.focus(); });
  document.querySelector("#wii-channels").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    const items = [...event.currentTarget.querySelectorAll("button")];
    const current = items.indexOf(document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    const columns = getComputedStyle(event.currentTarget).gridTemplateColumns.split(" ").length;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
    items[Math.max(0, Math.min(items.length - 1, current + step))].focus();
  });
  document.addEventListener("click", (event) => {
    if (!active()) return;
    const target = event.target.closest("[data-wii-go], [data-wii-action], [data-wii-instance]");
    if (!target) return;
    if (target.dataset.wiiGo) {
      if (target.dataset.wiiGo === "settings") openSettings();
      else navigateTo(target.dataset.wiiGo);
      return;
    }
    if (target.dataset.wiiInstance) { const inst = (STATE.instances || []).find((item) => item.name === target.dataset.wiiInstance); if (inst) openChannel(inst); return; }
    if (target.dataset.wiiAction === "play") openChannel(STATE.active_instance);
    else if (target.dataset.wiiAction === "create") { navigateTo("instances"); showAddView(); }
    else if (target.dataset.wiiAction === "activity") activity();
  });
  window.CritWii = { sync, render };
  sync();
})();
