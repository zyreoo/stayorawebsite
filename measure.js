// Măsurarea reclamelor. SINGURUL loc din site unde se pun codurile Google și Meta.
// Ad measurement. The ONLY place on the site for the Google and Meta ids.
//
// Cât timp un cod e gol, serviciul lui nu se încarcă. Dacă ambele sunt goale, nu
// apare nici întrebarea despre cookie-uri și nu se salvează nimic.
// While an id is empty, that service never loads. With both empty there is no
// banner, no footer link and nothing is stored.
//
// Acest fișier este public: nu pune aici parole sau chei de acces (access tokens).
// This file is public: never put passwords or access tokens here.
window.STAYORA_MEASURE = {
  googleAdsSignup: '', // Google Ads, conversia „cont creat”: 'AW-<cifre>/<etichetă>'
  metaPixel: ''        // Meta, ID-ul pixelului (doar cifre)
};

(function () {
  var KEY = 'stayora-consent';
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000; // ask again after 180 days
  var ro = document.documentElement.lang === 'ro';

  function valid(name, pattern) {
    var id = String(window.STAYORA_MEASURE[name] || '').trim();
    if (id && !pattern.test(id)) console.warn('measure.js: ' + name + ' has the wrong format and is ignored.');
    return pattern.test(id) ? id : '';
  }
  var google = valid('googleAdsSignup', /^AW-\d+\/[\w-]+$/);
  var meta = valid('metaPixel', /^\d+$/);
  if (!google && !meta) return;

  // A yes covers only the services named when it was given.
  var services = [google && 'Google', meta && 'Meta'].filter(Boolean).join(ro ? ' și ' : ' and ');
  var scope = [google && 'google', meta && 'meta'].filter(Boolean).join('+');
  var loaded = false;

  function readChoice() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      var age = Date.now() - saved.at;
      return saved.scope === scope && age >= 0 && age < MAX_AGE ? saved.choice : null;
    } catch (e) { return null; }
  }

  function saveChoice(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, scope: scope, at: Date.now() })); } catch (e) { /* asked again next time */ }
  }

  function addScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  // Called only after a yes. signupId is set only on /account-created/.
  function load(signupId) {
    if (loaded) return;
    loaded = true;

    if (google) {
      var account = google.split('/')[0];
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied'
      });
      // Measurement only: ad personalisation stays off.
      window.gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted' });
      window.gtag('js', new Date());
      window.gtag('config', account, { allow_ad_personalization_signals: false });
      if (signupId) window.gtag('event', 'conversion', { send_to: google, transaction_id: signupId });
      addScript('https://www.googletagmanager.com/gtag/js?id=' + account);
    }

    if (meta) {
      var fbq = window.fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments);
      };
      window._fbq = fbq;
      fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = [];
      // Off: Meta must not collect button clicks or page contents by itself.
      fbq('set', 'autoConfig', false, meta);
      fbq('init', meta);
      if (signupId) fbq('track', 'CompleteRegistration', {}, { eventID: signupId });
      else fbq('track', 'PageView');
      addScript('https://connect.facebook.net/en_US/fbevents.js');
    }
  }

  function clearMeasurement() {
    var parts = location.hostname.split('.');
    document.cookie.split(';').forEach(function (pair) {
      var name = pair.split('=')[0].trim();
      if (!/^(_gcl|_gac|_fbp|_fbc)/.test(name)) return;
      var expired = name + '=; Max-Age=0; path=/';
      document.cookie = expired;
      for (var i = 0; i < parts.length - 1; i++) document.cookie = expired + '; domain=' + parts.slice(i).join('.');
    });
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (/^(_gcl|_fbp|_fbc|lastExternalReferrer)/.test(k)) localStorage.removeItem(k);
      });
    } catch (e) { /* nothing stored */ }
  }

  // /account-created/: opened by the app after a new owner's property is saved.
  // It never asks; it only acts on a yes already given on this domain.
  if (document.documentElement.hasAttribute('data-account-created')) {
    var id = new URLSearchParams(location.search).get('id') || '';
    if (/^[\w-]{8,64}$/.test(id) && readChoice() === 'yes') load(id);
    return;
  }

  var text = ro ? {
    title: 'Ne lași să măsurăm reclamele?',
    body: 'Doar cu acordul tău, ' + services + (google && meta ? ' pun' : ' pune') + ' cookie-uri și ' + (google && meta ? 'primesc' : 'primește') +
      ' date despre vizita ta, ca să aflăm ce reclame ne aduc conturi noi. Site-ul merge la fel dacă refuzi.',
    change: 'Te poți răzgândi oricând din „Setări cookie-uri”, în josul paginii.',
    yesNow: 'Acum: ai acceptat.', noNow: 'Acum: ai refuzat.',
    more: 'Politica de confidențialitate', no: 'Refuz', yes: 'Accept'
  } : {
    title: 'May we measure our ads?',
    body: 'Only if you agree, ' + services + (google && meta ? ' set' : ' sets') + ' cookies and ' + (google && meta ? 'receive' : 'receives') +
      ' data about your visit, so we can see which ads bring new accounts. The site works the same if you refuse.',
    change: 'You can change your mind at any time under “Cookie settings” at the bottom of the page.',
    yesNow: 'Right now: you accepted.', noNow: 'Right now: you refused.',
    more: 'Privacy policy', no: 'Refuse', yes: 'Accept'
  };
  var banner = null;
  var opener = null;

  function el(tag, cls, content) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content) node.textContent = content;
    return node;
  }

  function closeBanner() {
    if (!banner) return;
    banner.remove();
    banner = null;
    document.body.style.paddingBottom = '';
    if (opener) opener.focus();
    opener = null;
  }

  function decide(choice) {
    var before = readChoice();
    saveChoice(choice);
    if (choice === 'yes') load();
    else {
      clearMeasurement();
      // Tags already running can only be stopped by loading the page again.
      if (loaded || before === 'yes') { location.reload(); return; }
    }
    closeBanner();
  }

  function openBanner(from) {
    if (banner) { banner.focus(); return; }
    opener = from || null;
    var now = readChoice();
    banner = el('section', 'consent');
    banner.tabIndex = -1;
    banner.setAttribute('aria-labelledby', 'consent-title');
    var title = el('h2', '', text.title);
    title.id = 'consent-title';
    var more = el('a', 'text-link', text.more);
    more.href = 'https://app.stayora.ro/legal/' + (ro ? 'ro' : 'en') + '/privacy.html';
    var change = el('p', '', (now ? (now === 'yes' ? text.yesNow : text.noNow) + ' ' : '') + text.change + ' ');
    change.appendChild(more);
    var buttons = el('div', 'consent-buttons');
    [['no', text.no], ['yes', text.yes]].forEach(function (b) {
      var button = el('button', 'btn btn--quiet', b[1]);
      button.type = 'button';
      button.addEventListener('click', function () { decide(b[0]); });
      buttons.appendChild(button);
    });
    [title, el('p', '', text.body), change, buttons].forEach(function (n) { banner.appendChild(n); });
    // First in the page, so the keyboard reaches it first.
    document.body.insertBefore(banner, document.body.firstChild);
    // Room to scroll the footer out from under the banner.
    document.body.style.paddingBottom = banner.offsetHeight + 32 + 'px';
    if (opener) banner.focus();
  }

  if (readChoice() === 'yes') load();

  document.addEventListener('DOMContentLoaded', function () {
    var link = document.querySelector('.cookie-settings');
    if (link) {
      link.hidden = false;
      link.querySelector('button').addEventListener('click', function (e) { openBanner(e.currentTarget); });
    }
    if (!readChoice()) openBanner();
  });
})();
