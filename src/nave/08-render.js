/* ---------- render ---------- */
const segs = (per) =>
  `<div class="segs"><div class="seg" role="group" aria-label="Previsto ou real">${[
    ["real", "Real"],
    ["prev", "Previsto"],
  ]
    .map(([v, t]) => `<button data-a="modo" data-v="${v}" class="${MODO == v ? "on" : ""}" aria-pressed="${MODO == v}">${t}</button>`)
    .join("")}</div>${
    per && MODO == "real"
      ? `<div class="seg" role="group" aria-label="Período">${[
          ["7", "7 d"],
          ["30", "30 d"],
          ["90", "90 d"],
          ["all", "Tudo"],
        ]
          .map(([v, t]) => `<button data-a="per" data-v="${v}" class="${PERIODO == v ? "on" : ""}" aria-pressed="${PERIODO == v}">${t}</button>`)
          .join("")}</div>`
      : ""
  }</div>`;
const VIEWS = { visao: V_visao, dieta: V_dieta, compras: V_compras, dinheiro: V_dinheiro, metasfin: () => V_metas("fin"), metaspeso: () => V_metas("peso"), dados: V_dados };
function view(n, per) {
  if (n == "seg") return segs(per);
  tab = n;
  try {
    return VIEWS[n]();
  } catch (e) {
    console.error(e);
    return '<div class="c"><p>Não consegui montar esta tela com os dados atuais.</p></div>';
  }
}
function setPerfil(p) {
  const q = p == "c" ? "c" : +p;
  if (q !== P) {
    P = q;
    CXS = {};
  }
}
function render() {
  HOST.paint();
}
API.view = view;
API.setPerfil = setPerfil;
API.snap = () => NS.snap;
API.aplica = (s) => {
  const n = JSON.parse(JSON.stringify(s));
  delete n.cfgT;
  NS.snap = n;
  save();
};
API.nome = (i) => nomeP(i);
