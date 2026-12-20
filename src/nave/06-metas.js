/* ---------- METAS ---------- */
function V_metas(so) {
  const prev = MODO == "prev",
    { fim } = J(),
    X = XI(0),
    r = orc(X),
    ev = EV(),
    j = X.orc.juros;
  const finan = MET.map(([k, nm, rk]) => {
    const pv = saldoMeta(X, NS.eventos, k),
      al = X.alvos[k],
      ano = X.orc.meta[k][1],
      ap = ev.filter((e) => e.tipo == "aporte" && e.v.meta == k && e.d <= fim),
      p0 = ap[0]?.d,
      meses = p0 ? Math.max(1, diasEntre(p0, fim) / 30) : 0,
      real = meses ? ap.reduce((s, e) => s + n0(e.v.valor), 0) / meses : 0;
    const mr = al ? mesesAte(pv, al, real, j) : null,
      mp = al ? mesesAte(pv, al, r[rk], j) : null,
      dt = (m) =>
        m == null
          ? "fora de alcance"
          : m == 0
            ? "alvo atingido"
            : br(addDM(fim, m)) + "/" + addDM(fim, m).slice(0, 4) + ` (${m} ${m == 1 ? "mês" : "meses"})`,
      pc = al ? Math.min(100, (pv / al) * 100) : 0;
    return `<div class="c"><h2>${nm}</h2><div class="r"><span>Saldo hoje</span><b>${R0(pv)}</b></div>${al ? `<div class="bar" role="progressbar" aria-label="${nm}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(pc)}"><i style="width:${pc}%"></i></div><small>${f(Math.floor(pc))}% de ${R0(al)} · faltam ${R0(Math.max(0, al - pv))}</small>` : "<small>Sem alvo definido (opcional).</small>"}${prev ? `<div class="r"><span>Aporte planejado</span><b>${R0(r[rk])}/mês</b></div><div class="r"><span>Projeção em ${f(ano)} ano(s)</span><b>${R0(proj(X.orc.meta[k][0], ano, r[rk], j))}</b></div>${al ? `<div class="r"><span>Atinge o alvo (planejado)</span><b>${dt(mesesAte(X.orc.meta[k][0], al, r[rk], j))}</b></div>` : ""}` : `<div class="r"><span>Ritmo real</span><b>${p0 ? R0(real) + "/mês" : "sem aportes"}</b></div><div class="r"><span>Projeção no ritmo real</span><b>${R0(proj(pv, ano, real, j))}</b></div>${al ? `<div class="r"><span>Atinge o alvo (ritmo real)</span><b>${p0 ? dt(mr) : "—"}</b></div>` : ""}`}</div>`;
  }).join("");
  const dm = ps()
    .map((i) => {
      const Y = XI(i);
      if (prev) {
        const P_ = Y.prof,
          mg = P_.inicial * (1 - P_.gordura / 100),
          a = mg / (1 - P_.alvo / 100),
          sm = P_.perda > 0 ? Math.ceil((P_.inicial - a) / P_.perda) : null;
        return `<div class="c"><h2>Peso · ${esc(nomeP(i))} (plano)</h2><div class="r"><span>Inicial</span><b>${f(P_.inicial, 1)} kg</b></div><div class="r"><span>Peso-alvo estimado</span><b>${f(a, 1)} kg</b></div><div class="r"><span>Plano</span><b>${f(P_.perda, 2)} kg/sem</b></div><div class="r"><span>Chega ao alvo</span><b>${sm ? `em ~${sm} semanas` : "—"}</b></div></div>`;
      }
      const pc = pace(Y),
        u = Y.log.filter((x) => x.p).pop(),
        P_ = Y.prof;
      if (!u)
        return `<div class="c"><h2>Peso · ${esc(nomeP(i))}</h2><small>Sem pesagens ainda.</small></div>`;
      const mag = u.p * (1 - P_.gordura / 100),
        alvoP = mag / (1 - P_.alvo / 100),
        falta = u.p - alvoP,
        sem = pc.real > 0 && falta > 0 ? Math.ceil(falta / pc.real) : null;
      return `<div class="c"><h2>Peso · ${esc(nomeP(i))}</h2><div class="r"><span>Atual</span><b>${f(u.p, 1)} kg</b></div><div class="r"><span>Peso-alvo estimado (${f(P_.alvo)}% de gordura)</span><b>${f(alvoP, 1)} kg</b></div><div class="r"><span>Ritmo real</span><b>${pc.real != null ? f(pc.real, 2) + " kg/sem" : "—"}</b></div><div class="r"><span>Plano</span><b>${f(P_.perda, 2)} kg/sem</b></div><div class="r"><span>Chega ao alvo</span><b>${falta <= 0 ? "alvo atingido" : sem ? `em ~${sem} semanas (${br(addD(fim, sem * 7))}/${addD(fim, sem * 7).slice(0, 4)})` : "sem queda no ritmo atual"}</b></div></div>`;
    })
    .join("");
  return `<div class="grade">${so == "peso" ? "" : finan}${so == "fin" ? "" : dm}</div>`;
}
const addDM = (d, m) => {
  const x = new Date(Date.parse(d));
  x.setUTCMonth(x.getUTCMonth() + m);
  return x.toISOString().slice(0, 10);
};
