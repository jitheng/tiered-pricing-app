(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMoney(currency, locale, amount) {
    try {
      return new Intl.NumberFormat(locale || undefined, {
        style: "currency",
        currency: currency || "USD",
      }).format(amount);
    } catch (e) {
      return (currency || "") + " " + amount;
    }
  }

  function quantityLabel(tier) {
    if (tier.max) return tier.min + "–" + tier.max;
    return tier.min + "+";
  }

  function discountLabel(currency, locale, tier) {
    if (tier.type === "PERCENTAGE") return tier.discount + "% off";
    return formatMoney(currency, locale, tier.discount) + " off";
  }

  function render(root, data) {
    var body = root.querySelector(".tiered-pricing__body");
    if (!body) return;

    if (!data || !data.enabled || !data.tiers || data.tiers.length === 0) {
      root.setAttribute("hidden", "");
      return;
    }

    // Tier amounts are in the store's currency: prefer the block's
    // data-shop-currency/data-locale attributes. data.currency from the proxy is
    // only a fallback for older block markup that lacks these attributes.
    var currency = root.getAttribute("data-shop-currency") || data.currency;
    var locale = root.getAttribute("data-locale");

    var rows = data.tiers
      .map(function (tier) {
        var note = tier.label
          ? '<span class="tiered-pricing__note">' + escapeHtml(tier.label) + "</span>"
          : "";
        return (
          "<tr><th scope=\"row\">" +
          escapeHtml(quantityLabel(tier)) +
          "</th><td>" +
          escapeHtml(discountLabel(currency, locale, tier)) +
          note +
          "</td></tr>"
        );
      })
      .join("");

    body.innerHTML =
      '<table class="tiered-pricing__table">' +
      "<thead><tr><th scope=\"col\">Quantity</th><th scope=\"col\">Discount</th></tr></thead>" +
      "<tbody>" +
      rows +
      "</tbody></table>";

    body.removeAttribute("hidden");
    root.removeAttribute("hidden");
  }

  function init(root) {
    var productId = root.getAttribute("data-product-id");
    var proxy = root.getAttribute("data-proxy") || "/apps/tiered-pricing/pricing-table";
    if (!productId) {
      root.setAttribute("hidden", "");
      return;
    }

    fetch(proxy + "?productId=" + encodeURIComponent(productId), {
      headers: { Accept: "application/json" },
    })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (data) {
        render(root, data);
      })
      .catch(function () {
        root.setAttribute("hidden", "");
      });
  }

  function boot() {
    var roots = document.querySelectorAll("[data-tiered-pricing]");
    for (var i = 0; i < roots.length; i++) init(roots[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
