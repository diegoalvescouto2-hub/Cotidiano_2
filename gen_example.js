const C=require('./core.full.js'),fs=require('fs');
const base=JSON.parse(fs.readFileSync('default_snapshot.json','utf8'));
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const snap=JSON.parse(JSON.stringify(base));snap.t='2026-11-19T00:00:00-03:00';
snap.est={stock:{},hb:Object.fromEntries(Object.keys(base.est.hb).map(k=>[k,'2026-11-19'])),bought:'2026-11-19',db:{},t:snap.t};
const EVS=[];let n=0;const T=(d,h)=>`${d}T${h}:00-03:00`;
const push=(d,h,perfil,tipo,v)=>{const e={id:'ex-'+String(++n).padStart(4,'0'),t:T(d,h),d,perfil,tipo,v};EVS.push(e);return e};
const days=[];for(let d='2026-11-20';d<='2026-12-18';d=C.addD(d,1))days.push(d);
const horas={'Café da manhã':'08:10','Almoço':'12:40','Lanche':'16:05','Jantar':'20:15','Ceia':'22:00'};
const nome=i=>i==0?'Diego':'Tamires';
const find=(r,n)=>r.lista.find(x=>x.n==n);
for(const d of days){
 // eventos "de gestão" em dias específicos, antes das refeições do dia
 if(d=='2026-11-25'){ // troca no cardápio padrão: frango -> patinho (Diego)
   const X=C.buildX(snap,C.ativos(EVS),0,d),r=C.substitutos(X,['Peito de frango assado',162],'Proteina',{mesmo:0,modo:'preco',mostrarTodos:1}),c=r.lista.find(x=>x.n=='Patinho bovino grelhado')||r.lista[0];
   if(c)push(d,'07:00',0,'subst',{refeicao:'Almoço',de:['Peito de frango assado',162],para:[c.n,Math.round(c.g)],motivo:'preco',economia:+(c.eco||0).toFixed(3),economiaMes:+((c.eco||0)*30).toFixed(2),dNutriente:{kcal:c.dKcal,prot:c.dProt,custo:c.dC},escopo:'padrao',criterio:'Proteina'})}
 if(d=='2026-12-03'){const X=C.buildX(snap,C.ativos(EVS),1,d),r=C.substitutos(X,['Arroz integral cozido',200],'Kcal',{mesmo:1,modo:'preco',mostrarTodos:1}),c=r.lista.find(x=>x.c!=null);
   if(c)push(d,'07:00',1,'subst',{refeicao:'Almoço',de:['Arroz integral cozido',200],para:[c.n,Math.round(c.g)],motivo:'preco',economia:+(c.eco||0).toFixed(3),economiaMes:+((c.eco||0)*30).toFixed(2),dNutriente:{kcal:c.dKcal,prot:c.dProt,custo:c.dC},escopo:'hoje',criterio:'Kcal'})}
 if(d=='2026-12-08')push(d,'09:00','casal','preco',{alimento:'Peito de frango assado',preco:19.5,embalagemG:1000});
 if(['2026-11-25','2026-12-02','2026-12-09','2026-12-16'].includes(d)){const X=C.buildX(snap,C.ativos(EVS),0,d),[a,b]=C.today_list(X,d),L=[...a,...b],k=EVS.filter(e=>e.tipo=='compra').length,inflacao=1+.04*k;
   if(L.length){const itens=L.map(x=>{const base=x.c!=null?x.c:(x.k[0]=='h'?3:2),pago=+(base*(.93+rnd()*.12)*(/frango|Ovos|Peito/i.test(x.n)?inflacao:1)).toFixed(2);return{nome:x.n,qtd:x.q,valorPago:pago,k:x.k,o:x.o||null,un:x.k[0]=='d'?'g':'un'}}),total=+itens.reduce((s,i)=>s+i.valorPago,0).toFixed(2);push(d,'10:30','casal','compra',{itens,total,orcamento:+(C.mercado(X).total*7/30).toFixed(2)})}}
 if(d=='2026-11-25'){push(d,'11:00','casal','entrada',{quem:'T',fonte:'adiantamento',valor:600});push(d,'11:01','casal','entrada',{quem:'D',fonte:'Bols. Famil.',valor:300})}
 if(d=='2026-12-05'){push(d,'09:00','casal','entrada',{quem:'T',fonte:'salário',valor:2800});push(d,'09:05','casal','pagou',{tipo:'fixo',nome:'Aluguel',valor:900});push(d,'09:06','casal','pagou',{tipo:'fixo',nome:'Internet',valor:115});push(d,'09:07','casal','pagou',{tipo:'assinatura',nome:'Chip Tamires',valor:40});push(d,'09:08','casal','pagou',{tipo:'divida',nome:'Cama ee colchão',valor:50.9})}
 if(d=='2026-11-30'){push(d,'09:00','casal','pagou',{tipo:'fixo',nome:'Aluguel',valor:900});push(d,'09:01','casal','pagou',{tipo:'assinatura',nome:'Chip Tamires',valor:40})}
 if(['2026-11-26','2026-12-06','2026-12-12','2026-12-17'].includes(d)){const m=['casa','viagem','casam','oport','apoio'];m.forEach((k,j)=>push(d,'18:0'+j,'casal','aporte',{meta:k,valor:[120,150,100,60,30][j]+Math.round(rnd()*20)}))}
 // gastos de lazer
 if(rnd()<.45){const q=['D','T','J'][Math.floor(rnd()*3)];push(d,'19:30',q=='J'?'casal':q=='D'?0:1,'gasto',{quem:q,valor:+(12+rnd()*70).toFixed(2),descricao:['cinema','pizza','café','jogo','roupa','lanche'][Math.floor(rnd()*6)],categoria:q=='J'?'Lazer':'Pessoal'})}
 if(d=='2026-12-10'){const e=push(d,'19:40',0,'gasto',{quem:'D',valor:350,descricao:'valor errado',categoria:'Lazer'});push(d,'19:41',0,'anula',{ref:e.id});push(d,'19:42',0,'gasto',{quem:'D',valor:35,descricao:'cinema',categoria:'Lazer'})}
 // peso semanal (domingos)
 const wk={'2026-11-22':1,'2026-11-29':2,'2026-12-06':3,'2026-12-13':4};if(wk[d]){const w=wk[d];push(d,'07:30',0,'peso',{semana:w,kg:[94.6,94.1,93.8,93.2][w-1],cintura:[98,97.5,97,96.2][w-1]});push(d,'07:31',1,'peso',{semana:w,kg:[67.8,67.7,67.4,67.3][w-1],cintura:[null,75.5,75.2,75][w-1]})}
 // refeições
 for(const i of[0,1]){if(rnd()<(i==0?.07:.14))continue;const ev=C.ativos(EVS),menu=C.menuDia(snap,ev,i,d),meals=[...new Set(menu.map(x=>x[2]))];const adh=i==0?.9:.8;
   for(const m of meals){if(rnd()>adh)continue;const itens=menu.filter(x=>x[2]==m).map(x=>[x[0],Math.round(x[1]*(rnd()<.25?(.85+rnd()*.3):1))]);push(d,horas[m],i,'refeicao',{refeicao:m,itens,planejado:true})}
   if(rnd()<.3)push(d,'21:30',i,'refeicao',{refeicao:'Ceia',itens:[[['Banana crua','Maçã crua, com casca','Iogurte natural desnatado'][Math.floor(rnd()*3)],100+Math.round(rnd()*100)]],planejado:false,parcial:true})}
 if(d=='2026-12-10'){const e=EVS.filter(e=>e.tipo=='refeicao'&&e.perfil==1&&e.d==d).pop();if(e)push(d,'23:00',1,'anula',{ref:e.id})}
}
EVS.sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:a.id<b.id?-1:1);
const out={formato:'painel-registros',versao:1,exportadoEm:'2026-12-18T21:00:00-03:00',perfis:['Diego','Tamires'],eventos:EVS,snapshot:snap};
fs.writeFileSync(process.argv[2]||'out/exemplo-registros.json',JSON.stringify(out));
const por={};EVS.forEach(e=>por[e.tipo]=(por[e.tipo]||0)+1);console.log(EVS.length,'eventos',JSON.stringify(por));
