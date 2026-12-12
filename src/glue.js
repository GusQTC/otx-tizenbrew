/* OpenTubeX TizenBrew mod — makes the self-hosted OpenTubeX web app usable on
 * Samsung Tizen TVs with the remote control.
 *
 * Loaded by TizenBrew (packageType: mods) at document start, before the app
 * boots. Composed of:
 *   1. The WICG/LG spatial-navigation polyfill (vendored, MIT) — arrows move
 *      focus between interactive elements per the W3C CSS Nav spec.
 *   2. TV glue: Back key handling, play/pause media keys, initial-focus kick.
 *   3. 10-foot scaling (body zoom, overridable) + cursor/focus cosmetics.
 *   4. First-run wizard auto-dismiss (the app's worker storage is memory-only
 *      on Tizen 6.5, so the "seen" flag dies on every reload).
 */
(function () {
    "use strict";

    // ---------- 10-foot scale + cursor/focus cosmetics ----------
    var ZOOM_KEY = "otx-tv-zoom";
    var ZOOM_DEFAULT = 1.25;

    function applyZoom() {
        try {
            var z = parseFloat(localStorage.getItem(ZOOM_KEY));
            if (!z || z < 1 || z > 2) z = ZOOM_DEFAULT;
            document.body.style.zoom = z;
        } catch (e) {}
    }

    function injectStyle() {
        try {
            var st = document.createElement("style");
            st.id = "otx-tv-style";
            st.textContent =
                "body { cursor: none !important; }" +
                ":focus { outline: 4px solid #ffb300 !important;" +
                " outline-offset: 2px !important;" +
                " box-shadow: 0 0 0 2px rgba(0,0,0,.55) !important; }" +
                "input:focus, textarea:focus { outline-width: 2px !important; }";
            (document.head || document.documentElement).appendChild(st);
        } catch (e) {}
    }

    // re-apply zoom once the app has mounted over its boot shell
    applyZoom();
    window.addEventListener("load", function () {
        injectStyle();
        applyZoom();
        setTimeout(applyZoom, 3000);
        setTimeout(applyZoom, 10000);
    });

    // ---------- Back key: close dialog, else navigate back ----------
    function topDialog() {
        var dlgs = document.querySelectorAll("[role=dialog], .v-dialog, .v-overlay--active");
        return dlgs.length ? dlgs[dlgs.length - 1] : null;
    }

    function goBack() {
        try {
            var d = topDialog();
            if (d) {
                var btn = d.querySelector("[aria-label=Skip], [aria-label=Close], " +
                    ".iconButton, .v-dialog__close, button");
                if (btn) { btn.click(); return; }
            }
            if (location.hash && location.hash !== "#/" && location.hash !== "#/home") {
                history.back();
            }
        } catch (e) {}
    }

    window.addEventListener("keydown", function (e) {
        try {
            var code = e.keyCode, key = e.key;
            var tag = document.activeElement && document.activeElement.tagName;
            var typing = tag === "INPUT" || tag === "TEXTAREA";
            // Backspace edits text inside inputs — only treat it as Back outside
            if (typing && code === 8) return;

            if (code === 10009 || code === 461 || key === "GoBack" ||
                key === "BrowserBack" || (code === 8 && !typing)) {
                goBack();
                return;
            }
            if (code === 415 || code === 10252 || code === 250) {   // play / play-pause
                var v = document.querySelector("video");
                if (v) { if (v.paused) v.play(); else v.pause(); }
                return;
            }
            if (code === 19 || code === 10253) {                    // pause
                var v2 = document.querySelector("video");
                if (v2 && !v2.paused) v2.pause();
                return;
            }
            if (code === 413) {                                     // stop
                var v3 = document.querySelector("video");
                if (v3) { v3.pause(); try { v3.currentTime = 0; } catch (e2) {} }
                return;
            }
            if (code === 403 && location.hash !== "#/home") {       // red key -> home
                location.hash = "#/home";
            }
        } catch (err) {}
    }, true);

    // ---------- initial focus kick ----------
    // The polyfill navigates FROM the focused element; on a fresh page nothing
    // is focused. First arrow press: focus the first focusable element so the
    // polyfill takes over from there.
    var kicked = false;
    window.addEventListener("keydown", function (e) {
        if (kicked || e.keyCode < 37 || e.keyCode > 40) return;
        if (document.activeElement && document.activeElement !== document.body) return;
        try {
            var areas = document.body.focusableAreas({ mode: "all" });
            if (areas && areas.length) { areas[0].focus(); kicked = true; }
        } catch (err) {}
    }, true);

    // ---------- first-run wizard auto-dismiss ----------
    // (reappears on every boot on this webview; Skip ends the whole wizard)
    function dismissWelcome() {
        try {
            var d = topDialog();
            if (!d) return;
            if ((d.textContent || "").indexOf("Welcome to OpenTubeX") === -1) return;
            var skip = d.querySelector("[aria-label=Skip]");
            if (skip) skip.click();
        } catch (e) {}
    }
    window.addEventListener("load", function () {
        var n = 0;
        var iv = setInterval(function () {
            dismissWelcome();
            if (++n > 20) clearInterval(iv);
        }, 3000);
        setTimeout(dismissWelcome, 4000);
    });
})();
