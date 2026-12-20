import os,shutil,subprocess,hashlib,json
# python3 build.py -> out/: site único (5 abas compostas por PLAN em shell.js) (index.html + manifest.json + sw.js + ícones + config.js) e páginas finas nas URLs antigas.
# Minifica com esbuild se existir (opcional). Tudo embutido: funciona offline.
ESB=shutil.which('esbuild') or next((p for p in ['/home/claude/tools/node_modules/.bin/esbuild'] if os.path.exists(p)),None)
def mini(src,kind):
    if not ESB:return src
    r=subprocess.run([ESB,'--minify','--loader='+kind],input=src,capture_output=True,text=True)
    return r.stdout if r.returncode==0 and r.stdout.strip() else src
rd=lambda p:open(p).read()
css=mini(rd('orig.css')+'\n'+rd('extras.css'),'css')
xlsx=rd('vendor/xlsx.mini.min.js')
seed=rd('seed_min.json');snap=rd('default_snapshot.json')
core=rd('core.js')
open('core.full.js','w').write('const SEED='+seed+';\n'+core)   # sem minificar: usado por test.js e gen_example.js
import re
APPS=[('cotidiano','Cotidiano','cot'),('nave-mae','Resumo','nave'),('configurador','Configurador','configurador')]   # cada app = pasta src/<nome>/NN-*.js, juntada em ordem
src=lambda d:''.join(rd(f'src/{d}/{x}') for x in sorted(os.listdir(f'src/{d}')))
def wrap(slug,f):
    # cada app vira uma função própria (escopo isolado). Ouvintes de document só valem com o app ativo; render() é no-op se o app está inativo.
    s=src(f)
    n=s.count('document.addEventListener(');s=s.replace('document.addEventListener(','LST(')
    s,k=re.subn(r'function render\(\)\s*\{',lambda m:m.group(0)+'if(!ON())return;',s);assert k==1,'render'
    if slug=='configurador':
        s,k=re.subn(r'const atualiza\s*=\s*\(\)\s*=>',lambda m:m.group(0)+'!ON()?0:',s);assert k==1,'atualiza'
    return mini(f"reg('{slug}',(ON,LST,SYNC,HQ,HOST)=>{{\nconst API={{}};\n{s}\nreturn{{render,api:API}}}});",'js')
shell=rd('shell.js')
# 'reg' e REG precisam existir antes dos apps: separa a declaração do shell
decl,rest=shell.split('/*==BOOT==*/',1)
js='\n'.join([mini('const SEED='+seed+';\n'+core,'js'),mini(rd('sync.js'),'js'),mini('const DEFAULT_SNAP='+snap+';','js'),mini(decl,'js')]+[wrap(s,f) for s,_,f in APPS]+[mini(rest,'js')])
BK='<button type="button" id="bkb" aria-label="Backup de tudo" title="Backup de tudo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg></button>'
SEL='<div id="pfs" role="group" aria-label="Perfil"></div>'+BK
page=f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Cotidiano</title><meta name="theme-color" content="#53576E"><meta name="apple-mobile-web-app-capable" content="yes">
<style>
{css}
</style></head><body><header id="apps" data-appsel>{SEL}</header><main id="m"></main><nav id="n"></nav><dialog id="d_cot" data-eng="cotidiano"></dialog><dialog id="d_nave" data-eng="nave-mae"></dialog><dialog id="d_conf" data-eng="configurador"></dialog><dialog id="bk"></dialog>
<script>
{js}
</script></body></html>'''
ver=hashlib.md5((page+xlsx).encode()).hexdigest()[:8]
SWREG="<script>if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>"
head='<script src="config.js"></script><link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" href="icon-192.png">'
i=page.index('</head>');page=page[:i]+head+page[i:];j=page.rindex('</body>');page=page[:j]+SWREG+page[j:]
shutil.rmtree('out',ignore_errors=True);os.makedirs('out')
open('out/index.html','w').write(page)
json.dump({'name':'Cotidiano','short_name':'Cotidiano','start_url':'./','scope':'./','display':'standalone','background_color':'#53576E','theme_color':'#53576E','lang':'pt-BR','icons':[{'src':f'icon-{z}.png','sizes':f'{z}x{z}','type':'image/png','purpose':'any maskable'} for z in (192,512)]},open('out/manifest.json','w'),ensure_ascii=False)
for z in (192,512):shutil.copy(f'icons/cotidiano-{z}.png',f'out/icon-{z}.png')
shutil.copy('config.js','out/config.js');open('out/xlsx.js','w').write(xlsx)
slugs=[s for s,_,_ in APPS]
open('out/sw.js','w').write(f"""const C='painel-{ver}',F=['./','config.js','xlsx.js','manifest.json','icon-192.png','icon-512.png',{','.join(repr(s+'/') for s in slugs)}],OLD={slugs!r};
addEventListener('install',e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{{cache:'reload'}})))).then(()=>skipWaiting()))}});
addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&(x.startsWith('painel-')||OLD.some(s=>x.startsWith(s+'-')))).map(x=>caches.delete(x)))).then(()=>clients.claim()))}});
addEventListener('fetch',e=>{{if(e.request.method!='GET')return;e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(r=>{{const n=fetch(e.request).then(x=>{{if(x.ok)caches.open(C).then(c=>c.put(e.request,x.clone()));return x}}).catch(()=>r);return r||n}}))}});
""")
# URLs antigas: página fina que leva ao app certo + sw.js que se desregistra e limpa o cache antigo (PWAs já instalados)
for s,n,_ in APPS:
    os.makedirs('out/'+s)
    open(f'out/{s}/index.html','w').write(f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#53576E"><title>{n}</title>
<body style="font:20px system-ui;background:#53576E;color:#fff;padding:2em"><p>Abrindo o {n}…</p><p><a style="color:#EDE080" href="../#{s}">Continuar</a></p>
<script>(()=>{{let ok=0;const go=()=>{{if(!ok){{ok=1;location.replace((location.protocol=='file:'?'../index.html':'../')+'#{s}')}}}};setTimeout(go,1500);
try{{navigator.serviceWorker.getRegistrations().then(r=>Promise.all(r.filter(x=>/\\/{s}\\/$/.test(x.scope)).map(x=>x.unregister()))).then(()=>caches.keys()).then(k=>Promise.all(k.filter(x=>x.startsWith('{s}-')).map(x=>caches.delete(x)))).catch(()=>{{}}).then(go)}}catch(e){{go()}}}})()</script>''')
    open(f'out/{s}/sw.js','w').write(f"""addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil((async()=>{{for(const k of await caches.keys())if(k.startsWith('{s}-'))await caches.delete(k);
await clients.claim();const cs=await clients.matchAll({{type:'window'}});await registration.unregister();
cs.forEach(c=>c.navigate(new URL('../#{s}',registration.scope).href).catch(()=>{{}}))}})()));
""")
print('index.html',os.path.getsize('out/index.html'),'sw',ver)
