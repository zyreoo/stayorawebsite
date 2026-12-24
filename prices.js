// Prețurile Stayora. SINGURUL loc din site unde se schimbă prețurile și zilele de probă.
// Stayora prices. The ONLY place on the site to change prices and trial days.
// Sumele sunt fără TVA. / Amounts exclude VAT.
window.STAYORA_PRICES = {
  currency: 'EUR',
  start: 10,      // pachetul Start, pe lună
  standard: 30,   // pachetul Standard, pe lună
  assistant: 10,  // asistentul AI, pe lună, la oricare pachet
  trialDays: 30   // perioada de probă gratuită, în zile
};

// Fills <stayora-price of="start"> and <stayora-trial> on every page, and
// tells search engines the same prices. Loaded in <head>, so nothing flickers.
(function () {
  var prices = window.STAYORA_PRICES;
  var ro = document.documentElement.lang === 'ro';

  function trialText(days) {
    if (!ro) return days + (days === 1 ? ' day' : ' days');
    if (days === 1) return '1 zi';
    // Romanian: 14 zile, but 30 de zile.
    return days + (days % 100 === 0 || days % 100 >= 20 ? ' de zile' : ' zile');
  }

  function define(name, text) {
    customElements.define(name, class extends HTMLElement {
      connectedCallback() { this.textContent = text(this); }
    });
  }
  define('stayora-price', function (el) { return prices[el.getAttribute('of')] + ' ' + prices.currency; });
  define('stayora-trial', function () { return trialText(prices.trialDays); });

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('pricing')) return;
    var data = document.createElement('script');
    data.type = 'application/ld+json';
    data.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': 'https://www.stayora.ro/#software',
      name: 'Stayora',
      offers: [['Start', prices.start], ['Standard', prices.standard]].map(function (plan) {
        return {
          '@type': 'Offer', name: plan[0], price: plan[1], priceCurrency: prices.currency,
          priceSpecification: {
            '@type': 'UnitPriceSpecification', price: plan[1], priceCurrency: prices.currency,
            valueAddedTaxIncluded: false, billingDuration: 'P1M'
          }
        };
      })
    });
    document.head.appendChild(data);
  });
})();
