// Shared by the portfolio, Skills and Charts. Resolve the theme before paint.
(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  const modes = ["dark", "light", "auto"];
  let mode = "dark";
  function read() {
    try {
      const value = localStorage.getItem("theme") || localStorage.getItem("chart-theme");
      if (modes.includes(value)) mode = value;
    } catch {}
  }
  function apply() {
    const dark = mode === "auto" ? system.matches : mode === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const button = document.getElementById("brand-theme");
    if (!button) return;
    button.textContent = "SYS:" + mode;
    button.setAttribute("aria-label", "Theme " + mode + ". Switch to " + next());
  }
  function next() {
    return modes[(modes.indexOf(mode) + 1) % modes.length];
  }
  function refresh() {
    read();
    apply();
  }
  refresh();
  addEventListener("DOMContentLoaded", () => {
    apply();
    document.getElementById("brand-theme").onclick = () => {
      mode = next();
      try { localStorage.setItem("theme", mode); } catch {}
      apply();
    };
  });
  addEventListener("pageshow", refresh);
  addEventListener("storage", refresh);
  system.addEventListener("change", apply);
})();
