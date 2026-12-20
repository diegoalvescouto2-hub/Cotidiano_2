const C=require('./core.full.js'),snap=require('./default_snapshot.json');
let ok=0,bad=0;const T=(nome,fn)=>{try{fn();console.log('OK     ',nome);ok++}catch(e){console.log('FALHOU ',nome,'→',e.message);bad++}};
const eq=(a,b,m,tol=1e-6)=>{if(!(Math.abs(a-b)<=tol))throw new Error((m||'')+` esperado ${b}, veio ${a}`)};
const X=C.buildX(snap,[],0,'2026-12-18');
T('1. substituição equivalente em proteína',()=>{const r=C.substitutos(X,['Peito de frango assado',162],'Proteina',{mesmo:1});if(!r.lista.length)throw new Error('lista vazia');
for(const c of r.lista.slice(0,8))eq(c.prot,r.original.prot,c.n,1e-6)});
T('2. delta de custo (substituto − original)',()=>{const r=C.substitutos(X,['Peito de frango assado',162],'Proteina',{mesmo:0,modo:'preco',mostrarTodos:1});const c=r.lista.find(x=>x.c!=null);if(!c)throw new Error('sem candidato com preço');
eq(c.dC,C.cost(X,c.n,c.g)-C.cost(X,'Peito de frango assado',162),'dC');eq(c.ecoMes,-c.dC*30,'ecoMes')});
T('3. merge idempotente',()=>{const a=[C.ev(0,'agua',{ml:200})],b=[...a,C.ev(1,'agua',{ml:300})];const m1=C.mescla(a,b),m2=C.mescla(m1.eventos,b);if(m1.novos!==1||m2.novos!==0||m2.eventos.length!==2)throw new Error(JSON.stringify([m1.novos,m2.novos,m2.eventos.length]))});
T('4. anula de evento',()=>{const e=C.ev(0,'gasto',{quem:'D',valor:10,descricao:'x',categoria:'lazer'}),an=C.ev(0,'anula',{ref:e.id}),L=C.ativos([e,an]);if(L.length)throw new Error('evento anulado continua ativo');if(C.ativos([e]).length!==1)throw new Error('sem anula deveria ficar')});
T('5. projeção de meta (proj/mesesAte)',()=>{eq(C.proj(1000,1,100,0),2200,'sem juros');eq(C.proj(1000,1,100,1),1000*1.01**12+100*((1.01**12-1)/.01),'com juros');const m=C.mesesAte(1000,5000,200,0);if(m!==20)throw new Error('mesesAte='+m);
const j=C.mesesAte(1000,5000,200,1);if(!(j<20&&C.proj(1000,j/12,200,1)>=5000))throw new Error('juros '+j)});
T('6. orçamento e metas batem com o original (smoke)',()=>{const r=C.orc(X);if(!isFinite(r.l4)||!isFinite(r.ld))throw new Error('NaN');const g=C.goals(X,'2026-12-18');if(!(g.avg>800&&g.prot>100))throw new Error(JSON.stringify(g))});
T('7. estoque: compra + comi repõem/consomem',()=>{const e1=C.ev(0,'compra',{itens:[{nome:'Peito de frango assado',qtd:1000,valorPago:20,k:'d|Peito de frango assado',o:'Peito de frango KG'}],total:20}),
e1b={...e1,t:'2026-12-19T10:00:00-03:00',d:'2026-12-19'};const Y=C.buildX(snap,[e1b],0,'2026-12-19');eq(Y.stock['Peito de frango assado'],1375+1000,'estoque');if(Y.db['Peito de frango assado']!=='2026-12-19'||Y.bought!=='2026-12-19')throw new Error('db/bought')});
T('8. backup do painel antigo é aproveitado',()=>{const b=require('./base.json');b.alvos={casa:50000};const s=C.snapDeBackup(b);if(!C.validaSnap(s))throw new Error('snapshot inválido');if(s.menu0.length!==b.menu.length||s.house.length!==b.house.length||!s.prices||s.orc.meta.casa[0]!==2030.5)throw new Error('campos');const Y=C.buildX(s,[],1,'2026-12-18');if(!(C.orc(Y).E>0))throw new Error('orc')});
T('9. revisão semanal cruza dieta e dinheiro',()=>{const d='2026-12-18',E=[C.ev(0,'refeicao',{refeicao:'Almoço',itens:[['Peito de frango assado',300]]},d),C.ev(0,'compra',{itens:[],total:100},'2026-12-15'),C.ev(0,'compra',{itens:[],total:50},'2026-12-01'),C.ev(0,'gasto',{quem:'D',valor:30,descricao:'x',categoria:'lazer'},d),C.ev('casal','aporte',{valor:200},d)];
const XI=i=>C.buildX(snap,E,i,d),r=C.revisaoSemana(XI,E,d,[0,1],['D','T','J']);
if(r.ini!=='2026-12-12')throw new Error('ini '+r.ini);if(r.mercado.gasto!==100||r.mercado.n!==1)throw new Error('mercado '+JSON.stringify(r.mercado));eq(r.mercado.orc,C.mercado(XI(0)).total*7/30,'orc');
if(r.lazer.gasto!==30||r.aporte!==200)throw new Error('lazer/aporte');if(r.dieta[0].reg!==1||r.dieta[1].reg!==0)throw new Error('dieta '+JSON.stringify(r.dieta));
if(!r.texto||/NaN|undefined/.test(r.texto))throw new Error(r.texto);const v=C.revisaoSemana(XI,[],d,[0],['D']);if(!v.texto.startsWith('Ainda há pouco'))throw new Error('vazio: '+v.texto)});
T('10. lacunas do cardápio e sugestões por modo',()=>{const m=snap.menu0,A=C.lacunas(X,m),L=A.filter(x=>!x.sd);if(!A.some(x=>x.sd)||A.some(x=>x.sd&&x.t>0))throw new Error('sd');if(!L.length)throw new Error('sem lacunas');
for(const x of L){if(!(x.falta>0)||Math.abs(x.t+x.falta-x.goal)>1e-9||x.pc>=1)throw new Error('lacuna '+x.k);if(['Kcal','Sodio','Cloreto'].includes(x.k))throw new Error('não deveria listar '+x.k)}
for(let i=1;i<L.length;i++)if(L[i].pc<L[i-1].pc)throw new Error('ordem');
const k=L[0].k;for(const modo of['barato','custo','qtd','kcal']){const r=C.sugestoes(X,m,L,k,modo);if(!r.lista.length)throw new Error(modo+' vazio');
for(const a of r.lista)if(!(a.cs[0].k==k&&a.cs[0].v>0))throw new Error(modo+' nutriente');
if(modo=='barato'||modo=='custo')for(const a of r.lista)if(a.c==null)throw new Error('sem preço em '+modo);
const ch={barato:a=>a.c,custo:a=>a.cFill,qtd:a=>-a.fr,kcal:a=>-a.kb}[modo];for(let i=1;i<r.lista.length;i++)if(ch(r.lista[i])<ch(r.lista[i-1])-1e-12)throw new Error('ordem '+modo)}
const q=C.sugestoes(X,m,L,k,'qtd').lista[0];if(q.gFill!=null){const v=C.val(q.n,q.gFill,k);eq(v,L[0].falta,'gramas que fecham a falta',1e-6)}
const T2=C.sugestoes(X,m,L,null,'qtd').lista[0];if(!(T2.nj>=1&&T2.ben>0&&T2.ben<=100))throw new Error('todas '+JSON.stringify(T2.ben));
const todos=C.sugestoes(X,m,[],null,'qtd');if(todos.lista.length)throw new Error('sem lacunas deveria vir vazio')});
T('11. dia "fora de casa" não baixa estoque, mas a refeição conta',()=>{const d='2026-12-19',n='Peito de frango assado',R=(x,E)=>C.buildX(snap,E,x,d),r={refeicao:'Almoço',itens:[[n,200]]},
const0=R(0,[]).stock[n],a=C.ev(0,'refeicao',r,d),F=C.ev(0,'fora',{},d);
if(!(R(0,[a]).stock[n]<const0))throw new Error('dia normal deveria baixar');
eq(R(0,[a,F]).stock[n],const0,'fora não baixa');
if(!(R(0,[a,F,C.ev(0,'anula',{ref:F.id})]).stock[n]<const0))throw new Error('desfazer deveria voltar a baixar');
const b=C.ev(1,'refeicao',r,d);if(!(R(0,[F,b]).stock[n]<const0))throw new Error('fora do perfil 0 não vale para o perfil 1');
if(C.itensComidos([a,F],0,d).itens.length!==1)throw new Error('refeição deve continuar contando')});
console.log(`\n${ok} OK, ${bad} FALHOU`);process.exit(bad?1:0);
