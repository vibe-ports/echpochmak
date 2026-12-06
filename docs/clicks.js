(() => {
  const preview = document.currentScript.dataset.preview;
  if (!preview || navigator.webdriver || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;

  // Only flags leave the browser. The stored list contains the buttons already used in this preview.
  const key = "echpochmak.downloads." + preview;
  function firstClicks(names) {
    try {
      const seen = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
      const flags = names.map(name => seen.has(name) ? "repeat" : "first");
      for (const name of names) seen.add(name);
      localStorage.setItem(key, JSON.stringify([...seen]));
      return flags;
    } catch {
      return names.map(() => "unknown");
    }
  }

  function record(event) {
    if (!event.isTrusted || document.visibilityState !== "visible") return;
    if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const link = event.target.closest?.("a[data-download-event]");
    if (!link) return;
    const action = link.dataset.downloadEvent;
    const names = link.hasAttribute("download") ? [action, "any-installer"] : [action];
    const [first, anyInstaller] = firstClicks(names);
    const headers = {"X-Preview": preview, "X-Download-Event": action, "X-First-Click": first};
    if (anyInstaller) headers["X-First-Installer"] = anyInstaller;
    fetch("/api/click", {method: "POST", headers, mode: "same-origin", credentials: "omit",
      referrerPolicy: "strict-origin", keepalive: true}).catch(() => {});
  }

  document.addEventListener("click", record, true);
  document.addEventListener("auxclick", record, true);
})();
