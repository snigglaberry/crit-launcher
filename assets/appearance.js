(() => {
  "use strict";
  const track = document.querySelector("#style-seg");
  const previous = document.querySelector("#theme-prev");
  const next = document.querySelector("#theme-next");
  const apply = document.querySelector("#theme-apply");
  const buttons = [...track.querySelectorAll("button[data-style]")];
  const reduced = () => document.documentElement.dataset.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const descriptions = {
    default: ["The original Crit layout, with a sidebar and your instances up front.", "Custom accent · Light, dark and OLED"],
    minecraft: ["Minecraft's main-menu buttons, block lettering and panorama background.", "Original Minecraft palette"],
    microsoft: ["A light navigation rail, Minecraft artwork and a green play button.", "Original theme palette"],
    modrinth: ["A compact library with instance cards and addon browsing.", "Original green accent · Light, dark and OLED"],
    fastclient: ["A dark layout with orange accents and compact instance panels.", "Original dark palette"],
    sklauncher: ["A dark three-panel layout with a vertical navigation rail.", "Original dark palette"],
    leather: ["A slim navigation rail with a full-width background and launch controls.", "Custom accent · Dark palette"],
    fallout: ["A green CRT interface with sharp edges and a text-first home screen.", "Original green palette"],
    roblox: ["A top navigation bar with a horizontal row of your instances.", "Custom accent · Light, dark and OLED"],
    wii: ["A channel grid, silver frames and the Wii Menu's curved blue dock.", "Original light palette"]
  };

  const stage = document.createElement("div");
  stage.className = "theme-gallery-stage";
  track.before(stage);
  stage.append(track, document.querySelector(".theme-gallery-controls"));
  track.setAttribute("role", "group");
  track.setAttribute("aria-label", "Theme previews. Use the arrow keys to browse.");

  const dots = document.querySelector("#theme-dots");
  dots.removeAttribute("role");
  dots.removeAttribute("aria-label");
  dots.setAttribute("aria-hidden", "true");
  for (const button of buttons) {
    const shell = document.createElement("div");
    shell.className = "sty-card-shell";
    button.before(shell);
    shell.append(button);
    const name = button.querySelector(".sty-name").textContent;
    const oldLink = button.querySelector(".sty-link");
    if (oldLink) {
      const link = document.createElement("a");
      link.className = "sty-desc sty-link";
      link.href = oldLink.dataset.ext;
      link.dataset.ext = oldLink.dataset.ext;
      link.textContent = oldLink.textContent;
      link.setAttribute("aria-label", `${oldLink.textContent}, ${name} theme website`);
      shell.append(link);
      oldLink.remove();
    }
    button.removeAttribute("role");
    button.removeAttribute("aria-checked");
    button.setAttribute("aria-label", `Preview ${name} theme`);
    for (const image of button.querySelectorAll("img")) {
      image.width = 480;
      image.height = 300;
    }
    dots.append(document.createElement("span"));
  }

  const indexForStyle = () => Math.max(0, buttons.findIndex((button) => button.dataset.style === document.documentElement.dataset.style));
  let featured = indexForStyle();
  let lastStyle = document.documentElement.dataset.style;
  let wasOpen = false;
  let scrollTimer;
  let resizeFrame;
  const isOpen = () => document.querySelector("#settings-overlay").classList.contains("open") && document.querySelector("#st-pane-themes").classList.contains("on");

  function paint() {
    const selected = indexForStyle();
    buttons.forEach((button, index) => {
      const current = index === featured;
      button.classList.toggle("on", index === selected);
      button.setAttribute("aria-pressed", String(current));
      button.tabIndex = current ? 0 : -1;
      const shell = button.parentElement;
      shell.classList.toggle("is-featured", current);
      shell.classList.toggle("is-before", index < featured);
      shell.classList.toggle("is-after", index > featured);
      const link = shell.querySelector(".sty-link");
      if (link) link.tabIndex = current ? 0 : -1;
      dots.children[index].classList.toggle("on", current);
    });
    const button = buttons[featured];
    const name = button.querySelector(".sty-name").textContent;
    const [description, palette] = descriptions[button.dataset.style];
    document.querySelector("#theme-name").textContent = name;
    document.querySelector("#theme-description").textContent = description;
    document.querySelector("#theme-palette").textContent = palette;
    document.querySelector("#theme-current").textContent = featured === selected ? "Current theme" : "Preview";
    document.querySelector("#theme-position").textContent = `${String(featured + 1).padStart(2, "0")} / ${String(buttons.length).padStart(2, "0")}`;
    apply.disabled = featured === selected;
    apply.textContent = featured === selected ? "Applied" : "Apply theme";
    apply.setAttribute("aria-label", featured === selected ? `${name} theme is applied` : `Apply ${name} theme`);
    previous.disabled = featured === 0;
    next.disabled = featured === buttons.length - 1;
  }

  function center(behavior = "auto") {
    if (!track.clientWidth) return;
    const slide = buttons[featured].parentElement;
    track.scrollTo({ left: slide.offsetLeft + (slide.offsetWidth - track.clientWidth) / 2, behavior });
  }

  function preview(style, focus = false) {
    const index = buttons.findIndex((button) => button.dataset.style === style);
    if (index < 0) return;
    featured = index;
    paint();
    if (focus) buttons[featured].focus({ preventScroll: true });
    center(reduced() ? "auto" : "smooth");
  }

  function sync() {
    const style = document.documentElement.dataset.style;
    const open = isOpen();
    if (style !== lastStyle || (open && !wasOpen)) featured = indexForStyle();
    const reposition = style !== lastStyle || (open && !wasOpen);
    lastStyle = style;
    wasOpen = open;
    paint();
    if (reposition) requestAnimationFrame(() => center());
  }

  function layout() {
    if (!track.clientWidth) return;
    stage.style.setProperty("--theme-slide-width", `${Math.min(440, Math.round(track.clientWidth * .64))}px`);
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => center());
  }

  previous.addEventListener("click", () => preview(buttons[Math.max(0, featured - 1)].dataset.style));
  next.addEventListener("click", () => preview(buttons[Math.min(buttons.length - 1, featured + 1)].dataset.style));
  apply.addEventListener("click", () => {
    const style = buttons[featured].dataset.style;
    if (style !== document.documentElement.dataset.style) themeTransition(() => applyStyle(style, true));
  });
  track.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const middle = track.scrollLeft + track.clientWidth / 2;
      let nearest = featured;
      let distance = Infinity;
      buttons.forEach((button, index) => {
        const slide = button.parentElement;
        const delta = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
        if (delta < distance) { nearest = index; distance = delta; }
      });
      featured = nearest;
      paint();
    }, 160);
  }, { passive: true });
  track.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    const max = track.scrollWidth - track.clientWidth;
    if ((event.deltaY < 0 && track.scrollLeft <= 0) || (event.deltaY > 0 && track.scrollLeft >= max - 1)) return;
    event.preventDefault();
    track.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 24 : 1);
  }, { passive: false });
  track.addEventListener("keydown", (event) => {
    const button = event.target.closest("button[data-style]");
    if (!button || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = buttons.indexOf(button);
    const target = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : Math.max(0, Math.min(buttons.length - 1, index + (event.key === "ArrowRight" ? 1 : -1)));
    preview(buttons[target].dataset.style, true);
  });
  track.addEventListener("focusin", (event) => {
    const button = event.target.closest("button[data-style]");
    if (button && buttons.indexOf(button) !== featured) preview(button.dataset.style);
  });
  const observer = new MutationObserver(sync);
  observer.observe(document.querySelector("#settings-overlay"), { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.querySelector("#st-pane-themes"), { attributes: true, attributeFilter: ["class"] });
  new ResizeObserver(layout).observe(track);
  window.CritAppearance = { sync, preview };
  sync();
})();
