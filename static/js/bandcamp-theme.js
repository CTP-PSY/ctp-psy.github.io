(function () {
  "use strict";

  /* Bandcamp players wrapped in the site theme.
     The iframe is cross-origin, so site CSS cannot reach inside it.
     Bandcamp's own bgcol/linkcol embed parameters are the supported
     route: read the active theme's CSS variables (--surface for the
     player background, --link/--line for links and controls) and build
     the embed URL from them. The selected theme lives in localStorage
     key "ctp-psy-theme" and is applied as data-theme on <html> by the
     head bootstrap / theme picker, so a MutationObserver on that
     attribute keeps the player matched when the theme changes live.
     Changing src reloads the player, so playback position resets on a
     theme change; colours only update when they actually differ. */

  function toHex(c) {
    if (!c) return null;
    c = String(c).trim();
    if (c.charAt(0) === "#") {
      if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
      return c.length === 7 ? c.slice(1).toLowerCase() : null;
    }
    var m = c.match(/rgba?\(\s*([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(",").map(function (x) { return parseInt(x, 10); });
    if (p.length < 3 || isNaN(p[0]) || isNaN(p[1]) || isNaN(p[2])) return null;
    function h(n) {
      n = Math.max(0, Math.min(255, n));
      return (n < 16 ? "0" : "") + n.toString(16);
    }
    return h(p[0]) + h(p[1]) + h(p[2]);
  }

  function cssVar(name) {
    try {
      return toHex(getComputedStyle(document.documentElement).getPropertyValue(name));
    } catch (e) {
      return null;
    }
  }

  function playerURL(frame) {
    var bg = cssVar("--surface") || cssVar("--page") || "ffffff";
    var link = cssVar("--link") || cssVar("--line") || "006699";
    var kind = frame.getAttribute("data-bc-kind") || "album";
    var id = frame.getAttribute("data-bc-id");
    return "https://bandcamp.com/EmbeddedPlayer/" + kind + "=" + id +
      "/size=large/bgcol=" + bg + "/linkcol=" + link +
      "/tracklist=false/artwork=small/transparent=false/";
  }

  function applyTheme() {
    var frames = document.querySelectorAll("iframe[data-bc-id]");
    for (var i = 0; i < frames.length; i++) {
      var url = playerURL(frames[i]);
      if (frames[i].getAttribute("src") !== url) frames[i].setAttribute("src", url);
    }
  }

  applyTheme();

  if (window.MutationObserver) {
    var lastTheme = document.documentElement.getAttribute("data-theme");
    new MutationObserver(function () {
      var t = document.documentElement.getAttribute("data-theme");
      if (t !== lastTheme) {
        lastTheme = t;
        applyTheme();
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
})();
