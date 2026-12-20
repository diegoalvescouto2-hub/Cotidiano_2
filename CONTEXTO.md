# CONTEXTO (leia primeiro; evita reexplorar o projeto)
Site único (PWA offline) com **5 abas** (barra única: Hoje | Comida | Dinheiro | Semana | Mais) e seletor de perfil no topo. As abas são compostas por `PLAN` em `shell.js` a partir das telas de 3 motores isolados: **cotidiano** (`cot`: registrar), **nave-mãe = Resumo** (`nave`: gráficos/análise) e **configurador** (`configurador`: cardápio, preços, orçamento, perfil).
## Abas (PLAN em shell.js)
- **Hoje** = cot:hoje. **Semana** = nave:seg + visao (inclui `cartao` WhatsApp). **Mais** = cot:eu, conf:perfil, conf:ajustes, nave:dados (+ backup de tudo e nuvem).
- **Dinheiro** (página única, sem sub-abas) = cot:dinheiro (lançar, lazer, últimos, PDF) → título "Análise do mês" → nave:seg + dinheiro + metasfin → conf:orcamento (planejar).
- **Comida** tem Registrar|Analisar. Registrar = cot:compras (inclui lista da casa) + conf:cardapio + conf:precos. Analisar = nave:seg + dieta + compras + metaspeso.
- Entrada `['h','Título']` no PLAN = cabeçalho de seção. `nave.V_metas(so)`: `"fin"` só metas financeiras, `"peso"` só peso, sem argumento = ambos.
- Rotas: `#hoje #comida #dinheiro #semana #mais`; aliases `#cotidiano→hoje #nave-mae→semana #configurador→mais`. Chaves salvas (lidas sem migração): `cotidiano-painel-v1`, `nave-mae-v1`, `configurador-v1`.
## Como trabalhar
- Edite só o arquivo da parte pedida em `src/<app>/NN-*.js` (a ordem numérica é a ordem de junção). `core.js` é compartilhado pelos 3 apps; `extras.css` = estilos novos, `orig.css` = tema base.
- `python3 build.py` → `out/` (site pronto; minifica com esbuild se existir). `node test.js` (lógica) e `python3 test_html.py` (headless, offline; roda build antes).
- `node gen_example.js` gera `out/exemplo-registros.json` (dados de exemplo; localStorage: cotidiano `cotidiano-painel-v1`, resumo `nave-mae-v1`, formato `{ver:1,snap,eventos,importados}`).
- Cada app roda isolado numa função (build.py troca `document.addEventListener` por `LST` e protege `render`). Não declare nomes globais fora do arquivo do app.
- Testes: `node test.js`, `python3 test_html.py` (inclui alvos de toque ≥ 38 px, botões com nome, PDF `%PDF`, cartão PNG). Entrega: `site_N.zip` = conteúdo de `out/` (sem exemplo-registros.json); `fontes_N.zip` = esta pasta `z/` sem `out/`.
## Modelo de dados
Tudo é lista de eventos `{id,t,d,perfil,tipo,v}` (append-only; `anula` com `v.ref` desfaz). Tipos: refeicao (v.refeicao,itens[[nome,g]],planejado,parcial,trocaDe), foraplano (alimento fora do plano ainda não comido; marcar vira refeicao parcial/planejado:false, desmarcar volta a foraplano), subst (troca; escopo hoje/padrao/comi), exclui (exclui item do cardápio só no dia), gasto, entrada, aporte, pagou, compra, preco, peso. `menuDia()` (core) aplica subst+exclui; `buildX()` monta o estado derivado; `ativos()` filtra anulados.
## Mapa de arquivos e funções
- **core.js**: pace, goals, price, sum, cover, need, today_list, mercado, orc, mesesAte, ev, ativos, mescla, menuDia, logPeso, aplicaPrecos, estoque, buildX, saldoMeta, itensComidos, totaisNutr, diasRegistrados, perfilNut, gramasEquiv, substitutos, combinar, faltas, resumoDia, sequencia, limiteLazer, lazerMes, conquistas, mensagemDomingo, snapDeBackup, validaSnap, eventosDePeso, revisaoSemana
- **shell.js**: bkAbre, bkLer, paint, vai, ponte, onDirty, espalha, PLAN/NAVMAP/ROTAS
- **sync.js**: tok, refresh, api, sync, cfgPut, pullCfg, cfgGet, dirty, inner, paint, loginUI, init, use

### src/cot/
- `00-base.js`: carrega, save
- `01-feedback.js`: festa, confete, desfazer, sheet
- `02-dia-atual.js`: progresso
- `03-hoje.js`: frase, itensRestantes, V_hoje, pesoCard, semanaPeso, acaoComi, checaMarcos
- `04-substituidor.js`: abreSub, renderSub, confirma, aplicaSub
- `05-fora-do-plano-descobrir-falt.js`: buscaHTML, buscaLista, abreFora, abreDescobrir, abreFalta
- `06-compras.js`: V_compras, fin
- `07-dinheiro.js`: V_dinheiro, abreGastei, telaGastei, gsalva, abreEntrou, telaEntrou
- `08-pdf-de-lancamentos-gerador-p.js`: pdfLanc, abreGuardei, asalva, abrePaguei
- `09-eu.js`: baixa, exportar, V_eu, lerArquivo, tratar, confirmaPend
- `10-render.js`: render

### src/nave/
- `00-base.js`: carrega, save, dadosDieta
- `01-componentes-de-grafico-svg-p.js`: linhas, barras, dupla, calor, rosca, cascata
- `02-visao-geral.js`: V_visao, V_visao_prev
- `03-dieta.js`: dietaDe, dietaPrev
- `04-compras-e-custo.js`: histPrecos, V_compras_prev, V_compras
- `05-dinheiro.js`: V_dinheiro
- `06-metas.js`: V_metas(so)
- `07-dados.js`: bake, V_dados, lerArqs, trata, fimImp, xlsx
- `08-render.js`: render
- `09-cartao-semanal-imagem.js`: cartaoCanvas, cartaoWhats

### src/configurador/
- `00-base.js`: garante, migra, carrega, cfgObj, save, festa, sheet (hero/inp/det/rowB/LIVE)
- `01-cardapio.js`: V_cardapio, foodForm, lista, preview
- `02-precos-e-lista-da-casa.js`: V_precos, precoForm, prodForm
- `03-perfil-e-metas.js`: V_perfil
- `04-orcamento.js`: V_orc
- `05-ajustes-backup-e-planilha.js`: V_ajustes, baixa, baixarBackup, tratar, confirmaImp, lerArquivo, exportX, importX
- `06-tela.js`: render
