const $ = (selector) => document.querySelector(selector);
const theme = $("#theme");
function setTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.textContent = "SYS:" + value.toUpperCase();
}
try {
  setTheme(localStorage.getItem("chart-theme") === "light" ? "light" : "dark");
} catch {}
theme.onclick = () => {
  setTheme(
    document.documentElement.dataset.theme === "dark" ? "light" : "dark",
  );
  try {
    localStorage.setItem("chart-theme", document.documentElement.dataset.theme);
  } catch {}
};
for (const button of document.querySelectorAll(".terminal button")) {
  let timer;
  button.onclick = async () => {
    const command = button.previousElementSibling.textContent;
    try {
      await navigator.clipboard.writeText(command);
      button.textContent = "Copied!";
      clearTimeout(timer);
      timer = setTimeout(() => (button.textContent = "Copy"), 1600);
    } catch {
      window.prompt("Copy this command", command);
    }
  };
}
const dialog = $("dialog"),
  versions = $("#versions"),
  search = $("#search");
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  const rect = dialog.getBoundingClientRect();
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  )
    dialog.close();
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !dialog.open &&
    e.target !== search &&
    !e.metaKey &&
    !e.ctrlKey
  ) {
    e.preventDefault();
    search.focus();
  }
});
function inspect(name, releases, selected) {
  $("#title").textContent = name;
  versions.replaceChildren(
    ...releases.map((r) => new Option(r.version, r.version)),
  );
  versions.value = selected.version;
  versions.onchange = () => {
    const r = releases[versions.selectedIndex];
    $("#summary").textContent = r.description || "";
    $("#command").textContent =
      "helm install " + name + " johnbuhay/" + name + " --version " + r.version;
    $("#archive").href = r.urls[0];
    const details = $("dl");
    details.replaceChildren();
    for (const [label, value] of Object.entries({
      "App version": r.appVersion,
      Type: r.type || "application",
      Created: r.created,
      Keywords: r.keywords?.join(", "),
      "SHA-256": r.digest,
    })) {
      if (!value) continue;
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value;
      details.append(dt, dd);
    }
  };
  versions.onchange();
  dialog.showModal();
}
function directory(entries) {
  const charts = Object.entries(entries);
  let filter = "All";
  const type = (r) => r.type || "application";
  function render() {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    const results = $("#results");
    results.replaceChildren();
    let total = 0;
    for (const [name, releases] of charts) {
      const r = releases.find((r) => {
        const text = [
          name,
          r.description,
          r.version,
          r.appVersion,
          type(r),
          ...(r.keywords || []),
        ]
          .join(" ")
          .toLowerCase();
        return (
          (filter === "All" || type(r) === filter) &&
          terms.every((t) => text.includes(t))
        );
      });
      if (!r) continue;
      total += releases.length;
      const row = $("#row").content.cloneNode(true);
      row.querySelector(".name").textContent = name;
      row.querySelector("p").textContent = r.description || "";
      row.querySelector(".version").textContent = r.version;
      row
        .querySelectorAll("button")
        .forEach(
          (button) => (button.onclick = () => inspect(name, releases, r)),
        );
      results.append(row);
    }
    const count = results.childElementCount;
    $("#stats").textContent =
      count +
      " chart" +
      (count === 1 ? "" : "s") +
      " / " +
      total +
      " release" +
      (total === 1 ? "" : "s");
    if (!count)
      results.textContent = "No charts found. Try another search or filter.";
  }
  for (const value of [
    "All",
    ...new Set(charts.flatMap(([, rs]) => rs.map(type))),
  ]) {
    const button = document.createElement("button");
    button.textContent = value;
    button.setAttribute("aria-pressed", String(value === filter));
    button.onclick = () => {
      $("#filters [aria-pressed=true]").setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      filter = value;
      render();
    };
    $("#filters").append(button);
  }
  search.oninput = render;
  render();
}
fetch("./charts.json")
  .then((response) => {
    if (!response.ok) throw Error(response.statusText);
    return response.json();
  })
  .then(directory)
  .catch(
    () =>
      ($("#stats").textContent = "Catalog unavailable. See index.yaml below."),
  );
