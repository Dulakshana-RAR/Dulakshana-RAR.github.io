(() => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const toggleBtn = document.getElementById("theme-toggle");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function getEffectiveScheme() {
    if (meta.content === "dark" || meta.content === "light") {
      return meta.content;
    }
    return systemDark.matches ? "dark" : "light";
  }

  if (toggleBtn && meta) {
    toggleBtn.addEventListener("click", () => {
      const current = getEffectiveScheme();
      const target = current === "dark" ? "light" : "dark";
      const systemScheme = systemDark.matches ? "dark" : "light";

      try {
        if (target === systemScheme) {
          localStorage.removeItem("color-scheme");
          meta.content = "light dark";
        } else {
          localStorage.setItem("color-scheme", target);
          meta.content = target;
        }
      } catch (_) {
        meta.content = target === systemScheme ? "light dark" : target;
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === "color-scheme") {
        meta.content =
          event.newValue === "light" || event.newValue === "dark"
            ? event.newValue
            : "light dark";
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
