/* Statistiques de visite TerangaFlow : sans cookie, sans adresse IP, sans identifiant.
   Enregistre seulement : la page, le site d'origine, le type d'appareil, la langue du navigateur
   et si c'est la première page de la visite. Respecte « Ne pas me suivre » (Do Not Track).
   Ignoré en local (fichier ou localhost) sauf avec ?suivi=1, et sur l'appareil de l'administrateur. */
(function () {
  try {
    var force = /[?&]suivi=1\b/.test(location.search);
    if (!force && (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))) return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    try { if (localStorage.getItem('tf-nosuivi')) return; } catch (e) {}

    var nouvelle = false;
    try { if (!sessionStorage.getItem('tf-visite')) { sessionStorage.setItem('tf-visite', '1'); nouvelle = true; } } catch (e) { nouvelle = true; }

    var source = null, m = location.search.match(/[?&]utm_source=([^&#]+)/);
    if (m) source = decodeURIComponent(m[1]).slice(0, 120);
    else if (document.referrer) {
      try { var h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h && h !== location.hostname.replace(/^www\./, '')) source = h.slice(0, 120); } catch (e) {}
    }
    var w = Math.min(screen.width || innerWidth, innerWidth || screen.width);
    var page = (location.pathname.split('/').pop() || 'index.html').slice(0, 200);
    if (page === '') page = 'index.html';

    fetch('https://wervtqwyvofancofbfro.supabase.co/rest/v1/visites', {
      method: 'POST', keepalive: true,
      headers: {
        apikey: 'sb_publishable_0HnAI0qtaT8ayVEHcIm0tQ_0WscXYAf',
        Authorization: 'Bearer sb_publishable_0HnAI0qtaT8ayVEHcIm0tQ_0WscXYAf',
        'Content-Type': 'application/json', Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        page: page, source: source, nouvelle_session: nouvelle,
        appareil: w < 768 ? 'mobile' : w < 1100 ? 'tablette' : 'ordinateur',
        langue: (navigator.language || '').slice(0, 12) || null
      })
    }).catch(function () {});
  } catch (e) {}
})();
