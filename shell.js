// Casca única: 5 abas (Hoje, Comida, Dinheiro, Semana, Mais) sobre os 3 motores (cotidiano, resumo [slug nave-mae], configurador), cada um em escopo isolado.
// Cada motor entrega telas (view) e a casca as compõe; só os eventos dentro de [data-eng=<motor>] chegam ao motor dono.
const REG={},ENG=['cotidiano','configurador','nave-mae'],E={},DLG={cotidiano:'d_cot','nave-mae':'d_nave',configurador:'d_conf'};
const reg=(id,fn)=>{REG[id]={fn}};
const Q=(id,s)=>{for(const el of document.querySelectorAll('[data-eng="'+id+'"]')){if(el.matches(s))return el;const r=el.querySelector(s);if(r)return r}return document.querySelector(s)};
const own=t=>{const s=t&&t.closest&&t.closest('[data-eng]');return s?s.dataset.eng:null};
let BR=0,READY=0,PT=0,PAG=0,TF=null;
const HOST={paint:()=>paint(),cfgPut:()=>E.configurador.api.H.cfgPut(),espalha:id=>espalha(id)};
const ctx=id=>{const R=SYNC.para(id);return[()=>true,(t,fn,o)=>document.addEventListener(t,e=>{if(own(e.target)===id)fn(e)},o),
 {init:h=>R.init(h),card:()=>id=='cotidiano'?R.card():'',watch:()=>R.watch(),dirty:()=>{if(BR)return;if(id=='configurador')R.touch();R.dirty();onDirty(id)}},
 s=>Q(id,s),HOST]};
const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lss=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
// xlsx sob demanda (arquivo xlsx.js, no cache do service worker): só Resumo e Configurador usam
let xl=null;const carregaX=()=>{if(window.XLSX||xl)return;xl=document.createElement('script');xl.src='xlsx.js';xl.onerror=()=>{xl.remove();xl=null};document.head.append(xl)};
// aviso de nova versão: o service worker novo assume sozinho; a página aberta ainda roda o código antigo até recarregar
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){const tinha=!!navigator.serviceWorker.controller;let av=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!tinha||av)return;av=1;const b=document.createElement('div');b.id='upd';b.setAttribute('role','status');b.setAttribute('data-appsel','');b.innerHTML='<span>Nova versão disponível.</span><button type="button">Atualizar</button>';b.querySelector('button').onclick=()=>location.reload();document.body.append(b)})}
// backup de tudo: um .json com as chaves dos 3 apps (a sessão da nuvem não entra)
const PFX=['cotidiano-','nave-mae-','configurador-','painel-'],BKT='app-backup-t',BKF='painel-backup-total';
const chaves=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(PFX.some(p=>k.startsWith(p)))o[k]=localStorage.getItem(k)}}catch(e){}return o};
const bkPend=()=>{const t=lsg(BKT);return Object.keys(chaves()).some(k=>/-v1$/.test(k))&&(!t||Date.now()-Date.parse(t)>30*864e5)};
const bkMarca=()=>{const b=document.getElementById('bkb');if(!b)return;const p=bkPend();b.classList.toggle('pend',p);b.setAttribute('aria-label',p?'Backup de tudo (faz mais de 30 dias)':'Backup de tudo')};
const bkEl=()=>document.getElementById('bk'),bkMsg=h=>{const e=document.getElementById('bkmsg');if(e)e.innerHTML=h};
const dBr=t=>t?new Date(t).toLocaleDateString('pt-BR'):'';
function bkAbre(){const t=lsg(BKT);bkEl().innerHTML=`<h2>Backup de tudo</h2><p>Um arquivo com os dados dos três apps deste aparelho. A senha da nuvem não entra.</p><p><small>${t?'Último backup: '+dBr(t):'Ainda sem backup neste aparelho.'}</small></p><div class="f"><button class="p" data-bk="exp">Exportar tudo</button><button data-bk="imp">Importar tudo</button><button data-bk="x">Fechar</button></div><input type="file" id="bkarq" accept=".json,application/json"><div id="bkmsg" role="status"></div>`;if(!bkEl().open)bkEl().showModal()}
let bkPend_=null;
function bkLer(txt){let o;try{o=JSON.parse(txt)}catch(e){return bkMsg('<p>Arquivo não reconhecido (não é um .json válido).</p>')}
 const d=o&&o.formato==BKF&&o.dados&&typeof o.dados=='object'?o.dados:null;if(!d)return bkMsg('<p>Este arquivo não é um backup de tudo. Para backups de um app só, use a tela de dados do próprio app.</p>');
 const ok={};for(const[k,v]of Object.entries(d))if(typeof v=='string'&&PFX.some(p=>k.startsWith(p)))ok[k]=v;
 for(const k of['cotidiano-painel-v1','nave-mae-v1','configurador-v1'])if(k in ok){try{JSON.parse(ok[k])}catch(e){return bkMsg('<p>O arquivo está danificado ('+k+').</p>')}}
 const n=Object.keys(ok).length;if(!n)return bkMsg('<p>O arquivo não tem dados dos apps.</p>');
 bkPend_=ok;bkMsg(`<p>Substituir os dados deste aparelho pelos do arquivo${o.t?' ('+dBr(o.t)+')':''}? São ${n} itens. O que está aqui e não está no arquivo é mantido; o resto é trocado.</p><div class="f"><button class="p" data-bk="ok">Substituir</button><button data-bk="x">Cancelar</button></div>`)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-bk],#bkb');if(!t)return;if(t.id=='bkb')return bkAbre();const a=t.dataset.bk;
 if(a=='x'){bkPend_=null;bkEl().close()}
 else if(a=='imp')document.getElementById('bkarq').click();
 else if(a=='exp'){const t0=new Date().toISOString(),b=new Blob([JSON.stringify({formato:BKF,ver:1,t:t0,dados:chaves()})],{type:'application/json'}),l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='painel-backup-'+t0.slice(0,10)+'.json';document.body.append(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(l.href)},500);try{localStorage.setItem(BKT,t0)}catch(x){}bkMarca();bkMsg('<p>Backup baixado.</p>')}
 else if(a=='ok'&&bkPend_){try{for(const[k,v]of Object.entries(bkPend_))localStorage.setItem(k,v)}catch(x){return bkMsg('<p>Não consegui gravar (sem espaço?). Nada foi trocado por completo; tente de novo.</p>')}bkPend_=null;location.reload()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id!='bkarq'||!t.files[0])return;const r=new FileReader();r.onload=()=>bkLer(r.result);r.onerror=()=>bkMsg('<p>Não consegui ler o arquivo.</p>');r.readAsText(t.files[0]);t.value=''});
/*==BOOT==*/
// ---------- abas, perfil, rotas ----------
const TABS=[['hoje','Hoje','<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'],
 ['comida','Comida','<path d="M12 21c-5 0-8-4-8-8 0-3 2-5 4-5 1.500 0 2.500.8 4 .8S14.500 8 16 8c2 0 4 2 4 5 0 4-3 8-8 8ZM12 8c0-2 1-4 3-5"/>'],
 ['dinheiro','Dinheiro','<circle cx="12" cy="12" r="9"/><path d="M12 6v12M9 9.500c0-1 1.200-1.500 3-1.500s3 .7 3 2-1.200 1.700-3 2-3 .8-3 2 1.200 2 3 2 3-.6 3-1.500"/>'],
 ['semana','Semana','<path d="M4 13h4v7H4zM10 4h4v16h-4zM16 9h4v11h-4z"/>'],
 ['mais','Mais','<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>']];
const ROTAS={hoje:'hoje',comida:'comida',dinheiro:'dinheiro',semana:'semana',mais:'mais',cotidiano:'hoje','nave-mae':'semana',configurador:'mais'};
const PLAN={
 hoje:()=>[['cotidiano','hoje']],
 comida:s=>s=='ana'?[['nave-mae','seg'],['nave-mae','dieta'],['nave-mae','compras'],['nave-mae','metaspeso']]:[['cotidiano','compras'],['configurador','cardapio'],['configurador','precos']],
 dinheiro:()=>[['cotidiano','dinheiro'],['h','Análise do mês'],['nave-mae','seg'],['nave-mae','dinheiro'],['nave-mae','metasfin'],['configurador','orcamento']],
 semana:()=>[['nave-mae','seg'],['nave-mae','visao']],
 mais:()=>[['cotidiano','eu'],['configurador','perfil'],['configurador','ajustes'],['nave-mae','dados']]};
const SUBT={comida:1};
let TAB='hoje',PF=0,LAST=0,SUB={comida:'reg'},NOVO=true;
const casalOk=()=>TAB=='semana'||(SUBT[TAB]&&SUB[TAB]=='ana')||TAB=='dinheiro';
const efetivo=()=>PF=='c'?LAST:PF;
function paint(){
 if(!READY||BR)return;if(PT){PAG=1;return}PT=1;
 try{
  if(PF=='c'&&!casalOk())PF=LAST;
  const ef=efetivo(),sub=SUBT[TAB]?SUB[TAB]:'',R=document.documentElement;
  E.cotidiano.api.setPerfil(ef);E.configurador.api.setPerfil(ef);E['nave-mae'].api.setPerfil(PF);
  const pl=PLAN[TAB](sub),per=TAB!='semana'||true;
  if(pl.some(x=>x[0]=='cotidiano'))pl.push(['cotidiano','undo']);
  const h=pl.map(([id,v])=>id=='h'?`<h2 class="sec">${v}</h2>`:`<section class="eng" data-eng="${id}">${v=='seg'?E[id].api.view('seg',true):E[id].api.view(v)}</section>`).join('');
  const fin=TAB=='dinheiro',cas=PF=='c'&&casalOk();
  R.dataset.modo=fin?'fin':(cas&&TAB=='semana'?'':'dieta');if(R.dataset.modo==='')delete R.dataset.modo;
  if(fin||cas)delete R.dataset.perfil;else R.dataset.perfil=ef;
  const tm=E.cotidiano.api.tema();if(tm=='auto')delete R.dataset.theme;else R.dataset.theme=tm;
  const nm=i=>E.configurador.api.nome(i);
  const pfs=[[0,nm(0)],[1,nm(1)]].concat(casalOk()?[['c','Casal']]:[]);
  document.getElementById('pfs').innerHTML=pfs.map(([v,t])=>`<button type="button" data-sh="pf" data-v="${v}" class="${PF===v?'on':''}" aria-pressed="${PF===v}">${t}</button>`).join('');
  const sg=SUBT[TAB]?`<div class="seg" role="group" aria-label="Modo da aba">${[['reg','Registrar'],['ana','Analisar']].map(([v,t])=>`<button type="button" data-sh="sub" data-v="${v}" class="${sub==v?'on':''}" aria-pressed="${sub==v}">${t}</button>`).join('')}</div>`:'';
  const m=document.getElementById('m');m.className=NOVO?'novo':'';m.innerHTML=sg+h;NOVO=false;
  document.getElementById('n').innerHTML=TABS.map(([k,t,p])=>`<button type="button" data-sh="tab" data-v="${k}" class="${TAB==k?'on':''}" aria-current="${TAB==k?'page':'false'}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${t}</button>`).join('');
 }finally{PT=0}
 if(PAG){PAG=0;paint()}}
function vai(t,sub){
 if(!PLAN[t])t='hoje';TAB=t;if(sub&&SUBT[t])SUB[t]=sub;
 const D=document.getElementById('d_cot');for(const x of Object.values(DLG)){const d=document.getElementById(x);if(d&&d.open)d.close()}
 document.getElementById('nuvemLogin')?.remove();NOVO=true;
 lss('painel-aba',TAB);if(t=='mais')carregaX();
 try{if(location.hash!='#'+t)history.replaceState(null,'','#'+t)}catch(e){}
 document.title='Cotidiano';bkMarca();paint();scrollTo(0,0)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-sh]');if(!t)return;const a=t.dataset.sh,v=t.dataset.v;
 if(a=='tab')vai(v);
 else if(a=='sub'){SUB[TAB]=v;lss('painel-sub-'+TAB,v);NOVO=true;paint();scrollTo(0,0)}
 else if(a=='pf'){PF=v=='c'?'c':+v;if(PF!=='c')LAST=PF;lss('painel-perfil',PF);NOVO=true;paint()}});
// ---------- ponte entre os motores (um só conjunto de dados, sem importar/exportar à mão) ----------
// registros: cotidiano -> resumo; configuração: configurador -> cotidiano e resumo (mesma regra da nuvem: vale o mais novo)
let tcf=null;
function ponte(fn){BR=1;try{fn()}catch(x){console.error(x)}finally{BR=0}if(READY&&!(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)&&document.getElementById('m').contains(document.activeElement)))paint()}
function onDirty(id){
 if(!READY||BR)return;
 if(id=='cotidiano')ponte(()=>E['nave-mae'].api.H.merge(E.cotidiano.api.H.eventos()));
 else if(id=='configurador'){clearTimeout(tcf);tcf=setTimeout(()=>ponte(()=>{const s={...E.configurador.api.H.cfgPut(),cfgT:new Date().toISOString()};E.cotidiano.api.H.cfgApply(s);E['nave-mae'].api.H.cfgApply(s)}),1200)}}
const NAVMAP={cot:{hoje:['hoje'],compras:['comida','reg'],dinheiro:['dinheiro'],eu:['mais']},nave:{hoje:['hoje'],visao:['semana'],dieta:['comida','ana'],compras:['comida','ana'],dinheiro:['dinheiro'],metas:['dinheiro'],dados:['mais']},conf:{cardapio:['comida','reg'],precos:['comida','reg'],perfil:['mais'],orcamento:['dinheiro'],ajustes:['mais']}};
HOST.nav=(a,v)=>{const m=(NAVMAP[a]||{})[v];if(m)vai(m[0],m[1])};
// configuração (cardápio, preços, metas...) vinda de fora de um motor (importação, nuvem) vai para os outros dois
function espalha(de){if(BR)return;ponte(()=>{const s={...JSON.parse(JSON.stringify(E[de].api.snap())),cfgT:new Date().toISOString()};for(const o of ENG)if(o!=de){if(o=='configurador'||(o=='nave-mae'&&de=='cotidiano'))E[o].api.aplica(s);else E[o].api.H.cfgApply(s)}})}
// ---------- partida ----------
const confTinha=!!lsg('configurador-v1');
for(const id of ENG)E[id]=REG[id].fn(...ctx(id));
{const l=lsg('painel-perfil'),pf0=l=='c'?'c':l!=null?+l:(lsg('nave-perfil')=='c'?'c':+(lsg('nave-perfil')||lsg('cotidiano-perfil'))||0);PF=pf0===1?1:pf0=='c'?'c':0;LAST=PF=='c'?0:PF;
 for(const k of['comida']){const v=lsg('painel-sub-'+k);if(v=='ana'||v=='reg')SUB[k]=v}}
const daHash=()=>{const h=location.hash.slice(1);return ROTAS[h]||null};
const mig={cotidiano:'hoje','nave-mae':'semana',configurador:'mais'};
addEventListener('hashchange',()=>{const h=daHash();if(h&&h!=TAB)vai(h)});
{const ca=E.cotidiano.api.H.cfgApply;E.cotidiano.api.H.cfgApply=b=>{ca(b);espalha('cotidiano')}}
READY=1;SYNC.use('cotidiano');
// primeira vez com a casca nova: o configurador parte da configuração que o cotidiano já usa (o cotidiano é o centro dos dados)
if(!confTinha&&lsg('cotidiano-painel-v1'))ponte(()=>E.configurador.api.aplica(JSON.parse(JSON.stringify(E.cotidiano.api.snap()))));
ponte(()=>E['nave-mae'].api.H.merge(E.cotidiano.api.H.eventos()));
vai(daHash()||(PLAN[lsg('painel-aba')]?lsg('painel-aba'):mig[lsg('app-ultimo')])||'hoje');
