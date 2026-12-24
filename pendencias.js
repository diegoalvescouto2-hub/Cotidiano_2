// Pendências de todos os apps: botão flutuante, painel e número no ícone. Só lê o que está no aparelho.
(()=>{
const j=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const raiz=new URL('.',document.currentScript.src).pathname;
function lista(){
 if(j('painel-demo'))return[];
 const n=new Date(),d=n.toLocaleDateString('sv'),hm=n.toTimeString().slice(0,5),out=[],add=(app,t,u)=>out.push([app,t,raiz+u]);
 const c=j('cotidiano-painel-v1');
 if(c&&c.eventos&&c.eventos.length){
  const p=+(localStorage.getItem('painel-perfil')==='1'),off=new Set(c.eventos.filter(e=>e.tipo=='anula').map(e=>e.v.ref));
  const feitas=c.eventos.filter(e=>e.tipo=='refeicao'&&e.d==d&&e.perfil==p&&!off.has(e.id)).map(e=>String(e.v.refeicao).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
  const cfg=(j('push-avisos')||{}).itens||[{tipo:'almoco',hora:'14:00',on:true},{tipo:'jantar',hora:'21:00',on:true}];
  const nomes={cafe:'Café da manhã',almoco:'Almoço',lanche:'Lanche',jantar:'Jantar'};
  for(const a of cfg)if(a.on&&nomes[a.tipo]&&hm>=a.hora&&!feitas.some(f=>f.includes(a.tipo)))add('Cotidiano',nomes[a.tipo]+' sem registro','#hoje')}
 const di=j('diario-dias');
 // humor por período: cobra cada um a partir do seu horário; registro antigo do dia todo conta como feito
 if(di){const o=di[d]||{},f=o.humor&&!o.hum?[]:[['dia','12:00'],['tarde','18:00'],['noite','21:00']].filter(([k,h])=>hm>=h&&!(o.hum||{})[k]).map(x=>x[0]);
  if(f.length)add('Diário','Marcar o humor: '+f.join(', '),'diario/')}
 const e=j('evoluir1');
 if(e){const h=(e.habits||[]).filter(x=>!(x.log||{})[d]),r=(e.rec||[]).filter(x=>x.days.includes(n.getDay())&&!(x.log||{})[d]);
  if(e.prio&&!e.prio.done)add('Evoluir','Prioridade: '+e.prio.t,'evoluir/');
  if(r.length)add('Evoluir',r.length==1?r[0].t:r.length+' tarefas de hoje','evoluir/');
  if(h.length)add('Evoluir',h.length==1?'Hábito: '+h[0].name:h.length+' hábitos por marcar','evoluir/')}
 const m=j('momentos1');
 if(m&&m.next&&m.next.date<=d){const w=(m.wish||[]).find(x=>x.id==m.next.id);if(w)add('Momentos',(m.next.date<d?'Estava marcado: ':'É hoje: ')+w.name,'momentos/')}
 return out}
let b,p,ant;
function pinta(){
 let l=[];try{l=lista()}catch(e){}
 const k=JSON.stringify(l);if(k===ant)return;ant=k;
 try{l.length?navigator.setAppBadge?.(l.length):navigator.clearAppBadge?.()}catch(e){}
 if(!b){b=document.createElement('button');p=document.createElement('div');
  b.type='button';b.id='pendb';p.id='pendp';p.hidden=true;b.setAttribute('data-appsel','');p.setAttribute('data-appsel','');
  b.style.cssText='position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:20;min-width:48px;height:48px;border-radius:24px;border:0;background:#EDE080;color:#222;font:700 16px system-ui';
  p.style.cssText='position:fixed;right:12px;bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:20;width:min(300px,90vw);max-height:50vh;overflow:auto;border-radius:16px;background:#fff;color:#222;box-shadow:0 8px 30px #0005;padding:8px;font:15px system-ui';
  b.onclick=()=>{p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)};document.body.append(p,b)}
 b.hidden=!l.length;if(!l.length)p.hidden=true;
 b.textContent='🔔 '+l.length;b.setAttribute('aria-label',l.length+' pendências');
 p.innerHTML=l.map(([a,t,u])=>`<a href="${esc(u)}" style="display:block;padding:10px;color:inherit;text-decoration:none"><small>${a}</small><br>${esc(t)}</a>`).join('')}
addEventListener('load',pinta);addEventListener('storage',pinta);
document.addEventListener('visibilitychange',pinta);document.addEventListener('click',()=>setTimeout(pinta,300));setInterval(pinta,60000);
})();
