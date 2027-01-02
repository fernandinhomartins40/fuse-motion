// Avisa o painel de campanhas da Fuse Agência das licenças novas pagas; ele repassa à Meta com o e-mail cifrado.
// Só pedidos feitos depois da política de privacidade (medir = 1). Renovação e pacote de estilos não contam.
// Nunca enviar nome, CPF/CNPJ ou senha.
export async function avisarVendas(db, { chave, url = "https://painel.fuseagencia.com.br/campanhas/api/vendas/evento" }) {
  if (!chave) return;
  // Painel fora do ar: tenta de novo na próxima rodada, por até 3 dias. O event_id impede contar duas vezes.
  const novas = db.prepare("SELECT id, email, valor, fbc, campanha FROM pedidos WHERE medir = 1 AND avisado = 0 AND renovou = 0 AND pacote IS NULL AND pago_em > datetime('now', '-3 days')").all();
  for (const p of novas) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${chave}` },
        body: JSON.stringify({
          origem: "fusemotion",
          evento: "compra",
          event_id: `fusemotion-compra-${p.id}`,
          email: p.email,
          valor: p.valor,
          moeda: "BRL",
          url: "https://fusemotion.com.br/comprar.html",
          fbc: p.fbc ?? undefined,
          campanha: p.campanha ?? undefined,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      db.prepare("UPDATE pedidos SET avisado = 1 WHERE id = ?").run(p.id);
    } catch (e) {
      console.error("Venda não avisada ao painel:", e.message);
    }
  }
}
