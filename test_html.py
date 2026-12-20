# teste headless do site único (python3 test_html.py; requer playwright+chromium). Roda build e gen_example antes. OFFLINE: qualquer request externo falha.
import sys,pathlib,json,copy,subprocess,threading,http.server,functools,tempfile,shutil as sh2
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
subprocess.run([sys.executable,'build.py'],check=True,stdout=subprocess.DEVNULL);subprocess.run(['node','gen_example.js'],check=True,stdout=subprocess.DEVNULL)
OUT=pathlib.Path('out').resolve();bad=0
URL=lambda n:OUT.joinpath('index.html').as_uri()+('#'+n if n else '')
base=json.load(open('base.json'));snap0=json.load(open('default_snapshot.json'));EX=json.load(open('out/exemplo-registros.json'))
J=json.dumps
COT_EX=J({'ver':1,'snap':EX['snapshot'],'eventos':EX['eventos'],'ult':None,'tema':'auto','tick':{},'importados':[],'ini':'2026-12-18'})
INIT_EX="localStorage.setItem('cotidiano-painel-v1',%s);"%J(COT_EX)
TABS=['hoje','comida','dinheiro','semana','mais']
tab=lambda pg,t,sub=None:(pg.locator(f'#n [data-v={t}]').click(),pg.wait_for_timeout(120),sub and (pg.locator(f'[data-sh=sub][data-v={sub}]').click(),pg.wait_for_timeout(120)))
tam=lambda pg:pg.evaluate("document.getElementById('m').innerHTML.length")
atual=lambda pg:pg.evaluate("document.querySelector('#n .on').dataset.v")
cotev=lambda pg:json.loads(pg.evaluate("localStorage.getItem('cotidiano-painel-v1')"))['eventos']
dups=lambda pg:pg.evaluate("(()=>{const c={};document.querySelectorAll('#m [id]').forEach(e=>c[e.id]=(c[e.id]||0)+1);return Object.keys(c).filter(k=>c[k]>1)})()")
with sync_playwright() as p:
    b=p.chromium.launch()
    ST_COT=lambda nm,eid:json.dumps({'ver':1,'snap':(lambda s:(s['names'].__setitem__(0,nm),s)[1])(copy.deepcopy(snap0)),'eventos':[{'id':eid,'t':'2026-12-18T10:00:00-03:00','d':'2026-12-18','perfil':'casal','tipo':'gasto','v':{'quem':'D','valor':12.5,'descricao':'teste','categoria':'lazer'}}],'ult':None,'tema':'auto','tick':{},'importados':[],'ini':'2026-12-18'})
    ST_CFG=lambda nm:json.dumps({'ver':1,'snap':(lambda s:(s['names'].__setitem__(0,nm),s)[1])(copy.deepcopy(snap0)),'tema':'auto'})
    keys=lambda pg:json.loads(pg.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))"))
    def novo(init=None,online=False,db=None):
        ctx=b.new_context(offline=not online);err=[]
        if init:ctx.add_init_script(init)
        if db is not None:
            def h(route):
                r=route.request;u=r.url
                if '/auth/v1/' in u:return route.fulfill(status=200,content_type='application/json',body='{}')
                if r.method=='POST':
                    for x in json.loads(r.post_data):db[x['id']]=x
                    return route.fulfill(status=201,body='')
                q=parse_qs(urlparse(u).query)
                if q.get('id')==['eq.snap-config']:return route.fulfill(status=200,content_type='application/json',body=json.dumps([{'body':db['snap-config']['body']}] if 'snap-config' in db else []))
                return route.fulfill(status=200,content_type='application/json',body='[]')
            ctx.route('**/rest/v1/**',h);ctx.route('**/auth/v1/**',h)
        pg=ctx.new_page();pg.on('pageerror',lambda e:err.append('erro: '+str(e)))
        pg.on('console',lambda m:err.append('console: '+m.text) if m.type=='error' and 'Failed to load resource' not in m.text else None)
        return ctx,pg,err
    def fim(nome,err):
        global bad
        print(('OK    ' if not err else 'FALHOU'),nome,*err[:4]);bad+=bool(err)
    AUTH="localStorage.setItem('nuvem-auth',JSON.stringify({access:'x',refresh:'y',exp:9999999999,email:'a@b.c'}));"
    ST0=lambda:json.dumps({'ver':1,'snap':(lambda s:(s['est']['stock'].__setitem__('Peito de frango assado',9999),s['orc']['meta']['casa'].__setitem__(0,7777),s)[2])(copy.deepcopy(snap0)),'eventos':[],'ult':None,'tema':'auto','tick':{},'importados':[],'ini':'2026-12-18'})
    # ---- 1. as 5 abas (e Registrar/Analisar), offline, com dados de exemplo: renderizam, sem erro, sem NaN
    ctx=b.new_context(offline=True);ctx.add_init_script(INIT_EX);pg=ctx.new_page();err=[]
    pg.on('console',lambda m:err.append('console: '+m.text) if m.type=='error' else None)
    pg.on('pageerror',lambda e:err.append('erro: '+str(e)))
    pg.on('requestfailed',lambda r:err.append('request externo: '+r.url[:80]) if not r.url.startswith(('file:','data:','blob:')) else None)
    pg.goto(URL('hoje'));pg.wait_for_timeout(500)
    if pg.locator('#n button').count()!=5 or pg.locator('#apps').count()!=1:err.append('barra de abas não tem 5 botões')
    for t in TABS:
        for sub in ([None] if t!='comida' else ['reg','ana']):
            tab(pg,t,sub);tx=pg.inner_text('#m')
            if tam(pg)<500:err.append(f'{t}/{sub} vazia')
            if 'NaN' in tx or 'undefined' in tx or 'Algo deu errado' in tx or 'Não consegui montar' in tx:err.append(f'{t}/{sub} com NaN/erro de tela')
            if pg.locator('#m .top,#m .top3').count():err.append(f'{t}/{sub} ainda tem seletor de perfil antigo')
            if t in('hoje','comida','dinheiro','mais') and (sub in(None,'reg')) and pg.locator('[data-sh=pf][data-v=c]').count()!=(1 if t=='dinheiro' else 0):err.append(f'{t}: Casal no lugar errado')
            if t in('semana','dinheiro') or sub=='ana':
                if pg.locator('[data-sh=pf][data-v=c]').count()!=1 or pg.locator('[data-a=modo]').count()!=2:err.append(f'{t}/{sub}: faltam Casal ou Real|Previsto')
            elif pg.locator('[data-a=modo]').count():err.append(f'{t}/{sub}: Real|Previsto fora de Analisar/Semana')
            peq=pg.evaluate("[...document.querySelectorAll('#m button,#n button,#apps button')].filter(b=>b.offsetParent&&!b.closest('details:not([open])')).map(b=>[b.getBoundingClientRect().height,(b.getAttribute('aria-label')||b.textContent||'').trim().slice(0,20)]).filter(x=>x[0]>0&&x[0]<38)")
            if peq:err.append(f'{t}/{sub} alvos de toque < 38px: {peq[:3]}')
            sem=pg.evaluate("[...document.querySelectorAll('#m button,#n button,#apps button')].filter(b=>!(b.getAttribute('aria-label')||b.textContent||'').trim()).length")
            if sem:err.append(f'{t}/{sub} botões sem nome acessível: {sem}')
            d=dups(pg)
            if d and t!='mais':err.append(f'{t}/{sub} ids repetidos {d[:3]}')
    pg.wait_for_function('window.XLSX',timeout=3000)
    ctx.close();fim('5 abas (Registrar/Analisar) com dados de exemplo',err)
    # ---- 2. rotas: aliases das URLs antigas, hash manual, última aba lembrada, migração do app-ultimo
    ctx,pg,err=novo()
    for h,t in [('cotidiano','hoje'),('nave-mae','semana'),('configurador','mais'),('comida','comida'),('dinheiro','dinheiro')]:
        pg.goto(URL(h));pg.reload();pg.wait_for_timeout(250)
        if atual(pg)!=t or pg.evaluate("location.hash")!='#'+t:err.append(f'#{h} não abriu {t}: {atual(pg)} {pg.evaluate("location.hash")}')
    pg.evaluate("location.hash='#semana'");pg.wait_for_timeout(200)
    if atual(pg)!='semana':err.append('hashchange não trocou de aba')
    pg.goto(URL(''));pg.wait_for_timeout(250)
    if atual(pg)!='semana':err.append('não lembrou a última aba')
    ctx.close();ctx,pg,err2=novo("localStorage.setItem('app-ultimo','configurador')");pg.goto(URL(''));pg.wait_for_timeout(250)
    if atual(pg)!='mais':err2.append('app-ultimo antigo não mapeou para Mais')
    ctx.close();fim('rotas: #cotidiano/#nave-mae/#configurador viram abas novas',err+err2)
    # ---- 3. ações principais (com exemplo): marcar Comi, excluir, fora do plano, gastei, guardar com valor ideal, PDF, cartão
    ctx=b.new_context(offline=True,accept_downloads=True);ctx.add_init_script(INIT_EX);pg=ctx.new_page();err=[]
    pg.on('console',lambda m:err.append('console: '+m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:err.append('erro: '+str(e)))
    pg.goto(URL('hoje'));pg.wait_for_timeout(500);n0=len(cotev(pg))
    pg.locator('[data-a=comi]').first.click();pg.wait_for_timeout(150)
    if cotev(pg)[-1]['tipo']!='refeicao':err.append('Comi não registrou')
    pg.locator('[data-a=exclui]').first.click();pg.wait_for_timeout(150)
    if cotev(pg)[-1]['tipo']!='exclui':err.append('excluir item não registrou')
    pg.locator('[data-a=fora]').first.click();pg.wait_for_timeout(150);pg.locator('#d_cot [data-a=forapick]').first.click();pg.wait_for_timeout(100)
    pg.locator('#d_cot #fg').fill('50');pg.locator('#d_cot [data-a=forasalva]').click();pg.wait_for_timeout(150)
    e=cotev(pg)[-1]
    kc=lambda:pg.evaluate("document.querySelector('.aneis').innerText")
    if e['tipo']!='foraplano':err.append('fora do plano deve entrar pendente (não comido)')
    k0=kc();pg.locator('[data-a=foracheck]').first.click();pg.wait_for_timeout(150);e=cotev(pg)[-1]
    if e['tipo']!='refeicao' or e['v'].get('planejado') is not False:err.append('marcar fora do plano não contou como comido')
    if kc()==k0:err.append('calorias não subiram ao marcar fora do plano')
    pg.locator('[data-a=foracheck]').first.click();pg.wait_for_timeout(150)
    if cotev(pg)[-1]['tipo']!='foraplano' or kc()!=k0:err.append('desmarcar fora do plano não tirou as calorias')
    pg.locator('[data-a=foracheck]').first.click();pg.wait_for_timeout(150)
    if not pg.locator('#m .tag:has-text("fora do plano")').count():err.append('item fora do plano não aparece no card')
    pg.locator('[data-a=trocar]').first.click();pg.wait_for_timeout(150)
    if not pg.evaluate("document.getElementById('d_cot').open"):err.append('trocar não abriu o substituidor')
    pg.locator('#d_cot [data-a=fecha]').first.click();pg.wait_for_timeout(100)
    tab(pg,'dinheiro');pg.locator('[data-a=gastei]').first.click();pg.wait_for_timeout(100);pg.locator('#d_cot #gv').fill('12,5');pg.locator('#d_cot [data-a=gsalva]').click();pg.wait_for_timeout(150)
    if cotev(pg)[-1]['tipo']!='gasto' or cotev(pg)[-1]['v']['valor']!=12.5:err.append('gasto não registrou')
    pg.locator('[data-a=guardei]').first.click();pg.wait_for_timeout(100)
    if not pg.locator('#d_cot #av').input_value():err.append('valor ideal não veio preenchido')
    pg.locator('#d_cot [data-a=asalva]').click();pg.wait_for_timeout(150)
    if cotev(pg)[-1]['tipo']!='aporte' or cotev(pg)[-1]['v']['valor']<=0:err.append('guardar não registrou')
    with pg.expect_download(timeout=5000) as d:pg.locator('[data-a=pdflanc]').first.click()
    if not d.value.suggested_filename.endswith('.pdf'):err.append('PDF não gerado')
    else:
        bts=open(d.value.path(),'rb').read()
        if not bts.startswith(b'%PDF') or len(bts)<1500:err.append('PDF inválido ou vazio')
    tab(pg,'semana');pg.wait_for_timeout(200)
    if pg.locator('.pan').count()!=4:err.append('panorama sem 4 quadros (o registro novo deve aparecer na Semana)')
    pg.locator('[data-a=cartao]').first.click();pg.wait_for_timeout(1500)
    if not pg.evaluate("document.getElementById('d_nave').open"):err.append('cartão do WhatsApp não abriu')
    else:
        im=pg.evaluate("(()=>{const i=document.querySelector('#d_nave img');return i?[i.naturalWidth,i.naturalHeight,i.src.startsWith('blob:')]:null})()")
        if not im or im[0]<500 or im[1]<500 or not im[2]:err.append('cartão do WhatsApp sem imagem válida')
        if not pg.locator('#d_nave a[download]').count():err.append('cartão sem botão de baixar')
    ctx.close();fim('ações principais (Comi, excluir, fora do plano, gastei, guardar, PDF, cartão)',err)
    # ---- 4. configurador (Mais/Comida/Dinheiro): edita, snapshot válido, vai para cotidiano e resumo sem importar à mão
    ctx,pg,err=novo();pg.goto(URL('mais'));pg.wait_for_timeout(300)
    pg.locator('input[data-c=pname]').fill('Diego2');pg.locator('input[data-c=pname]').dispatch_event('change')
    tab(pg,'dinheiro');pg.locator('details[data-k=pct] summary').click();pg.locator('input[data-c=op][data-k=merito]').fill('12');pg.locator('input[data-c=op][data-k=merito]').dispatch_event('change')
    ok=pg.evaluate("validaSnap(__cfg.obj())");obj=pg.evaluate("__cfg.obj()")
    if not ok:err.append('snapshot inválido')
    if obj['names'][0]!='Diego2' or obj['orc']['p']['merito']!=12:err.append('edição não chegou ao snapshot')
    esperado='formato versao ver t names menu0 menu1 prices house metas prof0 prof1 orc alvos freq days log est'.split()
    if list(obj.keys())!=esperado or obj['versao']!=1 or obj['ver']!=1 or obj['formato']!='painel-config':err.append('campos do snapshot diferem do antigo: '+str(list(obj.keys())))
    if set(obj['est'])!={'stock','hb','bought','db','t'}:err.append('est diferente')
    pg.wait_for_timeout(1900)
    k=lambda n:json.loads(pg.evaluate("localStorage.getItem('%s')"%n))
    for n in('cotidiano-painel-v1','nave-mae-v1'):
        s=k(n)['snap']
        if s['names'][0]!='Diego2' or s['orc']['p']['merito']!=12:err.append(n+' não recebeu a edição do configurador')
    if 'Diego2' not in pg.inner_text('#apps'):err.append('nome novo não aparece no seletor de perfil')
    ctx.close()
    ctx,pg,err2=novo();pg.goto(URL('mais'));pg.wait_for_timeout(300)
    pg.set_input_files('[data-eng=cotidiano] #arq',{'name':'c.json','mimeType':'application/json','buffer':J(obj).encode()});pg.wait_for_timeout(200)
    pg.locator('#d_cot [data-a=ok]').click();pg.wait_for_timeout(1700)
    for n in('cotidiano-painel-v1','nave-mae-v1','configurador-v1'):
        v=pg.evaluate("localStorage.getItem('%s')"%n)
        if not v or json.loads(v)['snap']['names'][0]!='Diego2' or json.loads(v)['snap']['orc']['p']['merito']!=12:err2.append(n+': importação no cotidiano não chegou')
    ctx.close();fim('configurador edita, gera snapshot válido e espalha para cotidiano/resumo',err+err2)
    # ---- 5. migração do localStorage antigo
    old=copy.deepcopy(base);old['name']='Antigo';old['p2']['name']='Segunda'
    init="localStorage.setItem('painel-nutri-v1',%s);localStorage.setItem('painel-alvos-2026-12-18-1',%s);"%(J(J(old)),J(J({'casa':12345})))
    ctx,pg,err=novo(init);pg.goto(URL('mais'));pg.wait_for_timeout(300)
    o=pg.evaluate("__cfg.obj()")
    if o['names']!=['Antigo','Segunda']:err.append('nomes não migraram')
    if len(o['menu0'])!=len(old['menu']) or len(o['house'])!=len(old['house']) or o['alvos']!={'casa':12345}:err.append('menu/casa/alvos não migraram')
    if o['orc']!=old['orc'] and o['orc']['meta']!=old['orc']['meta']:err.append('orçamento não migrou')
    if not pg.evaluate("validaSnap(__cfg.obj())"):err.append('inválido')
    ctx.close();fim('migração do localStorage antigo',err)
    ctx,pg,err=novo();pg.goto(URL('mais'));pg.wait_for_timeout(300)
    pg.evaluate("t=>__cfg.tratar(t)",old);pg.locator('#d_conf [data-a=okimp]').click();pg.wait_for_timeout(1700)
    if pg.evaluate("__cfg.obj().names[0]")!='Antigo':err.append('backup antigo não importou')
    if json.loads(pg.evaluate("localStorage.getItem('cotidiano-painel-v1')"))['snap']['names'][0]!='Antigo':err.append('backup antigo não chegou ao cotidiano')
    ctx.close();fim('importa backup do painel antigo (e espalha)',err)
    # ---- 6. planilha xlsx: baixa e reimporta
    ctx,pg,err=novo();pg.goto(URL('mais'));pg.wait_for_timeout(400);pg.wait_for_function('window.XLSX',timeout=3000)
    with pg.expect_download() as d:pg.locator('[data-eng=configurador] [data-a=exp]').click()
    f=d.value.path();pg.evaluate("__cfg.st().snap.names[0]='Mudou'");pg.set_input_files('[data-eng=configurador] #xl',f);pg.wait_for_timeout(300)
    pg.locator('#d_conf [data-a=okimp]').click();pg.wait_for_timeout(200)
    if pg.evaluate("__cfg.obj().names[0]")!='Diego' or not pg.evaluate("validaSnap(__cfg.obj())"):err.append('xlsx não fez o ciclo')
    try:pg.evaluate("(()=>{const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet([{a:1}]),'t');return XLSX.write(w,{bookType:'xlsx',type:'array'}).length})()")
    except Exception as e:err.append('XLSX offline falhou: '+str(e)[:80])
    ctx.close();fim('planilha xlsx exporta e importa',err)
    # ---- 7. nuvem (mock Supabase): configurador envia após editar; cotidiano recebe e espalha para resumo e configurador
    DB={}
    ctx,pg,err=novo(AUTH,True,DB);pg.goto(URL('comida'));pg.wait_for_timeout(400)
    pg.locator('[data-a=add][data-m=Lanche]').click();pg.locator('#q').fill('Castanha')
    alim=pg.locator('#fl button').first.get_attribute('data-n');pg.locator('#fl button').first.click();pg.locator('#gr').fill('10');pg.locator('#d_conf [data-a=ok]').click()
    pg.locator('[data-a=preco]').first.click();pg.locator('#po').select_option('');pg.locator('#pv1').fill('9,99');pg.locator('#pe').fill('500');pg.locator('#d_conf [data-a=okp]').click()
    precoN=pg.evaluate("Object.entries(__cfg.st().snap.prices).find(([n,p])=>p.p==9.99)?.[0]")
    tab(pg,'mais');pg.locator('input[data-c=pname]').fill('Diego2');pg.locator('input[data-c=pname]').dispatch_event('change')
    pg.wait_for_timeout(4300)
    cb=DB.get('snap-config',{}).get('body')
    if not cb:err.append('nada foi enviado à nuvem')
    else:
        if cb['names'][0]!='Diego2' or not cb.get('cfgT'):err.append('nuvem sem nome/cfgT')
        if not any(x[0]==alim and x[1]==10 for x in cb['menu0']):err.append('cardápio não foi à nuvem')
        if not precoN:err.append('preço não editado')
    ctx.close();fim('configurador envia à nuvem após editar',err)
    DB2={};ctx,pg,err=novo(AUTH,True,DB2);pg.goto(URL('mais'));pg.wait_for_timeout(2500)
    ctx.close();fim('nenhum envio antes da primeira interação',[] if not DB2.get('snap-config') else ['enviou sem interação'])
    ctx,pg,err=novo(AUTH+"localStorage.setItem('cotidiano-painel-v1',%s);"%J(ST0()),True,DB);pg.goto(URL('mais'));pg.wait_for_timeout(2800)
    for n,g in [('cotidiano-painel-v1',lambda s:s),('nave-mae-v1',lambda s:s)]:
        v=pg.evaluate("localStorage.getItem('%s')"%n)
        if not v:err.append(n+' sem dados');continue
        sn=json.loads(v)['snap']
        if sn['names'][0]!='Diego2':err.append(n+': nome não chegou')
        if not any(x[0]==alim and x[1]==10 for x in sn['menu0']):err.append(n+': cardápio não chegou')
        if precoN and sn['prices'].get(precoN,{}).get('p')!=9.99:err.append(n+': preço não chegou')
        if sn['est']['stock'].get('Peito de frango assado')!=9999:err.append(n+': estoque local não preservado')
        if sn['orc']['meta']['casa'][0]!=7777:err.append(n+': saldo local não preservado')
    if pg.evaluate("__cfg.st().snap.names[0]")!='Diego2' or not any(x[0]==alim for x in pg.evaluate("__cfg.st().snap.menu0")):err.append('configurador não recebeu a nuvem')
    ctx.close();fim('nuvem: cotidiano recebe a configuração, espalha e preserva estoque/saldos',err)
    # ---- 8. dados antigos dos 3 apps preservados; interação em um motor não toca nos dados dos outros
    pre={'cotidiano-painel-v1':ST_COT('Zeca','ev-cot-1'),'nave-mae-v1':ST_COT('Zeca','ev-nave-1'),'configurador-v1':ST_CFG('Zeca'),'cotidiano-aba':'compras','cotidiano-perfil':'1','configurador-aba':'precos'}
    init=''.join("localStorage.setItem(%s,%s);"%(J(k),J(v)) for k,v in pre.items())
    ctx,pg,err=novo(init);pg.goto(URL('hoje'));pg.wait_for_timeout(400)
    if 'Zeca' not in pg.inner_text('#apps'):err.append('perfil não mostra o nome antigo')
    if pg.locator('[data-sh=pf][data-v="1"].on').count()!=1:err.append('perfil antigo (Tamires) não restaurado')
    for t in TABS:
        tab(pg,t)
        if tam(pg)<200:err.append(t+' vazia')
    k1=keys(pg)
    if k1['configurador-v1']!=pre['configurador-v1']:err.append('configurador-v1 mudou sem edição')
    a=json.loads(pre['cotidiano-painel-v1']);o=json.loads(k1['cotidiano-painel-v1'])
    if o['eventos']!=a['eventos'] or o['snap']['names'][0]!='Zeca':err.append('cotidiano-painel-v1 alterado')
    n=json.loads(k1['nave-mae-v1']);ids={e['id'] for e in n['eventos']}
    if not {'ev-nave-1','ev-cot-1'}<=ids or n['snap']['names'][0]!='Zeca':err.append('resumo perdeu eventos ou recebeu os do cotidiano de forma errada: '+str(ids))
    tab(pg,'semana');pg.wait_for_timeout(200)
    if 'Zeca' not in pg.inner_text('#apps'):err.append('semana sem dados antigos')
    ctx.close();fim('migração: dados dos 3 apps preservados (resumo ganha os registros do cotidiano)',err)
    # ---- 9. só cria as chaves necessárias; interação em outra aba não dispara o envio do configurador
    ctx,pg,err=novo();pg.goto(URL('hoje'));pg.wait_for_timeout(300)
    for t in TABS:tab(pg,t)
    ks=set(keys(pg))
    if any(k.startswith('nave-') for k in ks):err.append('criou chaves do resumo sem necessidade: '+str(sorted(ks)))
    ctx.close();fim('não cria chaves de outros motores sem uso',err)
    DB3={};ctx,pg,err=novo(AUTH,True,DB3);pg.goto(URL('hoje'));pg.wait_for_timeout(500)
    for t in TABS:tab(pg,t)
    pg.wait_for_timeout(4200)
    if 'snap-config' in DB3:err.append('configurador enviou por interação fora dele')
    tab(pg,'mais');pg.locator('input[data-c=pname]').fill('Zé');pg.locator('input[data-c=pname]').dispatch_event('change');pg.wait_for_timeout(4300)
    if DB3.get('snap-config',{}).get('body',{}).get('names',[''])[0]!='Zé':err.append('edição no configurador não foi enviada')
    ctx.close();fim('configurador não envia por interação em outra aba',err)
    # ---- 10. URLs antigas redirecionam
    MAP={'cotidiano':'hoje','nave-mae':'semana','configurador':'mais'}
    for a in MAP:
        ctx,pg,err=novo();pg.goto((OUT/a/'index.html').as_uri());pg.wait_for_url(lambda u:u.endswith('index.html#'+a) or u.endswith('index.html#'+MAP[a]),timeout=6000);pg.wait_for_timeout(300)
        if tam(pg)<200 or atual(pg)!=MAP[a]:err.append('não abriu a aba equivalente após redirecionar')
        if 'unregister' not in (OUT/a/'sw.js').read_text():err.append('sw antigo não se desregistra')
        ctx.close();fim('URL antiga '+a+'/ redireciona para '+MAP[a],err)
    # ---- 11. xlsx sob demanda
    ctx,pg,err=novo();pg.goto(URL('hoje'));pg.wait_for_timeout(300)
    if pg.evaluate("!!window.XLSX"):err.append('carregou o xlsx sem precisar')
    tab(pg,'mais');pg.wait_for_function('window.XLSX',timeout=3000)
    ctx.close();fim('xlsx carrega só ao abrir Mais',err)
    # ---- 12. backup de tudo
    ctx,pg,err=novo(init+AUTH);pg.goto(URL('hoje'));pg.wait_for_timeout(300)
    if 'pend' not in (pg.locator('#bkb').get_attribute('class') or ''):err.append('sem indicador de backup pendente')
    pg.locator('#bkb').click()
    with pg.expect_download() as d:pg.locator('[data-bk=exp]').click()
    arq=str(pathlib.Path(tempfile.mkdtemp())/'bk.json');d.value.save_as(arq);bk=json.load(open(arq))
    if bk.get('formato')!='painel-backup-total' or 'nuvem-auth' in bk['dados']:err.append('formato ou senha no backup')
    for kk in ('cotidiano-painel-v1','configurador-v1'):
        if bk['dados'].get(kk)!=pre[kk]:err.append('backup sem '+kk)
    if 'nave-mae-v1' not in bk['dados']:err.append('backup sem nave-mae-v1')
    if 'pend' in (pg.locator('#bkb').get_attribute('class') or ''):err.append('indicador não limpou após backup')
    ctx.close()
    ctx2,pg2,err2=novo();pg2.goto(URL('hoje'));pg2.wait_for_timeout(300);pg2.locator('#bkb').click()
    pg2.set_input_files('#bkarq',{'name':'x.json','mimeType':'application/json','buffer':b'{"a":1}'});pg2.wait_for_timeout(150)
    if 'não é um backup' not in pg2.inner_text('#bkmsg'):err2.append('aceitou arquivo errado')
    pg2.set_input_files('#bkarq',arq);pg2.wait_for_timeout(150)
    with pg2.expect_navigation():pg2.locator('[data-bk=ok]').click()
    pg2.wait_for_timeout(500);kk=keys(pg2)
    for n in ('cotidiano-painel-v1','configurador-v1'):
        if kk.get(n)!=pre[n]:err2.append('restauração não trouxe '+n)
    if 'Zeca' not in pg2.inner_text('#apps'):err2.append('app não mostra dados restaurados')
    ctx2.close();fim('backup de tudo exporta e restaura',err+err2)
    # ---- 13. Semana: panorama visual, perfis, quadros levam às abas de análise
    ctx,pg,err=novo(init);pg.goto(URL('semana'));pg.wait_for_timeout(400)
    tx=pg.inner_text('#m')
    if 'Panorama' not in tx or pg.locator('.pan').count()!=4 or pg.locator('.tira').count()<1:err.append('panorama incompleto')
    if 'NaN' in tx or 'undefined' in tx:err.append('NaN/undefined na tela')
    for v in ('0','1','c'):
        pg.locator(f'[data-sh=pf][data-v="{v}"]').click();pg.wait_for_timeout(100)
        if pg.locator('.pan').count()!=4 or 'NaN' in pg.inner_text('#m'):err.append('panorama falhou no perfil '+v)
    pg.locator('.pan').nth(1).click();pg.wait_for_timeout(150)
    if atual(pg)!='comida' or pg.locator('[data-sh=sub][data-v=ana].on').count()!=1:err.append('quadro Mercado não abriu Comida > Analisar')
    ctx.close();fim('Semana é um panorama visual',err)
    # ---- 14. service worker único, offline total, URL antiga offline
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(OUT))
    class Q(H.func):
        def log_message(self,*a):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(OUT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
    base_url=f'http://127.0.0.1:{srv.server_port}/'
    ctx=b.new_context();pg=ctx.new_page();err=[]
    pg.on('pageerror',lambda e:err.append('erro: '+str(e)))
    pg.goto(base_url+'#semana');pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(1500)
    n_sw=pg.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)")
    if n_sw!=1:err.append(f'{n_sw} service workers registrados')
    ctx.set_offline(True)
    pg.goto(base_url+'#mais');pg.reload();pg.wait_for_timeout(500)
    if tam(pg)<200:err.append('offline: tela vazia')
    pg.goto(base_url+'cotidiano/');pg.wait_for_url(lambda u:u.endswith('/#cotidiano') or u.endswith('/#hoje'),timeout=6000);pg.wait_for_timeout(300)
    if tam(pg)<200:err.append('offline: URL antiga não abriu')
    ctx.close();srv.shutdown();fim('service worker único: offline total e URL antiga offline',err)
    # ---- 15. aviso de nova versão
    tmp=pathlib.Path(tempfile.mkdtemp())/'o';sh2.copytree(OUT,tmp)
    srv2=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(tmp)));threading.Thread(target=srv2.serve_forever,daemon=True).start()
    u2=f'http://127.0.0.1:{srv2.server_port}/'
    ctx=b.new_context();pg=ctx.new_page();err=[]
    pg.goto(u2);pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");pg.wait_for_timeout(1500);pg.reload();pg.wait_for_timeout(600)
    if pg.locator('#upd').count():err.append('banner sem haver versão nova')
    (tmp/'sw.js').write_text((tmp/'sw.js').read_text().replace("const C='painel-","const C='painel-z",1))
    pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");pg.wait_for_selector('#upd',timeout=6000)
    if 'Atualizar' not in pg.inner_text('#upd'):err.append('banner sem botão')
    ctx.close();srv2.shutdown();fim('aviso de nova versão',err)
    b.close()
print('0 FALHOU' if not bad else f'{bad} FALHOU');sys.exit(bad)
