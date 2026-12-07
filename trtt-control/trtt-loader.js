(function () {
  "use strict";

  var BASE = "https://cdn.jsdelivr.net/gh/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website@ab12821c5b78c4e044a3bfb35d664c26f0b603a8/trtt-control/";
  var VERSION = "106-universe-room-pinned-20261112";

  function loadCss() {
    if (document.getElementById("trtt-control-css")) return;
    var css = document.createElement("link");
    css.id = "trtt-control-css";
    css.rel = "stylesheet";
    css.href = BASE + "trtt-app-106.css?v=" + VERSION;
    css.onerror = function () {
      if (css.getAttribute("data-trtt-fallback")) {
        console.error("[TRTT] Could not load trtt-app-106.css from either CDN.");
        return;
      }
      css.setAttribute("data-trtt-fallback", "1");
      css.href = "https://cdn.jsdelivr.net/gh/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website@main/trtt-control/trtt-app-106.css?v=" + VERSION;
    };
    (document.head || document.documentElement).appendChild(css);
  }

  function loadApp() {
    if (document.getElementById("trtt-control-app")) return;
    var app = document.createElement("script");
    app.id = "trtt-control-app";
    app.src = BASE + "trtt-app-106.js?v=" + VERSION;
    app.async = true;
    app.onerror = function () {
      if (app.getAttribute("data-trtt-fallback")) {
        console.error("[TRTT] Could not load trtt-app-106.js from either CDN.");
        return;
      }
      app.setAttribute("data-trtt-fallback", "1");
      app.src = "https://cdn.jsdelivr.net/gh/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website@main/trtt-control/trtt-app-106.js?v=" + VERSION;
    };
    (document.head || document.documentElement).appendChild(app);
  }

  function start() {
    loadCss();
    loadApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
