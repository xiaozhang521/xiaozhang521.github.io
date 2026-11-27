(() => {
  "use strict";

  const tools = document.querySelector("#publication-tools");
  const publications = [...document.querySelectorAll(".publication")];
  const search = document.querySelector("#publication-search");
  const count = document.querySelector("#publication-count");
  const empty = document.querySelector("#publication-empty");
  const buttons = [...document.querySelectorAll("[data-filter]")];
  let activeFilter = "all";

  const normalize = (value) => value.normalize("NFKC").toLowerCase().replace(/[–—−]/g, "-");
  const searchIndex = new Map(
    publications.map((publication) => [publication, normalize(publication.textContent)])
  );

  function updatePublications() {
    const words = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    let accepted = 0;
    let review = 0;

    for (const publication of publications) {
      const { year, status } = publication.dataset;
      const matchesFilter = activeFilter === "all"
        || (activeFilter === "review" && status === "review")
        || (activeFilter === "earlier" && /^\d{4}$/.test(year) && Number(year) <= 2024)
        || year === activeFilter;
      const matchesSearch = words.every((word) => searchIndex.get(publication).includes(word));
      const isVisible = matchesFilter && matchesSearch;
      publication.hidden = !isVisible;

      if (isVisible) {
        visible += 1;
        if (status === "accepted") accepted += 1;
        else review += 1;
      }
    }

    const total = `${visible} ${visible === 1 ? "publication" : "publications"}`;
    count.textContent = `${total}${visible === publications.length ? "" : ` of ${publications.length}`} · ${accepted} accepted · ${review} under review`;
    empty.hidden = visible !== 0;
  }

  if (tools && search && count && empty) {
    tools.hidden = false;
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        buttons.forEach((filter) => {
          filter.setAttribute("aria-pressed", String(filter === button));
        });
        updatePublications();
      });
    });
    search.addEventListener("input", updatePublications);
    updatePublications();
  }

  const copyright = document.querySelector("#copyright-year");
  if (copyright) copyright.textContent = new Date().getFullYear();
})();
