/* ---------- PERFIL E METAS ---------- */
function V_perfil() {
  const s = SN(),
    P = PR(),
    M = s.metas[pf];
  return (
    `<header class="hero"><h1>Perfil</h1><div data-live="perfil">${LIVE.perfil()}</div></header>` +
    `<div class="c"><label>Nome deste perfil<input data-c="pname" value="${esc(s.names[pf])}" maxlength="20"></label><label>Sexo (cálculo de calorias)<select data-c="sexo"><option value="M">Masculino</option><option value="F" ${P.sexo == "F" ? "selected" : ""}>Feminino</option></select></label><label>Quando este cardápio é consumido (só afeta compras e custo)<select data-c="freq">${[
      [1, "Todos os dias"],
      [0.5, "Dia sim, dia não"],
    ]
      .map(([v, t]) => `<option value="${v}" ${(s.freq[pf] || 1) == v ? "selected" : ""}>${t}</option>`)
      .join("")}</select></label>
<label>Dias entre compras<select data-c="days">${[...new Set([7, 14, 15, 30, s.days])]
      .sort((a, b) => a - b)
      .map((v) => `<option ${v == s.days ? "selected" : ""}>${v}</option>`)
      .join("")}</select></label></div>` +
    det(
      "perfil",
      "Perfil e metas",
      `<div class="f">${PFK.map(([k, l]) => inp(l, P[k], "prof", `data-k="${k}"`)).join("")}</div><small>O peso usado nas metas é o último registrado.</small><h2>Treino por dia</h2>${P.semana.map((d, i) => `<div class="f"><label>${DIAS[i]}<select data-c="week" data-i="${i}">${["Descanso", ...P.treino.map((t) => t[0])].map((o) => `<option ${o == d[0] ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>${inp("Minutos", d[1], "min", `data-i="${i}"`)}</div>`).join("")}`,
    ) +
    det(
      "nut",
      "Metas de nutrientes",
      M.filter((m) => m[0] != "Kcal")
        .map((m) =>
          inp(
            `${esc(m[1])} (${esc(m[3])}${m[4] == null ? " por kg" : ""})`,
            m[4] ?? m[5],
            "meta",
            `data-k="${m[0]}"`,
          ),
        )
        .join(""),
    ) +
    det(
      "peso",
      "Peso e cintura por semana",
      `<div class="f">${inp("Semana (0 = início)", "", "x", 'id="lw"')}${inp("Peso (kg)", "", "x", 'id="lp"')}${inp("Cintura (cm)", "", "x", 'id="lc"')}<button class="p" data-a="log">Registrar</button></div>${s.log[pf].map((x) => `<div class="r"><span>Semana ${f(x.w)}</span><span>${x.p ? f(x.p, 1) + " kg" : ""} ${x.cm ? f(x.cm, 1) + " cm" : ""} <button data-a="dlog" data-i="${x.w}" aria-label="Remover semana ${x.w}">✕</button></span></div>`).join("") || "<small>Nenhum registro.</small>"}`,
    )
  );
}
