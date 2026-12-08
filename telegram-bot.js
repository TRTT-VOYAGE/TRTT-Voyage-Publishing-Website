"use strict";

/*
 * Retired client-side Telegram sender.
 *
 * Never place a Telegram bot token in browser JavaScript, Blogger HTML, or a
 * public repository. Use the server-side Telegram integration and GitHub /
 * hosting secret stores documented in docs/DR-DK-OS-NEWS-AND-PRAN-SETUP.md.
 *
 * This file intentionally performs no network requests.
 */
(function () {
  if (typeof console !== "undefined" && console.warn) {
    console.warn("TRTT Telegram client sender is retired; use the server-side bot integration.");
  }
})();
