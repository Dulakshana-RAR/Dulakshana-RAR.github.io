(() => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const toggleBtn = document.getElementById("theme-toggle");

  function getEffectiveScheme() {
    return meta && meta.content === "light" ? "light" : "dark";
  }

  if (toggleBtn && meta) {
    toggleBtn.addEventListener("click", () => {
      const current = getEffectiveScheme();
      const target = current === "dark" ? "light" : "dark";

      meta.content = target;
      try {
        if (target === "dark") {
          localStorage.removeItem("color-scheme");
        } else {
          localStorage.setItem("color-scheme", "light");
        }
      } catch (_) {}
    });

    window.addEventListener("storage", (event) => {
      if (event.key === "color-scheme") {
        meta.content = event.newValue === "light" ? "light" : "dark";
      }
    });
  }

  // Project language filtering
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  const filterStatus = document.getElementById("filter-status");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.setAttribute("aria-pressed", String(b === btn));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const match = selected === "all" || card.dataset.lang === selected;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (filterStatus) {
        filterStatus.textContent = `Showing ${visibleCount} ${selected === "all" ? "" : selected + " "}project${visibleCount === 1 ? "" : "s"}.`;
      }
    });
  });

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
