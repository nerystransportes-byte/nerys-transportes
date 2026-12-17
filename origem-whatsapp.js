/* Google Ads: tag e conversao de contato no clique de WhatsApp/telefone. */
(function () {
  'use strict';
  var tagId = 'AW-18077127422';
  var sendTo = 'AW-18077127422/65IUCITe-eQcEP6l7KtD';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.appendChild(s);
  }
  window.gtag('js', new Date());
  window.gtag('config', tagId);
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (href.indexOf('https://wa.me/5512981345142') === 0 || href.indexOf('tel:+5512981345142') === 0) {
      window.gtag('event', 'conversion', { send_to: sendTo, value: 1.0, currency: 'BRL' });
    }
  }, true);
})();

/* Origem do pedido de orçamento, sem enviar eventos a terceiros. */
(function () {
  'use strict';
  var labels = {
    chatgpt: 'Vim pelo ChatGPT.',
    google: 'Vim pelo Google.',
    profile: 'Vim pelo Perfil da Nerys no Google.',
    ads: 'Vim por um anúncio no Google.'
  };
  var query = new URLSearchParams(window.location.search);
  var tagged = (query.get('utm_source') || '').trim().toLowerCase();
  var explicit = (query.get('origem') || '').trim().toLowerCase();
  var medium = (query.get('utm_medium') || '').trim().toLowerCase();
  var ref = null;
  try { if (document.referrer) ref = new URL(document.referrer); } catch (err) {}
  function isGoogle(host) {
    return /^(?:(?:www|maps)\.)?google\.(?:com(?:\.[a-z]{2})?|[a-z]{2}|co\.[a-z]{2})$/.test(host);
  }
  function isChatGPT(host) {
    return /^(?:www\.)?chatgpt\.com$/.test(host) || host === 'chat.openai.com';
  }
  var source = '';
  if (explicit === 'perfil-google' || tagged === 'google_business_profile') source = 'profile';
  else if (explicit === 'chatgpt' || tagged === 'chatgpt' || isChatGPT(tagged)) source = 'chatgpt';
  else if (query.get('gclid') || query.get('gbraid') || query.get('wbraid') ||
    ((tagged === 'google' || isGoogle(tagged)) && /^(cpc|ppc|paidsearch|paid_search)$/.test(medium))) source = 'ads';
  else if (explicit === 'google' || tagged === 'google' || isGoogle(tagged)) source = 'google';
  else if (tagged || explicit) source = '';
  else if (ref && isChatGPT(ref.hostname)) source = 'chatgpt';
  else if (ref && isGoogle(ref.hostname)) source = 'google';
  try {
    if (source) sessionStorage.setItem('nerys:origem-orcamento', source);
    else if (!tagged && !explicit && ref && ref.origin === window.location.origin) {
      var saved = sessionStorage.getItem('nerys:origem-orcamento');
      if (Object.prototype.hasOwnProperty.call(labels, saved)) source = saved;
    } else {
      sessionStorage.removeItem('nerys:origem-orcamento');
    }
  } catch (err) {}
  window.nerysMensagemOrcamento = function (message) {
    return source ? message + '\n\n' + labels[source] : message;
  };
  if (!source) return;
  document.querySelectorAll('a[data-nerys-orcamento][href^="https://wa.me/5512981345142"]').forEach(function (link) {
    var url = new URL(link.href);
    if (url.hostname !== 'wa.me' || url.pathname !== '/5512981345142') return;
    var message = url.searchParams.get('text');
    if (!message) return;
    url.searchParams.set('text', window.nerysMensagemOrcamento(message));
    link.href = url.toString();
  });
})();
