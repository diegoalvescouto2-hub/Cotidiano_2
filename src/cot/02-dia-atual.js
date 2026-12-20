/* ---------- dia atual ---------- */
const dia = () => hoje(),
  comidoHoje = () => itensComidos(ST.eventos, perfil, dia());
const nomeP = (i) => nomes()[i] || ["Diego", "Tamires"][i];
function progresso() {
  const X = XX(),
    c = comidoHoje(),
    G = goals(X, dia()),
    s = sum(X, c.itens);
  return { X, c, G, s };
}
