# MIGRACAO — checklist anti-perda (marque [x] ao concluir cada item)
Aba nova ← origem (app:tela). Ações = valores de `data-a`/`data-bk`/`data-sy`.

## Hoje ← cotidiano:Hoje (V_hoje)
- [x] refeições + `comi` (acaoComi), `item`/`igsalva` (ajustar gramas), `exclui`, `trocar` (+ substituidor: crit,f1..f4,modo,subsel,aplica,nutk)
- [x] `fora` / `forapick` / `forasalva` (fora do plano), `descobrir` / `descpick` / `descgo`, `falta`
- [x] `peso` (peso+cintura), `gastei`/`gsalva`/`quem`, `guardei`/`asalva`, `desfaz`/`undo` (barra de desfazer), `okpaid`/tick (marcas de compra no card)
## Comida
- [x] Registrar ← cot:Compras (V_compras: tick/paid, `fin`, `precopick`/`precosalva`) + casa + conf:Cardápio (V_cardapio: add,del,pickf,prod,dobrar,copy,copy2,odiv…) + conf:Preços (V_precos, lista da casa)
- [x] Analisar ← nave:Dieta (V_dieta) + nave:Compras/custo (V_compras, V_compras_prev; `cfg`/produto)
## Dinheiro
- [x] (Etapa 3: página única, sem sub-abas) Registrar ← cot:Dinheiro (V_dinheiro: `gastei`,`entrou`/`esalva`/`quem2`,`guardei`/`asalva` + valor ideal `am`,`paguei`/`pago`, `pdflanc`, lançamentos)
- [x] Analisar ← nave:Dinheiro (V_dinheiro) + nave:Metas (V_metas) + conf:Orçamento (V_orc)
## Semana ← nave:Visão (V_visao, V_visao_prev)
- [x] panorama, dinheiro da semana, comparação, peso, dias, destaques + `cartao` (cartão WhatsApp)
## Mais
- [x] (Etapa 2) cot:Eu (V_eu): nomes, `tema`, `exportar`, `impcfg`/`rest`, `bkp`, nuvem
- [x] (Etapa 2) conf:Perfil/metas (V_perfil: cfgi,cfgx…) + conf:Ajustes (V_ajustes: exp,imp,okimp,reset,reset2,log,dlog,okh,delh,xlsx…) + migração do painel antigo
- [x] (Etapa 2) nave:Dados (V_dados: `impold`,`impreg`,`limpa`,`limpa2`,`okbkp`,`xlsx`,`rest`,`bkp`)
- [x] (Etapa 2) shell: backup de tudo (`data-bk`: exp/imp/ok/x), sync nuvem (`data-sy`), aviso de nova versão
## Controles compartilhados
- [x] (Etapa 1) Perfil (Diego|Tamires|Casal) no topo (`pf`) ; Real|Previsto (`modo`) e período (`per`: 7/30/tudo) só em Analisar/Semana
## Rotas
- [x] (Etapa 1) #hoje #comida #dinheiro #semana #mais ; aliases #cotidiano→hoje, #nave-mae→semana, #configurador→mais
## Dados salvos (não migrar; só ler)
- [x] cotidiano-painel-v1, nave-mae-v1, configurador-v1 (+ -aba/-perfil/-backup, nave-modo/-perfil/-per/-aba), app-ultimo, painel-backup-total


## Estado final (Etapas 0–6 concluídas)
- Dinheiro: página única (lançar + análise + orçamento); Metas do cotidiano removidas por duplicarem nave:metasfin; peso das Metas foi para Comida > Analisar (metaspeso).
- Comida: Registrar unificado (compras/casa + cardápio + preços, um só resumo cada); Analisar = Dieta + Compras + peso.
- Removidos: `pessoas`, `stat`, `COR`, handlers `pf` mortos, tela `metas` combinada, cartão Tema duplicado.
