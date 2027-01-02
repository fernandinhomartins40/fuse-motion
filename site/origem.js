// De qual anúncio nosso a pessoa veio: o link traz fbclid (Meta) e utm_campaign. Fica só neste navegador, por 28 dias,
// e só sai junto com uma compra. O site não tem cookie nem código da Meta. Descrito em privacidade.html.
(() => {
  const CHAVE = "fusemotion-origem", VALIDADE = 28 * 864e5;
  window.origemDoAnuncio = () => {
    try {
      const o = JSON.parse(localStorage.getItem(CHAVE));
      if (o && Date.now() - o.em < VALIDADE) return { fbc: o.fbc, campanha: o.campanha };
      localStorage.removeItem(CHAVE);
    } catch { /* armazenamento bloqueado: a compra segue sem a origem */ }
    return {};
  };
  const q = new URLSearchParams(location.search), fbclid = q.get("fbclid"), campanha = q.get("utm_campaign");
  const antes = window.origemDoAnuncio();
  if (!fbclid && !campanha) return;
  const em = Date.now();
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ em, fbc: fbclid ? `fb.1.${em}.${fbclid}` : antes.fbc, campanha: campanha || antes.campanha }));
  } catch { /* idem */ }
})();
