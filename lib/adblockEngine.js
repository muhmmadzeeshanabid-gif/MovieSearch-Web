/**
 * Integrated Built-In AdBlocker Engine for MovieSearch WebApp
 */

const AD_DOMAIN_BLOCKLIST = [
  "chatmate.tv",
  "popads.net",
  "popcash.net",
  "adsterra.com",
  "exoclick.com",
  "propellerads.com",
  "hilltopads.net",
  "clickadu.com",
  "juicyads.com",
  "bet365",
  "1xbet",
  "mostbet",
  "ad4game",
  "a-ads.com",
  "monetag.com",
  "onclickads.net",
  "syndication.exoclick.com",
  "cdn3.doubleverify.com",
  "doubleclick.net",
  "googlesyndication.com",
];

export function initAdBlockEngine() {
  if (typeof window === "undefined" || window.__adblockEngineInitialized) return;
  window.__adblockEngineInitialized = true;

  try {
    // 1. Neutralize third-party window.open ad popups & popunders
    const originalOpen = window.open;
    window.open = function (url, target, features) {
      if (url && typeof url === "string") {
        try {
          const lowerUrl = url.toLowerCase();
          const isBlockedDomain = AD_DOMAIN_BLOCKLIST.some((domain) => lowerUrl.includes(domain));
          
          if (isBlockedDomain) {
            if (document.activeElement?.matches(".zb-screen iframe")) {
              window.dispatchEvent(new Event("zeebox:ad-blocked"));
            }
            console.warn("[AdBlocker Engine] Blocked blacklisted ad domain popup:", url);
            return null;
          }

          const parsedUrl = new URL(url, window.location.href);
          if (parsedUrl.hostname !== window.location.hostname) {
            console.warn("[AdBlocker Engine] Neutralized cross-origin ad popup to:", url);
            return null;
          }
        } catch (err) {
          console.warn("[AdBlocker Engine] Neutralized invalid popup URL attempt");
          return null;
        }
      }
      return null;
    };

    // 2. DOM Mutation Observer: Auto-remove dynamic ad scripts & popup overlays
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node;
            const src = el.getAttribute("src") || "";
            const href = el.getAttribute("href") || "";
            const combined = (src + " " + href).toLowerCase();

            const isAd = AD_DOMAIN_BLOCKLIST.some((domain) => combined.includes(domain));

            if (isAd) {
              console.warn("[AdBlocker Engine] Removed dynamic ad element:", el);
              if (el.closest(".zb-screen")) window.dispatchEvent(new Event("zeebox:ad-blocked"));
              el.remove();
            }
          }
        }
      }
    });

    // 3. Neutralize anti-debugging loops that cause mobile screen freeze / paused in debugger
    try {
      const origConstructor = Function.prototype.constructor;
      Function.prototype.constructor = function (...args) {
        if (args.length > 0 && typeof args[0] === "string" && args[0].includes("debugger")) {
          return function () {};
        }
        return origConstructor.apply(this, args);
      };

      if (window.eval) {
        const origEval = window.eval;
        window.eval = function (code) {
          if (typeof code === "string" && code.includes("debugger")) {
            code = code.replace(/debugger\s*;?/g, "");
          }
          return origEval.call(window, code);
        };
      }
    } catch (err) {
      console.warn("[AdBlocker Engine] Anti-debugger patch notice:", err);
    }

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  } catch (error) {
    console.error("[AdBlocker Engine] Initialization notice:", error);
  }
}
