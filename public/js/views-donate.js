/* Donate tab. The PayPal username and description come from the server, which reads them from variables. */
(function (root) {
  'use strict';
  const V = (root.Views = root.Views || {});
  let config = null;      // { paypalUsername, description } once loaded
  let loading = false;

  function load(A) {
    if (loading || config) return;
    loading = true;
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((c) => { config = { paypalUsername: c.paypalUsername || '', description: c.description || '' }; loading = false; A.renderView(); });
  }

  V.donate = {
    render(A) {
      if (!config) return '<div class="toolbar"><div><h2>Donate</h2></div></div><section class="panel donate"><p class="muted">Loading the donation details from the server. This page shows a PayPal button once they arrive.</p></section>';
      const user = config.paypalUsername;
      const link = user ? `https://www.paypal.com/paypalme/${encodeURIComponent(user)}` : '';
      return `
      <div class="toolbar"><div><h2>Donate</h2></div></div>
      <section class="panel donate">
        ${config.description ? `<p class="donate-text">${A.esc(config.description)}</p>` : '<p class="muted">No description has been set.</p>'}
        ${user
          ? `<a class="btn primary donate-btn" href="${A.esc(link)}" target="_blank" rel="noopener noreferrer">Donate with PayPal</a>
             <p class="muted small top">Opens PayPal in a new tab to ${A.esc(user)}.</p>`
          : `<p class="notice">No PayPal username is set yet. Add a <b>PAYPAL_USERNAME</b> variable in Cloudflare.</p>`}
      </section>`;
    },
    after(A) { load(A); },
  };
})(window);
