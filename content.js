/* راحت‌گذر – fills the page from content.json, then starts the page's animations.
   The HTML keeps the original text as a fallback, so the page is never blank. */
(function () {
  var started = false;
  function start() { if (started) return; started = true; if (typeof window.__xInit === "function") window.__xInit(); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(o, p) { return p.split(".").reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function isStr(v) { return typeof v === "string" || typeof v === "number"; }
  function grad(s) { return esc(s).replace(/\*(.+?)\*/g, '<span class="x-grad">$1</span>'); }
  function h1(s) {
    return String(s).trim().split(/\s+/).map(function (w, i) {
      return '<span class="x-w" style="--i: ' + i + '">' + esc(w).replace(/\*(.+?)\*/g, '<b class="x-hl">$1</b>') + "</span>";
    }).join(" ");
  }
  function safeHref(u) { u = String(u || "").trim(); return /^(javascript|data|vbscript):/i.test(u) ? "#" : u; }
  function svgOf(sel) { var e = $(sel); return e ? e.outerHTML : ""; }

  function list(key, fn) {
    var box = $('[data-list="' + key + '"]');
    if (box) fn(box);
  }

  function apply(c, imgOverride) {
    var img = function (p) { return (imgOverride && imgOverride[p]) || p; };
    $$("[data-k]").forEach(function (el) { var v = get(c, el.getAttribute("data-k")); if (isStr(v) && String(v) !== "") el.textContent = v; });
    $$("[data-h]").forEach(function (el) { var v = get(c, el.getAttribute("data-h")); if (isStr(v) && String(v) !== "") el.innerHTML = grad(v); });
    $$("[data-h1]").forEach(function (el) { var v = get(c, el.getAttribute("data-h1")); if (isStr(v) && String(v) !== "") el.innerHTML = h1(v); });
    $$("[data-img]").forEach(function (el) { var v = get(c, el.getAttribute("data-img")); if (isStr(v) && v) el.setAttribute("src", img(v)); });
    $$("[data-img-href]").forEach(function (el) { var v = get(c, el.getAttribute("data-img-href")); if (isStr(v) && v) el.setAttribute("href", img(v)); });
    $$("[data-alt]").forEach(function (el) { var v = get(c, el.getAttribute("data-alt")); if (isStr(v)) el.setAttribute("alt", v); });
    $$("[data-link]").forEach(function (el) { var v = get(c, el.getAttribute("data-link")); if (isStr(v) && v) el.setAttribute("href", safeHref(v)); });

    function links(key, withI) {
      var arr = get(c, key); if (!Array.isArray(arr)) return;
      list(key, function (box) {
        box.innerHTML = arr.map(function (l, i) {
          return '<a href="' + esc(safeHref(l.href)) + '"' + (withI ? ' style="--i: ' + i + '"' : "") + ">" + esc(l.label || "") + "</a>";
        }).join(withI ? "\n" : "");
      });
    }
    links("nav"); links("menu", true); links("footer.links");

    var feats = get(c, "features.items");
    if (Array.isArray(feats)) list("features.items", function (box) {
      var icons = $$(".x-ico", box).map(function (e) { return e.innerHTML; });
      if (!icons.length) return;
      box.innerHTML = feats.map(function (f, i) {
        return '<article class="x-card x-rv" style="--d: ' + i + '"><div class="x-ico">' + icons[i % icons.length] + "</div><div><h3>" + esc(f.title || "") + "</h3><p>" + esc(f.text || "") + "</p></div></article>";
      }).join("");
    });

    var bul = get(c, "security.bullets");
    if (Array.isArray(bul)) list("security.bullets", function (box) {
      var ic = $("li > span", box); ic = ic ? ic.innerHTML : "";
      box.innerHTML = bul.map(function (t, i) { return '<li class="x-rv" style="--d: ' + (i + 2) + '"><span>' + ic + "</span>" + esc(t) + "</li>"; }).join("");
    });

    ["servers.row1", "servers.row2"].forEach(function (k) {
      var arr = get(c, k); if (!Array.isArray(arr)) return;
      list(k, function (box) {
        box.innerHTML = arr.map(function (s) { return '<span class="x-loc-chip"><span>' + esc(s.flag || "") + "</span>" + esc(s.name || "") + "</span>"; }).join("");
      });
    });

    var plans = get(c, "pricing.plans");
    if (Array.isArray(plans) && plans.length) list("pricing.plans", function (box) {
      var check = svgOf('[data-list="pricing.plans"] li svg');
      var bsvg = svgOf('[data-list="pricing.plans"] .x-btn svg');
      var tg = esc(safeHref(get(c, "links.telegram") || "https://t.me/CONNECTIXVPNBOT"));
      box.innerHTML = plans.map(function (p, i) {
        var pop = !!p.popular;
        return '<article class="x-plan' + (pop ? " x-plan--pop" : "") + ' x-rv" style="--d: ' + i + '">' +
          (pop && p.badge ? '<span class="x-plan__badge">' + esc(p.badge) + "</span>" : "") +
          '<p class="x-plan__kicker">' + esc(p.kicker || "") + "</p><h3>" + esc(p.name || "") + "</h3><ul>" +
          (p.features || []).map(function (f) { return "<li>" + check + esc(f) + "</li>"; }).join("") +
          '</ul><a class="x-btn ' + (pop ? "x-btn--p" : "x-btn--g") + '" href="' + tg + '" target="_blank" rel="noopener">' + bsvg + esc(p.button || "") + "</a></article>";
      }).join("");
      list("pricing.dots", function (d) {
        d.innerHTML = plans.map(function (p, i) { return '<button type="button" aria-label="' + esc(p.name || "") + '"' + (i === 0 ? ' aria-current="true"' : "") + "></button>"; }).join("");
      });
    });

    var faq = get(c, "faq.items");
    if (Array.isArray(faq)) list("faq.items", function (box) {
      box.innerHTML = faq.map(function (f, i) {
        var id = "fa" + (i + 1);
        return '<div class="x-faq__item x-rv" style="--d: ' + i + '"><button class="x-faq__q" type="button" aria-expanded="false" aria-controls="' + id + '">' + esc(f.q || "") +
          '<i aria-hidden="true"></i></button><div class="x-faq__a" id="' + id + '" role="region"><div><p>' + esc(f.a || "") + "</p></div></div></div>";
      }).join("");
    });

    var rev = get(c, "reviews.items");
    var revSec = $('[data-show="reviews.items"]');
    if (revSec) {
      var has = Array.isArray(rev) && rev.length > 0;
      revSec.style.display = has ? "" : "none";
      if (has) list("reviews.items", function (box) {
        box.innerHTML = rev.map(function (r, i) {
          var n = Math.max(0, Math.min(5, parseInt(r.rating, 10) || 5));
          return '<article class="x-card x-rv x-review" style="--d: ' + i + '"><div><p class="x-review__stars" aria-label="' + n + ' از ۵">' +
            "★★★★★".slice(0, n) + '<span style="opacity:.25">' + "★★★★★".slice(0, 5 - n) + "</span></p><p>" + esc(r.text || "") +
            '</p><h3 class="x-review__name">' + esc(r.name || "") + "</h3></div></article>";
        }).join("");
      });
    }
  }
  window.__rgApply = apply;

  var preview = /[?&]preview=1/.test(location.search) && window.parent !== window;
  if (preview) {
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data || e.data.type !== "rg-content") return;
      try { apply(e.data.content, e.data.images); } catch (err) { console.error(err); }
      start();
    });
    window.parent.postMessage({ type: "rg-ready" }, location.origin);
    setTimeout(start, 4000);
    return;
  }
  var timer = setTimeout(start, 3000);
  fetch("content.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (c) { try { apply(c); } catch (err) { console.error(err); } })
    .catch(function (err) { console.warn("content.json not loaded", err); })
    .then(function () { clearTimeout(timer); start(); });
})();
