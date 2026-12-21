(function () {
  "use strict";

  // Helper for slideDown
  const slideDown = (element, duration = 300) => {
    element.style.removeProperty('display');
    let display = window.getComputedStyle(element).display;
    if (display === 'none') display = 'block';
    element.style.display = display;
    let height = element.offsetHeight;
    element.style.overflow = 'hidden';
    element.style.height = 0;
    element.style.paddingTop = 0;
    element.style.paddingBottom = 0;
    element.style.marginTop = 0;
    element.style.marginBottom = 0;
    element.offsetHeight; // trigger reflow
    element.style.boxSizing = 'border-box';
    element.style.transitionProperty = "height, margin, padding";
    element.style.transitionDuration = duration + 'ms';
    element.style.height = height + 'px';
    element.style.removeProperty('padding-top');
    element.style.removeProperty('padding-bottom');
    element.style.removeProperty('margin-top');
    element.style.removeProperty('margin-bottom');
    window.setTimeout(() => {
      element.style.removeProperty('height');
      element.style.removeProperty('overflow');
      element.style.removeProperty('transition-duration');
      element.style.removeProperty('transition-property');
    }, duration);
  };

  // Helper for slideUp
  const slideUp = (element, duration = 300) => {
    element.style.transitionProperty = 'height, margin, padding';
    element.style.transitionDuration = duration + 'ms';
    element.style.boxSizing = 'border-box';
    element.style.height = element.offsetHeight + 'px';
    element.offsetHeight; // trigger reflow
    element.style.overflow = 'hidden';
    element.style.height = 0;
    element.style.paddingTop = 0;
    element.style.paddingBottom = 0;
    element.style.marginTop = 0;
    element.style.marginBottom = 0;
    window.setTimeout(() => {
      element.style.display = 'none';
      element.style.removeProperty('height');
      element.style.removeProperty('padding-top');
      element.style.removeProperty('padding-bottom');
      element.style.removeProperty('margin-top');
      element.style.removeProperty('margin-bottom');
      element.style.removeProperty('overflow');
      element.style.removeProperty('transition-duration');
      element.style.removeProperty('transition-property');
    }, duration);
  };

  const slideToggle = (element, duration = 300) => {
    if (window.getComputedStyle(element).display === 'none') {
      return slideDown(element, duration);
    } else {
      return slideUp(element, duration);
    }
  };

  // Sidebar submenu collapsible js
  document.querySelectorAll(".sidebar-menu .dropdown").forEach(dropdown => {
    dropdown.addEventListener("click", function (e) {
      if (e.target.closest('.sidebar-submenu')) return; // ignore clicks inside submenu

      // Find siblings and slide up their submenus
      const parent = this.parentNode;
      Array.from(parent.children).forEach(sibling => {
        if (sibling !== this && sibling.classList.contains('dropdown')) {
          const submenu = sibling.querySelector('.sidebar-submenu');
          if (submenu) slideUp(submenu);
          sibling.classList.remove("dropdown-open", "open");
        }
      });

      const submenu = this.querySelector(".sidebar-submenu");
      if (submenu) slideToggle(submenu);
      this.classList.toggle("dropdown-open");
    });
  });

  // Sidebar toggle
  document.querySelectorAll(".sidebar-toggle").forEach(btn => {
    btn.addEventListener("click", function () {
      this.classList.toggle("active");
      const sidebar = document.querySelector(".sidebar");
      const dashboardMain = document.querySelector(".dashboard-main");
      if (sidebar) sidebar.classList.toggle("active");
      if (dashboardMain) dashboardMain.classList.toggle("active");
    });
  });

  // Sidebar mobile toggle
  document.querySelectorAll(".sidebar-mobile-toggle").forEach(btn => {
    btn.addEventListener("click", function () {
      const sidebar = document.querySelector(".sidebar");
      if (sidebar) sidebar.classList.add("sidebar-open");
      document.body.classList.add("overlay-active");
    });
  });

  // Sidebar close btn
  document.querySelectorAll(".sidebar-close-btn").forEach(btn => {
    btn.addEventListener("click", function () {
      const sidebar = document.querySelector(".sidebar");
      if (sidebar) sidebar.classList.remove("sidebar-open");
      document.body.classList.remove("overlay-active");
    });
  });

  // to keep the current page active
  const nk = window.location.href;
  document.querySelectorAll("ul#sidebar-menu a").forEach(link => {
    if (link.href === nk) {
      link.classList.add("active-page");
      const parentLi = link.closest("li");
      if (parentLi) {
        parentLi.classList.add("active-page");
        let o = parentLi.parentElement;
        while (o && o.tagName !== "BODY") {
          if (o.classList.contains("sidebar-submenu")) {
            o.style.display = "block";
            const parentDropdown = o.closest(".dropdown");
            if (parentDropdown) {
              parentDropdown.classList.add("show", "open", "dropdown-open");
            }
          }
          o = o.parentElement;
        }
      }
    }
  });

  // Theme logic
  function calculateSettingAsThemeString({ localStorageTheme }) {
    if (localStorageTheme !== null) {
      return localStorageTheme;
    }
    return "light";
  }

  function updateButton({ buttonEl, isDark }) {
    const newCta = isDark ? "dark" : "light";
    buttonEl.setAttribute("aria-label", newCta);
    buttonEl.innerText = newCta;
  }

  function updateThemeOnHtmlEl({ theme }) {
    document.documentElement.setAttribute("data-theme", theme);
  }

  let currentThemeSetting = calculateSettingAsThemeString({ localStorageTheme: localStorage.getItem("theme") });
  updateThemeOnHtmlEl({ theme: currentThemeSetting });

  function applyTheme(theme) {
    if (theme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.setAttribute("data-theme", prefersDark ? "dark" : "light");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }

  document.addEventListener("click", (e) => {
    // Top navbar theme toggle button
    const toggleBtn = e.target.closest("[data-theme-toggle]");
    if (toggleBtn) {
      const newTheme = currentThemeSetting === "dark" ? "light" : "dark";
      localStorage.setItem("theme", newTheme);
      updateButton({ buttonEl: toggleBtn, isDark: newTheme === "dark" });
      updateThemeOnHtmlEl({ theme: newTheme });
      currentThemeSetting = newTheme;

      // Update sidebar theme buttons if they exist
      document.querySelectorAll(".dark-light-mode .theme-btn").forEach(b => {
        b.classList.remove("active");
        if (b.getAttribute("data-theme") === newTheme) b.classList.add("active");
      });
      return;
    }

    // Sidebar theme options (light, dark, system)
    const themeBtn = e.target.closest(".dark-light-mode .theme-btn");
    if (themeBtn) {
      const theme = themeBtn.getAttribute("data-theme");
      applyTheme(theme);
      localStorage.setItem("theme", theme);
      document.querySelectorAll(".dark-light-mode .theme-btn").forEach(b => b.classList.remove("active"));
      themeBtn.classList.add("active");
      currentThemeSetting = theme === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
      return;
    }
  });

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    applyTheme(savedTheme);
    // Use timeout to let Angular render before updating active class on theme buttons
    setTimeout(() => {
      document.querySelectorAll(".dark-light-mode .theme-btn").forEach((btn) => {
        if (btn.getAttribute("data-theme") === savedTheme) {
          btn.classList.add("active");
        }
      });
      const topBtn = document.querySelector("[data-theme-toggle]");
      if (topBtn) updateButton({ buttonEl: topBtn, isDark: savedTheme === "dark" });
    }, 100);
  }

  // Theme Customization Show Hide
  document.addEventListener("click", function (e) {
    const customizerBtn = e.target.closest(".theme-customization__button");
    if (customizerBtn) {
      const sidebar = document.querySelector(".theme-customization-sidebar");
      const overlay = document.querySelector(".body-overlay");
      if (sidebar) sidebar.classList.toggle("active");
      if (overlay) overlay.classList.toggle("show");
      return;
    }

    const closeBtn = e.target.closest(".theme-customization-sidebar__close");
    const isOverlay = e.target.classList.contains("body-overlay");
    if (closeBtn || isOverlay) {
      const sidebar = document.querySelector(".theme-customization-sidebar");
      const overlay = document.querySelector(".body-overlay");
      if (sidebar) sidebar.classList.remove("active");
      if (overlay) overlay.classList.remove("show");
      return;
    }
  });

  // RTL Mode
  document.addEventListener("click", function (e) {
    const ltrBtn = e.target.closest(".ltr-mode-btn");
    if (ltrBtn) {
      document.documentElement.setAttribute("dir", "ltr");
      localStorage.setItem("direction", "ltr");
      document.querySelectorAll(".theme-setting-item__btn").forEach(b => b.classList.remove("active"));
      ltrBtn.classList.add("active");
      return;
    }

    const rtlBtn = e.target.closest(".rtl-mode-btn");
    if (rtlBtn) {
      document.documentElement.setAttribute("dir", "rtl");
      localStorage.setItem("direction", "rtl");
      document.querySelectorAll(".theme-setting-item__btn").forEach(b => b.classList.remove("active"));
      rtlBtn.classList.add("active");
      return;
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    const savedDir = localStorage.getItem("direction");
    if (savedDir) {
      document.documentElement.setAttribute("dir", savedDir);
      if (savedDir === "rtl") {
        document.querySelectorAll(".rtl-mode-btn").forEach(btn => btn.classList.add("active"));
      } else {
        document.querySelectorAll(".ltr-mode-btn").forEach(btn => btn.classList.add("active"));
      }
    }
  });

  // Color Schema
  const colorPickerButtons = document.querySelectorAll(".color-picker-btn");
  const colors = {
    blue: "#2563eb",
    red: "#dc2626",
    green: "#16a34a",
    yellow: "#ff9f29",
    cyan: "#00b8f2",
    violet: "#7c3aed",
  };

  function applyColor(color) {
    const newColor = colors[color];
    document.documentElement.style.setProperty("--primary-600", newColor);
    localStorage.setItem("templateColor", color);

    if (typeof window.updateChartColors === "function") {
      window.updateChartColors(newColor);
    }
  }

  document.addEventListener("click", function (e) {
    const colorBtn = e.target.closest(".color-picker-btn");
    if (colorBtn) {
      const color = colorBtn.getAttribute("data-color");
      if (!color) return;
      applyColor(color);
      document.querySelectorAll(".color-picker-btn").forEach((b) => b.classList.remove("active"));
      colorBtn.classList.add("active");
    }
  });

  const savedColor = localStorage.getItem("templateColor");
  if (savedColor && colors[savedColor]) {
    applyColor(savedColor);
    const btn = document.querySelector(`.color-picker-btn[data-color="${savedColor}"]`);
    if (btn) btn.classList.add("active");
  } else {
    const btn = document.querySelector(`.color-picker-btn[data-color="blue"]`);
    if (btn) btn.classList.add("active");
  }

  // Table Header Checkbox checked all
  const selectAll = document.querySelector("#selectAll");
  if (selectAll) {
    selectAll.addEventListener("change", function () {
      document.querySelectorAll(".form-check .form-check-input").forEach(cb => {
        cb.checked = this.checked;
      });
    });
  }

  // Remove Table Tr when click on remove btn
  document.addEventListener("click", function(e) {
    const removeBtn = e.target.closest(".remove-btn");
    if (removeBtn) {
      const tr = removeBtn.closest("tr");
      if (tr) {
        tr.remove();
        if (document.querySelectorAll(".table tbody tr").length === 0) {
          const table = document.querySelector(".table");
          if (table) table.classList.add("bg-danger");
          const noItems = document.querySelector(".no-items-found");
          if (noItems) noItems.style.display = "block";
        }
      }
    }
  });

  // Period toggle tabs
  document.querySelectorAll(".period-tabs").forEach(function (group) {
    group.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn || !group.contains(btn)) return;

      group.querySelectorAll("button").forEach(function (b) {
        b.classList.remove("bg-primary-600", "text-white");
        b.classList.add("text-secondary-light");
      });

      btn.classList.remove("text-secondary-light");
      btn.classList.add("bg-primary-600", "text-white");
    });
  });
})();
