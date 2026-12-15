"use strict";
(() => {
  const dialog = document.querySelector("#map-dialog");
  if (!dialog || !dialog.showModal) return;
  const title = document.querySelector("#map-title");
  const viewport = document.querySelector("#map-viewport");
  const pic = document.querySelector("#map-image");
  const full = document.querySelector("#map-original");
  const zoom = document.querySelector("#map-zoom");
  const out = dialog.querySelector('[data-map-action="out"]');
  const into = dialog.querySelector('[data-map-action="in"]');
  const levels = [1, 1.5, 2, 3, 4, 6];
  let level = 0, mapWidth = 0, mapHeight = 0;
  function sizeMap(keepCenter = true) {
    if (!dialog.open || !mapWidth) return;
    const oldW = pic.offsetWidth, oldH = pic.offsetHeight;
    const x = oldW && oldW > viewport.clientWidth ? (viewport.scrollLeft + viewport.clientWidth / 2) / oldW : .5;
    const y = oldH && oldH > viewport.clientHeight ? (viewport.scrollTop + viewport.clientHeight / 2) / oldH : .5;
    const fit = Math.min(viewport.offsetWidth / mapWidth, viewport.offsetHeight / mapHeight, 1);
    const w = Math.floor(mapWidth * fit * levels[level]), h = Math.floor(mapHeight * fit * levels[level]);
    pic.style.width = w + "px";
    pic.style.height = h + "px";
    pic.style.marginLeft = Math.max(0, (viewport.clientWidth - w) / 2) + "px";
    pic.style.marginTop = Math.max(0, (viewport.clientHeight - h) / 2) + "px";
    viewport.scrollLeft = keepCenter ? x * w - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = keepCenter ? y * h - viewport.clientHeight / 2 : 0;
    const label = level === 0 ? "Fit" : Math.round(levels[level] * 100) + "%";
    if (zoom.value !== label) zoom.value = label;
    out.setAttribute("aria-disabled", String(level === 0));
    into.setAttribute("aria-disabled", String(level === levels.length - 1));
  }
  document.querySelectorAll("a[data-map]").forEach(card => card.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    level = 0;
    mapWidth = Number(card.dataset.width);
    mapHeight = Number(card.dataset.height);
    title.textContent = card.dataset.map;
    pic.alt = card.querySelector("img").alt;
    full.href = pic.src = card.href;
    dialog.showModal();
    sizeMap(false);
    dialog.querySelector("form button").focus({preventScroll:true});
  }));
  dialog.querySelectorAll("[data-map-action]").forEach(b => b.addEventListener("click", () => {
    const action = b.dataset.mapAction;
    level = action === "fit" ? 0 : Math.min(levels.length - 1, Math.max(0, level + (action === "in" ? 1 : -1)));
    sizeMap();
  }));
  window.addEventListener("resize", () => sizeMap());
})();
