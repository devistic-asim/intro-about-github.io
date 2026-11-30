(function () {
  var KEY = "devistic-theme";
  var root = document.documentElement;

  function systemDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function paint(choice) {
    var dark = choice === "dark" || (choice === "system" && systemDark());
    root.setAttribute("data-theme", dark ? "dark" : "light");
    root.setAttribute("data-theme-choice", choice);
    root.style.colorScheme = dark ? "dark" : "light";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#1E293B" : "#F5F9FC");
    document.querySelectorAll("[data-theme-choice-btn]").forEach(function (btn) {
      var on = btn.getAttribute("data-theme-choice-btn") === choice;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function persist(choice) {
    try {
      localStorage.setItem(KEY, choice);
    } catch (e) {}
  }

  var initial = root.getAttribute("data-theme-choice") || "system";
  paint(initial);

  document.querySelectorAll("[data-theme-choice-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var choice = btn.getAttribute("data-theme-choice-btn");
      paint(choice);
      persist(choice);
    });
  });

  var media = window.matchMedia("(prefers-color-scheme: dark)");
  function onScheme() {
    if ((root.getAttribute("data-theme-choice") || "system") === "system") {
      paint("system");
    }
  }
  if (media.addEventListener) media.addEventListener("change", onScheme);
  else if (media.addListener) media.addListener(onScheme);

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setOpen(open) {
    if (!nav || !toggle) return;
    nav.setAttribute("data-open", open ? "true" : "false");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Close" : "Menu";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (nav.getAttribute("data-open") !== "true") return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      setOpen(false);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });
  }

  var live = document.getElementById("copy-status");

  function announce(message) {
    if (!live) return;
    live.textContent = "";
    window.setTimeout(function () {
      live.textContent = message;
    }, 30);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  document.querySelectorAll(".copy").forEach(function (btn) {
    var span = btn.querySelector("span");
    var label = span ? span.textContent : "Copy";
    btn.addEventListener("click", async function () {
      var explicit = btn.getAttribute("data-copy-text");
      var host = btn.closest(".snippet") || btn.closest(".sheet-row");
      var code = host ? host.querySelector("code") : null;
      var text = (explicit || (code ? code.textContent : "") || "").replace(/\u00a0/g, " ").trim();
      if (!text) return;
      // execCommand keeps the click gesture. The async clipboard API is the
      // fallback for browsers that refuse the older command.
      var ok = fallbackCopy(text);
      if (!ok && navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch (e) {
          ok = false;
        }
      }
      if (!ok) {
        announce("Copy failed. Select the command and copy it manually.");
        return;
      }
      if (span) span.textContent = "Copied";
      btn.setAttribute("data-state", "copied");
      var lines = text.split(/\n/).filter(function (line) {
        return line.trim().length;
      });
      announce(lines.length > 1 ? "Copied " + lines.length + " lines" : "Copied " + lines[0]);
      window.setTimeout(function () {
        if (span) span.textContent = label;
        btn.removeAttribute("data-state");
      }, 1600);
    });
  });
})();
