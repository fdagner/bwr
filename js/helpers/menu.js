"use strict";
/**
 * @file Tab navigation and shared page chrome.
 *
 * Provides the tab switcher used by multi-tab pages, the `w3-include-html`
 * loader for navigation/footer fragments, the mobile navigation behaviour and
 * the page counter.
 *
 * Depends on: none (plain browser APIs)
 * Used by: all pages that include js/helpers/menu.js
 */

/**
 * Shows one tab and marks its button as active.
 *
 * @param {Event|null} evt Click event of the tab button, or `null` when the
 *   tab is selected programmatically (mobile dropdown).
 * @param {string} cityName ID of the tab content element to show.
 * @returns {void}
 */
function openCity(evt, cityName) {
  const tabcontent = document.getElementsByClassName("tabcontent");
  for (let i = 0; i < tabcontent.length; i++) {
    tabcontent[i].style.display = "none";
  }
  const target = document.getElementById(cityName);
  if (target) target.style.display = "block";

  const tablinks = document.getElementsByClassName("tablinks");
  let activeTab = null;
  for (let i = 0; i < tablinks.length; i++) {
    tablinks[i].classList.remove("active");
    if (tablinks[i].getAttribute("role") === "tab") {
      tablinks[i].setAttribute("aria-selected", "false");
      tablinks[i].tabIndex = -1;
    }
  }
  if (
    evt &&
    evt.currentTarget &&
    evt.currentTarget.getAttribute &&
    evt.currentTarget.getAttribute("role") === "tab"
  ) {
    activeTab = evt.currentTarget;
  } else {
    for (let i = 0; i < tablinks.length; i++) {
      if (tablinks[i].getAttribute("role") !== "tab") continue;
      const dc = tablinks[i].getAttribute("data-on-click") || "";
      if (dc.indexOf('"' + cityName + '"') !== -1) {
        activeTab = tablinks[i];
        break;
      }
    }
  }
  if (activeTab) {
    activeTab.classList.add("active");
    activeTab.setAttribute("aria-selected", "true");
    activeTab.tabIndex = 0;
  } else if (evt && evt.currentTarget) {
    evt.currentTarget.classList.add("active");
  }

  // Keep the mobile dropdown in sync.
  const dd = document.getElementById("tabDropdown");
  if (dd) dd.value = cityName;

  const moodleDropdown = document.getElementById("moodleDropdown");

  if (moodleDropdown) {
    if (
      cityName === "t-konto" ||
      cityName === "buchungssatz" ||
      cityName === "vorkontierung" ||
      cityName === "einkauf" ||
      cityName === "verkauf"
    ) {
      moodleDropdown.style.display = "block";
    } else {
      moodleDropdown.style.display = "none";
    }
  }
}

/**
 * Tastatursteuerung für Tabs: Pfeiltasten wechseln den Tab, Pos1/Ende springen
 * an den Anfang bzw. das Ende der Tabliste.
 */
(function initTabKeyboard() {
  document.addEventListener("keydown", function (e) {
    const tab = e.target.closest ? e.target.closest('[role="tab"]') : null;
    if (!tab) return;
    const tablist = tab.closest('[role="tablist"]');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const index = tabs.indexOf(tab);
    if (index < 0) return;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      next = tabs[(index + 1) % tabs.length];
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      next = tabs[(index - 1 + tabs.length) % tabs.length];
    } else if (e.key === "Home") {
      next = tabs[0];
    } else if (e.key === "End") {
      next = tabs[tabs.length - 1];
    } else {
      return;
    }
    if (!next) return;
    e.preventDefault();
    next.focus();
    next.click();
  });
})();

/**
 * Replaces every element carrying `w3-include-html` with the referenced file.
 *
 * Loaded fragments are inserted as HTML and their scripts are executed. The
 * function recurses so nested includes are resolved as well.
 *
 * @returns {void}
 */
function includeHTML() {
  const alleElemente = document.getElementsByTagName("*");
  for (let i = 0; i < alleElemente.length; i++) {
    const elmnt = alleElemente[i];
    const file = elmnt.getAttribute("w3-include-html");
    if (file) {
      if (/[^a-zA-Z0-9_\-./]/.test(file)) continue;
      const target = elmnt;
      const url = file;
      // Datei laden und nach Erfolg einfügen bzw. Skripte ausführen
      fetch(url, { cache: "no-cache" })
        .then(function (resp) {
          if (resp.status === 404) {
            target.textContent = "Page not found.";
            return;
          }
          if (!resp.ok) return;
          return resp.text().then(function (html) {
            target.innerHTML = html;
            // Execute inline scripts contained in the inserted HTML.
            target.querySelectorAll("script").forEach(function (s) {
              const ns = document.createElement("script");
              if (s.src) ns.src = s.src;
              else ns.textContent = s.textContent;
              document.head.appendChild(ns);
            });
          });
        })
        .catch(function (err) {
          console.warn("Include konnte nicht geladen werden:", url, err);
        })
        .finally(function () {
          target.removeAttribute("w3-include-html");
          includeHTML();
        });
      return;
    }
  }
}

// Configuration options for html2canvas.
const optionshtml2canvas = {
  scale: 2, // Output resolution scale.
};

/**
 * Mobile navigation behaviour: hamburger toggle and click-based dropdowns.
 * Dropdowns open on click only while the mobile breakpoint is active.
 */
(function () {
  const mq = window.matchMedia("(max-width: 768px)");

  // Klick auf Hamburger oder mobilen Dropdown verarbeiten
  document.addEventListener("click", (e) => {
    // Hamburger button.
    const toggle = e.target.closest(".nav-toggle");
    if (toggle) {
      const nav = document.querySelector(".navbar");
      if (!nav) return;
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      return;
    }

    // Dropdowns via click (mobile only).
    const btn = e.target.closest(".navbar .dropbtn, .navbar .sub-dropbtn");
    if (btn && mq.matches) {
      e.preventDefault();
      const parent = btn.parentElement; // .dropdown or .dropdown-sub
      [...parent.parentElement.children].forEach((s) => {
        if (s !== parent) {
          s.classList.remove("open");
          const siblingBtn = s.querySelector(
            ":scope > .dropbtn, :scope > .sub-dropbtn",
          );
          if (siblingBtn) siblingBtn.setAttribute("aria-expanded", "false");
        }
      });
      const open = parent.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      return;
    }

    // Desktop: nach Escape geschlossenes Dropdown per Klick wieder ?ffnen.
    if (btn && !mq.matches) {
      const parent = btn.parentElement;
      if (parent.classList.contains("nav-focus-closed")) {
        e.preventDefault();
        parent.classList.remove("nav-focus-closed");
        btn.setAttribute("aria-expanded", "true");
      }
    }
  });

  /* Desktop: :focus-within ?ffnet das Men?; aria-expanded folgt dem Fokus. */
  const triggerFor = (container) =>
    container.querySelector(":scope > .dropbtn, :scope > .sub-dropbtn");
  const setExpanded = (container, expanded) => {
    const trigger = triggerFor(container);
    if (trigger) trigger.setAttribute("aria-expanded", String(expanded));
  };
  document.addEventListener("focusin", (e) => {
    if (mq.matches) return;
    let container = e.target.closest(".dropdown, .dropdown-sub");
    while (container) {
      if (!container.classList.contains("nav-focus-closed")) {
        setExpanded(container, true);
      }
      container = container.parentElement
        ? container.parentElement.closest(".dropdown, .dropdown-sub")
        : null;
    }
  });
  document.addEventListener("focusout", (e) => {
    if (mq.matches) return;
    const container = e.target.closest(".dropdown, .dropdown-sub");
    if (!container) return;
    setTimeout(() => {
      if (mq.matches) return;
      let current = container;
      while (current) {
        if (!current.contains(document.activeElement)) {
          current.classList.remove("nav-focus-closed");
          setExpanded(current, false);
        }
        current = current.parentElement
          ? current.parentElement.closest(".dropdown, .dropdown-sub")
          : null;
      }
    }, 0);
  });

  /* Escape schlie?t das innerste Men? und setzt den Fokus auf dessen Button. */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const active = document.activeElement;
    if (!active || !active.closest || !active.closest(".navbar")) return;
    const sub = active.closest(".dropdown-sub");
    let container = null;
    if (sub) {
      const inSubContent = !!active.closest(".dropdown-sub-content");
      const subOpen = mq.matches
        ? sub.classList.contains("open")
        : !sub.classList.contains("nav-focus-closed");
      if (inSubContent || (active === triggerFor(sub) && subOpen)) {
        container = sub;
      }
    }
    if (!container) container = active.closest(".dropdown");
    if (!container) return;
    e.preventDefault();
    container.classList.remove("open");
    if (!mq.matches) container.classList.add("nav-focus-closed");
    setExpanded(container, false);
    const trigger = triggerFor(container);
    if (trigger) trigger.focus();
  });

  // Reset all navigation state when switching to the desktop layout.
  mq.addEventListener("change", () => {
    const nav = document.querySelector(".navbar");
    if (!nav) return;
    nav.classList.remove("open");
    nav.querySelectorAll(".open").forEach((el) => el.classList.remove("open"));
    nav
      .querySelectorAll(".nav-focus-closed")
      .forEach((el) => el.classList.remove("nav-focus-closed"));
    nav.querySelectorAll(".dropbtn, .sub-dropbtn").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  });
})();

/**
 * Automatically includes `partials/navigation.html` and `partials/footer.html` fragments
 * (elements marked with `w3-include-html`).
 */
(function autoInclude() {
  /** Führt das Nachladen der Includes aus. */
  const run = () => {
    try {
      includeHTML();
    } catch (e) {
      /* ignore */
    }
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
})();

/**
 * Fills the mobile tab dropdown (`#tabDropdown`) from the `.tablinks` buttons
 * and keeps it in sync with the active tab.
 */
(function initTabDropdown() {
  /** Befüllt das mobile Tab-Dropdown aus den Tab-Buttons. */
  const run = () => {
    const dd = document.getElementById("tabDropdown");
    const nav = document.querySelector("nav.tab");
    if (!dd || !nav) return;
    if (dd.options.length > 0) return; // Do not populate twice.
    const buttons = Array.from(nav.querySelectorAll("button.tablinks"));
    buttons.forEach((btn) => {
      let city = "";
      try {
        const spec = JSON.parse(btn.getAttribute("data-on-click") || "[]");
        const call = Array.isArray(spec) ? spec[0] : null;
        if (call && call.fn === "openCity" && Array.isArray(call.args))
          city = call.args[1] || "";
      } catch (e) {}
      if (!city) return;
      const opt = document.createElement("option");
      opt.value = city;
      opt.textContent = (btn.textContent || "").trim();
      dd.appendChild(opt);
    });
    dd.addEventListener("change", () => {
      if (dd.value) openCity(null, dd.value);
    });
    // Mirror the active tab if openCity already ran.
    const active = nav.querySelector("button.tablinks.active");
    if (active) {
      try {
        const spec = JSON.parse(active.getAttribute("data-on-click") || "[]");
        const city = (spec[0] && spec[0].args && spec[0].args[1]) || "";
        if (city) dd.value = city;
      } catch (e) {}
    }
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
})();

/**
 * Clicks `#defaultOpen` on load so help pages start with their first tab open.
 */
(function autoDefaultOpen() {
  /** Klickt den Standard-Tab beim Laden. */
  const run = () => {
    const el = document.getElementById("defaultOpen");
    if (el && typeof el.click === "function") el.click();
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
})();

/**
 * Opens a tab from the URL, e.g.
 * `hilfe.html?tab=anleitungen&anleitung=bycs-aufgabe`. Läuft nach
 * `autoDefaultOpen`, überschreibt also den Standard-Tab. Mit `anleitung` wird
 * zusätzlich zum Element `#anleitung-<id>` gescrollt.
 */
(function openTabFromUrl() {
  /** Öffnet den Tab und optional die Anleitung aus der URL. */
  const run = () => {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      return;
    }
    const tab = params.get("tab");
    if (tab && document.getElementById(tab)) {
      openCity(null, tab);
      const dd = document.getElementById("tabDropdown");
      if (dd) dd.value = tab;
    }
    const anleitung = params.get("anleitung");
    if (anleitung) {
      const ziel = document.getElementById("anleitung-" + anleitung);
      if (ziel) {
        // Eingeklappte Anleitung öffnen, damit der Sprung sichtbar ist.
        if (ziel.tagName === "DETAILS") ziel.open = true;
        ziel.scrollIntoView({ block: "start" });
      }
    }
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
})();

/**
 * Renders the currently selected model company in the navigation bar
 * (`#modellunternehmenAnzeige`). Formerly an inline script in partials/navigation.html.
 */
(function () {
  /** Updates the navigation label from localStorage. */
  function upd() {
    const el = document.getElementById("modellunternehmenAnzeige");
    if (!el) return;
    // `company-loader.js` ist nicht auf allen Seiten eingebunden (z. B.
    // news.html), daher hier mit localStorage-Fallback lesen.
    const name =
      typeof getMyCompany === "function"
        ? getMyCompany()
        : (localStorage.getItem("myCompany") || "").trim();
    if (name) {
      // Firmenname als Text einsetzen (kein innerHTML), damit Sonderzeichen und
      // HTML-Markup nicht interpretiert werden.
      el.textContent = "Modellunternehmen: ";
      const strong = document.createElement("strong");
      strong.textContent = name;
      el.appendChild(strong);
      // Valid CSS assignment (previously: background = "--accent-color", which
      // was invalid and discarded, so the yellow background stayed until reload).
      // #1466a6 is the same value as the inline style in partials/navigation.html.
      el.style.background = "#1466a6";
      el.style.color = "#fff";
      el.style.fontSize = "14px";
    } else {
      el.innerHTML =
        '<a href="index.html#modellunternehmen" style="color:#5a4500; text-decoration: underline; font-weight: 600; font-size: 14px;">kein Modellunternehmen - hier auswählen</a>';
      el.style.background = "rgba(255, 193, 7, 0.35)";
      el.style.color = "#5a4500";
      el.style.fontSize = "14px";
    }
  }
  /** Waits for the target element, then keeps the label up to date. */
  const tryRun = () => {
    if (document.getElementById("modellunternehmenAnzeige")) {
      upd();
      // Kein Polling mehr: Änderungen in anderen Tabs kommen über das
      // storage-Event, Änderungen im selben Tab über ein manuell
      // ausgelöstes StorageEvent (siehe js/pages/index.js).
      window.addEventListener("storage", function (e) {
        if (e.key === "myCompany" || e.key === null) upd();
      });
      document.addEventListener("myCompanyChanged", upd);
    } else {
      setTimeout(tryRun, 200);
    }
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", tryRun, { once: true });
  else tryRun();
})();

/**
 * Page-view counter (formerly an inline script in partials/footer.html). Local hosts are
 * skipped so development visits are not counted.
 */
(function () {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "";
  if (isLocal) return;
  const aktuelleSeite = window.location.pathname || "/";
  fetch(
    "https://fdagner.de/counter.php?page=" + encodeURIComponent(aktuelleSeite),
  )
    .then((response) => response.json())
    .then((data) => {
      console.log("Zaehler aktualisiert:", data);
    })
    .catch((error) => {
      console.log("Zaehler konnte nicht geladen werden");
    });
})();
