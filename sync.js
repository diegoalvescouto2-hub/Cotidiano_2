// Sincronização com Supabase (REST puro, sem biblioteca). Config em config.js (window.NUVEM={url,key}).
const SYNC=(()=>{
const CF=(typeof window!=='undefined'&&window.NUVEM)||{},U=String(CF.url||'').replace(/\/+$/,''),K=CF.key||'';
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}},sv=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const jp=(t,d)=>{try{const v=JSON.parse(t);return v==null?d:v}catch(e){return d}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let A=jp(g('nuvem-auth'),null),HS={},cur=null,busy=false,busyS=null,tm0=null,applying=false,again=new Set(),mo=null;
const st=s=>sv('nuvem-st-'+s.h.key,JSON.stringify({pushed:[...s.pushed],cursor:s.P.cursor||null}));
const hora=d=>d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const erro=e=>e instanceof TypeError?'Sem internet. Tento de novo quando voltar.':e.message=='SESSAO'?'Sessão expirada. Entre de novo.':String(e.message||e).slice(0,140);
async function tok(grant,body){const r=await fetch(U+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(/invalid login/i.test(j.msg||j.error_description||'')?'E-mail ou senha incorretos.':(j.error_description||j.msg||j.message||'erro '+r.status));
 A={access:j.access_token,refresh:j.refresh_token,exp:Math.floor(Date.now()/1000)+(j.expires_in||3600),email:(j.user&&j.user.email)||(A&&A.email)||''};sv('nuvem-auth',JSON.stringify(A))}
async function refresh(){try{await tok('refresh_token',{refresh_token:A.refresh});return true}catch(e){return false}}
async function api(path,o,retry=true){o=o||{};if(A&&A.exp<Date.now()/1000+60)await refresh();
 const h={apikey:K,'Content-Type':'application/json',...(o.headers||{})};if(A)h.Authorization='Bearer '+A.access;
 const r=await fetch(U+path,{...o,headers:h});
 if(r.status==401&&A&&retry){if(await refresh())return api(path,o,false);A=null;sv('nuvem-auth','null');throw new Error('SESSAO')}
 if(!r.ok){const t=await r.text();throw new Error(t.slice(0,160)||('erro '+r.status))}
 return r.json().catch(()=>null)}
async function sync(s=cur){
 if(!U||!A||!s)return;if(busy){again.add(s);return}
 busy=true;busyS=s;s.msg='';paint();const H=s.h,P=s.P;
 try{
  if(!H.noEv){
   let off=0,c=P.cursor,rows=[],mx=c;
   for(;;){const r=await api('/rest/v1/sync?select=id,body,at&kind=eq.ev'+(c?'&at=gte.'+encodeURIComponent(c):'')+'&order=at.asc,id.asc&limit=1000&offset='+off);
    if(!r||!r.length)break;rows.push(...r);off+=r.length;mx=r[r.length-1].at;if(r.length<1000)break}
   if(rows.length){applying=true;try{H.merge(rows.map(x=>x.body))}finally{applying=false}rows.forEach(x=>s.pushed.add(x.id));P.cursor=mx}
   const un=H.eventos().filter(e=>e&&e.id&&!s.pushed.has(e.id));
   for(let i=0;i<un.length;i+=200){const ch=un.slice(i,i+200);
    await api('/rest/v1/sync?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(ch.map(e=>({id:e.id,kind:'ev',body:e})))});ch.forEach(e=>s.pushed.add(e.id))}
   await pullCfg(s);st(s)}
  s.last=new Date()
 }catch(e){s.msg=erro(e)}
 busy=false;busyS=null;paint();const q=[...again];again.clear();q.forEach(x=>sync(x))}
async function cfgPut(s=cur){if(!s||!s.h.cfgPut)return;s.msg='';try{await api('/rest/v1/sync?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{id:'snap-config',kind:'snap',body:{...s.h.cfgPut(),cfgT:new Date().toISOString()}}])});s.msg='Configuração enviada para a nuvem.'}catch(e){s.msg=erro(e)}paint()}
async function pullCfg(s){if(!s.h.cfgApply)return;const r=await api('/rest/v1/sync?id=eq.snap-config&select=body');if(r&&r.length)s.h.cfgApply(r[0].body)}
async function cfgGet(s=cur){if(!s||!s.h.cfgGet)return;s.msg='';try{const r=await api('/rest/v1/sync?id=eq.snap-config&select=body');if(!r||!r.length)s.msg='Ainda não há configuração na nuvem. Envie pelo configurador ou pelo Resumo.';else s.h.cfgGet(r[0].body)}catch(e){s.msg=erro(e)}paint()}
function dirty(id){const s=HS[id];if(applying||!U||!A||!s)return;clearTimeout(s.tm);if(s.h.autoPut){if(s.touched)s.tm=setTimeout(()=>cfgPut(s),3000);return}s.tm=setTimeout(()=>sync(s),1500)}
function inner(s){const H=s&&s.h,msg=s&&s.msg,h='<h2>Nuvem</h2>',m=msg?`<p><small>${esc(msg)}</small></p>`:'';
 if(!U)return h+'<small>Ainda não configurada: falta o endereço do projeto no arquivo config.js.</small>';
 if(!A)return h+'<small>Entre com a conta da família para ver os mesmos dados em todos os aparelhos.</small><button class="p" style="width:100%;margin-top:10px" data-sy="login">Entrar</button>'+m;
 return h+`<p>${busyS&&busyS===s?'Sincronizando…':s&&s.last?'Sincronizado às '+hora(s.last):'Conectado'}<br><small>${esc(A.email||'')}</small></p><div class="f">${H&&!H.noEv?'<button class="p" data-sy="now">Sincronizar agora</button>':''}${H&&H.cfgPut?'<button data-sy="cfgput">Enviar configuração</button>':''}${H&&H.cfgGet?'<button data-sy="cfgget">Buscar configuração</button>':''}<button data-sy="out">Sair</button></div>`+m}
function paint(){const el=document.getElementById('nuvemCard');if(!el)return;const h=inner(cur);if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}
const card=id=>'<div class="c" id="nuvemCard">'+inner(HS[id])+'</div>';
function loginUI(){if(document.getElementById('nuvemLogin'))return;const o=document.createElement('div');o.id='nuvemLogin';o.style.cssText='position:fixed;inset:0;background:#000a;display:grid;place-items:center;z-index:99;padding:16px';
 o.innerHTML='<form id="nuvemForm" style="background:var(--card,#fff);color:var(--tx,#222);border-radius:16px;padding:20px;max-width:340px;width:100%;display:grid;gap:10px"><h2 style="margin:0">Entrar na nuvem</h2><input name="e" type="email" placeholder="E-mail" autocomplete="username" required style="width:100%;min-height:44px"><input name="p" type="password" placeholder="Senha" autocomplete="current-password" required style="width:100%;min-height:44px"><small id="nuvemErr" style="color:#b3261e"></small><button class="p" type="submit">Entrar</button><button type="button" data-sy="fecha">Cancelar</button></form>';document.body.append(o);o.querySelector('input').focus()}
function init(id,h){const P=jp(g('nuvem-st-'+h.key),{});HS[id]={id,h,P,pushed:new Set(P.pushed||[]),tm:null,touched:false,last:null,msg:'',w:false}}
// troca de app: só o handler ativo pinta o cartão, observa #m e sincroniza; timers pendentes dos outros seguem (cada um com o seu estado)
function use(id){const s=HS[id]||null;cur=s;if(mo){mo.disconnect();mo=null}
 if(s&&s.w){const m=document.getElementById('m');if(m){mo=new MutationObserver(paint);mo.observe(m,{childList:true,subtree:true})}}
 paint();if(s&&U&&A)setTimeout(()=>{if(cur!==s)return;if(s.h.noEv)s.last=new Date();else sync(s)},700)}
['pointerdown','keydown'].forEach(k=>addEventListener(k,e=>{if(cur&&!(e.target.closest&&e.target.closest('[data-appsel]')))cur.touched=true},{capture:true}));
document.addEventListener('click',e=>{const t=e.target.closest('[data-sy]');if(!t)return;const a=t.dataset.sy;
 if(a=='login')loginUI();else if(a=='fecha')document.getElementById('nuvemLogin')?.remove();else if(a=='now')sync();else if(a=='cfgput')cfgPut();else if(a=='cfgget')cfgGet();
 else if(a=='out'){A=null;sv('nuvem-auth','null');if(cur)cur.msg='';paint()}});
document.addEventListener('submit',async e=>{if(e.target.id!='nuvemForm')return;e.preventDefault();const f=e.target,b=f.querySelector('.p');b.disabled=true;
 try{await tok('password',{email:f.e.value.trim(),password:f.p.value});document.getElementById('nuvemLogin')?.remove();if(cur)cur.msg='';paint();sync()}catch(x){document.getElementById('nuvemErr').textContent=erro(x);b.disabled=false}});
const kick=()=>{if(U&&A&&cur&&!cur.h.noEv)sync(cur)};addEventListener('online',kick);document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});setInterval(()=>{if(!document.hidden)kick()},90000);
// fachada por app: o app só enxerga o próprio handler
const para=id=>({touch:()=>{if(HS[id])HS[id].touched=true},init:h=>init(id,h),card:()=>card(id),dirty:()=>dirty(id),watch:()=>{if(HS[id])HS[id].w=true;if(cur===HS[id])use(id)}});
return{para,use,sync,paint,cfgPut,cfgGet,login:(e,p)=>tok('password',{email:e,password:p}).then(()=>{if(cur)cur.msg='';paint();return sync()})}})();
