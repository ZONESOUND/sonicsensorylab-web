// A local or archived copy of the production build must never send traffic.
(() => {
  const id = document.currentScript.dataset.measurementId;
  if (location.origin !== 'https://sonicsensorylab.art' || !/^G-[A-Z0-9]{10}$/.test(id)) return;

  const key = 'ssl.analytics.v1';
  const notice = document.getElementById('analytics-notice');
  const settings = document.getElementById('analytics-settings');
  const allow = document.getElementById('analytics-allow');
  const decline = document.getElementById('analytics-decline');
  const optOut = 'ga-disable-' + id;
  const noAds = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  let started = false;
  let choice;

  function read() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function gtag() { window.dataLayer.push(arguments); }

  function enable() {
    window[optOut] = false;
    if (started) {
      gtag('consent', 'update', { ...noAds, analytics_storage: 'granted' });
      return;
    }
    started = true;
    // Keep campaign names, never arbitrary query strings, hashes or external referrer paths.
    const page = new URL(document.querySelector('link[rel="canonical"]').href);
    const params = new URLSearchParams(location.search);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign']) {
      const value = params.get(name);
      if (value && /^[\p{L}\p{N} ._-]{1,80}$/u.test(value) && !/\d{7}/.test(value)) page.searchParams.set(name, value);
    }
    let referrer = '';
    if (/^https?:\/\//.test(document.referrer)) {
      const from = new URL(document.referrer);
      referrer = from.origin + (from.origin === location.origin ? from.pathname : '/');
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', { ...noAds, analytics_storage: 'denied' });
    gtag('consent', 'update', { ...noAds, analytics_storage: 'granted' });
    // The stream may start on 'js'. Set privacy and URL options before the first hit.
    gtag('set', {
      page_location: page.href,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_flags: 'SameSite=Lax;Secure'
    });
    // Static pages receive one automatic page_view per document.
    gtag('js', new Date());
    gtag('config', id);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  function disable() {
    window[optOut] = true;
    if (started) gtag('consent', 'update', { ...noAds, analytics_storage: 'denied' });
    try {
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        const expired = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = expired;
        document.cookie = expired + '; Domain=' + location.hostname;
      }
    } catch { /* Cookies may be blocked by the browser. */ }
  }

  function display(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
    allow.setAttribute('aria-pressed', String(choice === 'yes'));
    decline.setAttribute('aria-pressed', String(choice === 'no'));
  }

  function apply(value) {
    if (choice !== value) {
      if (value === 'yes') enable();
      else if (choice === 'yes' || value === 'no') disable();
      choice = value;
    }
    display(value !== 'yes' && value !== 'no');
  }

  function select(value) {
    try { localStorage.setItem(key, value); } catch { /* Respect this choice for the current page. */ }
    const restore = choice === 'yes' || choice === 'no';
    apply(value);
    if (restore) settings.focus({ preventScroll: true });
  }

  document.querySelector('[data-privacy-links]').append(settings);
  settings.hidden = false;
  settings.addEventListener('click', () => {
    display(true);
    (choice === 'yes' ? decline : allow).focus({ preventScroll: true });
  });
  allow.addEventListener('click', () => select('yes'));
  decline.addEventListener('click', () => select('no'));
  notice.addEventListener('keydown', event => {
    if (event.key === 'Escape' && choice) {
      display(false);
      settings.focus({ preventScroll: true });
    }
  });
  window.addEventListener('storage', e => { if (!e.key || e.key === key) apply(read()); });
  window.addEventListener('pageshow', e => { if (e.persisted) apply(read()); });
  apply(read());
  // Keep the home introduction above the consent strip on shorter displays.
  new ResizeObserver(() => {
    document.body.style.setProperty('--analytics-space', notice.offsetHeight + 'px');
  }).observe(notice);
})();
