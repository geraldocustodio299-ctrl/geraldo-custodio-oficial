import subprocess,time,sys,os
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
Image.new('RGB',(40,30),(200,40,30)).save('/tmp/real.png')
png=open('/tmp/real.png','rb').read()
srv=subprocess.Popen([sys.executable,'-m','http.server','8765','--directory',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
res=[]
def T(n,c,x=''):
    res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n+(' | '+str(x) if not c else ''))
B='http://localhost:8765/'
mock=open(ROOT+'/tests/mock-appwrite.js',encoding='utf8').read()
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1280,'height':900})
    ctx.route('https://cdn.jsdelivr.net/**',lambda r:r.fulfill(body=mock,content_type='application/javascript'))
    ctx.route('**/storage/buckets/**',lambda r:r.fulfill(body=png,content_type='image/png'))
    pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:d.accept())
    def wait_msg(txt,t=3000):
        try: pg.wait_for_function("t=>document.querySelector('#msg').textContent.includes(t)",arg=txt,timeout=t);return True
        except: return False
    def tab(n): pg.click(f'.tabs button[data-t={n}]');pg.wait_for_timeout(300)
    def fillf(**k):
        for n,v in k.items(): pg.fill(f'#views form [name={n}]',v)
    def login(e,pw):
        pg.goto(B+'admin.html');pg.wait_for_timeout(300)
        if pg.is_visible('#login'): pg.fill('#le',e);pg.fill('#lp',pw);pg.click('#login button[type=submit]');pg.wait_for_timeout(400)
    # A público inicial (anónimo)
    pg.goto(B+'index.html');pg.wait_for_timeout(500)
    T('público: estado vazio das notas','Ainda não há notas publicadas.' in pg.inner_text('#posts'),pg.inner_text('#posts'))
    T('público: 3 projectos estáticos como fallback',pg.locator('#plist h3').count()==3)
    T('público: GCB com ligação real',pg.get_attribute('#plist a[href*="/gcb/"]','rel')=='noopener noreferrer')
    # B sessão
    login('user@t.pt','Ok-pass-2');T('admin: utilizador sem papel é recusado','permissão' in pg.inner_text('#ls') and pg.is_hidden('#panel'),pg.inner_text('#ls'))
    login('admin@t.pt','errada');T('admin: palavra-passe errada recusada',pg.is_hidden('#panel'))
    login('admin@t.pt','Ok-pass-1');T('admin: administrador entra',pg.is_visible('#panel') and pg.is_hidden('#login'))
    # C notas
    fillf(title='Primeira nota <img src=x onerror=window.__x=1>',body='Parágrafo um.\n\nParágrafo dois.',summary='Resumo curto');pg.click('#views form button[type=submit]')
    T('notas: guardar rascunho',wait_msg('Guardado'))
    fillf(title='Rascunho secreto',body='Não deve aparecer.');pg.click('#views form button[type=submit]');wait_msg('Guardado')
    fillf(title='Primeira nota <img src=x onerror=window.__x=1>',body='Outra');pg.click('#views form button[type=submit]')
    T('notas: slug duplicado bloqueado',wait_msg('Já existe'),pg.inner_text('#msg'))
    pg.click('#views table tr:has-text("Primeira nota") button:has-text("Editar")');pg.select_option('#views form [name=status]','published');pg.click('#views form button[type=submit]')
    T('notas: publicar',wait_msg('Guardado'))
    # D projectos
    tab('projects');pg.click('button.seed');wait_msg('importados');pg.wait_for_timeout(300)
    T('projectos: importação base cria 3',pg.locator('#views table tr td button:has-text("Editar")').count()==3)
    fillf(title='X',description='Y',url='http://inseguro.com');pg.click('#views form button[type=submit]')
    T('projectos: URL não-https rejeitado',wait_msg('https://'))
    # E settings
    tab('settings');fillf(social='x|javascript:alert(1)');pg.click('#views form button[type=submit]')
    T('perfil: ligação social insegura rejeitada',wait_msg('Ligações sociais'))
    fillf(**{'def':'Definição editada no painel.','interests':'Alfa\nBeta','timeline':'2025|Marco confirmado','email':'contacto@exemplo.pt','social':'Site|https://exemplo.pt'});pg.click('#views form button[type=submit]')
    T('perfil: guardar PT',wait_msg('Guardado'))
    # F imagens
    tab('media');pg.set_input_files('#views form input[type=file]',{'name':'falsa.png','mimeType':'image/png','buffer':b'isto nao e uma imagem'});fillf(alt='x');pg.click('#views form button[type=submit]')
    T('imagens: ficheiro falso (sem assinatura PNG) rejeitado',wait_msg('inválido'),pg.inner_text('#msg'))
    fillf(alt='');pg.set_input_files('#views form input[type=file]','/tmp/real.png');pg.click('#views form button[type=submit]')
    T('imagens: sem texto alternativo rejeitado',wait_msg('alternativo'))
    fillf(alt='Retrato de teste');pg.set_input_files('#views form input[type=file]','/tmp/real.png');pg.click('#views form button[type=submit]')
    T('imagens: carregamento válido',wait_msg('carregada'))
    pg.wait_for_timeout(300);T('imagens: aparece na galeria',pg.locator('.thumbs figure').count()==1)
    tab('settings');pg.select_option('#views form [name=photo]',index=1);fillf(photoAlt='Retrato de teste');pg.click('#views form button[type=submit]');wait_msg('Guardado')
    tab('media');pg.click('.thumbs button');T('imagens: eliminar imagem em uso é bloqueado',wait_msg('em uso'),pg.inner_text('#msg'))
    # G público depois de sair
    pg.click('#out');pg.wait_for_timeout(300);pg.goto(B+'index.html');pg.wait_for_timeout(700)
    ptxt=pg.inner_text('#posts')
    T('público: nota publicada visível',"Primeira nota" in ptxt)
    T('público: rascunho oculto','secreto' not in ptxt)
    T('público: HTML no título é texto (sem XSS)',pg.locator('#posts img[src=x]').count()==0 and pg.evaluate('window.__x')is None)
    pg.click('#posts a');pg.wait_for_timeout(200);T('público: leitura da nota em parágrafos',pg.locator('#db p').count()==2);pg.click('#dc')
    T('público: definição editada aparece','editada no painel' in pg.inner_text('.def'))
    T('público: interesses vindos do painel',pg.locator('#ints li').count()==2)
    T('público: cronologia visível',pg.is_visible('#tl') and '2025' in pg.inner_text('#tl'))
    T('público: fotografia com alt',pg.is_visible('#photo') and pg.get_attribute('#photo img','alt')=='Retrato de teste')
    T('público: contacto configurado',pg.locator('#cinfo a[href^="mailto:"]').count()==1 and pg.get_attribute('#cinfo a[target]','rel')=='noopener noreferrer')
    T('público: projectos vêm da base de dados',pg.locator('#plist h3').count()==3 and pg.locator('#plist .strip').count()==0)
    pg.click('.lang button[data-l=en]');pg.wait_for_timeout(600)
    T('EN: sem tradução não mostra versão falsa (notas)','No published notes yet.' in pg.inner_text('#posts'),pg.inner_text('#posts'))
    T('EN: texto estático inglês quando não há dados EN','Young Angolan' in pg.inner_text('.def') and 'Technology' in pg.inner_text('#ints'),pg.inner_text('.def'))
    T('EN: projectos estáticos traduzidos','Students’ Association' in pg.inner_text('#plist'))
    pg.click('.lang button[data-l=pt]');pg.wait_for_timeout(600)
    # H permissões anónimas e contacto
    r=pg.evaluate('''async()=>{const c=new Appwrite.Client(),d=new Appwrite.Databases(c);const o={};
      try{await d.createDocument('site','posts','x1',{title:'h'},[]);o.write='ALLOWED'}catch(e){o.write='denied'}
      try{const l=await d.listDocuments('site','posts',[]);o.drafts=l.documents.filter(x=>x.status==='draft').length}catch(e){o.drafts='err'}
      try{const l=await d.listDocuments('site','messages',[]);o.msgs=l.documents.length}catch(e){o.msgs='denied'}return o}''')
    T('segurança (modelo): escrita anónima recusada',r['write']=='denied',r);T('segurança (modelo): rascunhos invisíveis ao anónimo',r['drafts']==0,r)
    pg.fill('#cf [name=name]','Visitante');pg.fill('#cf [name=email]','v@x.pt');pg.fill('#cf [name=subject]','Olá');pg.fill('#cf [name=message]','Mensagem de teste');pg.click('#cf button[type=submit]');pg.wait_for_timeout(400)
    T('contacto: envio com sucesso','enviada' in pg.inner_text('#cs'),pg.inner_text('#cs'))
    pg.fill('#cf [name=email]','invalido');pg.click('#cf button[type=submit]');T('contacto: validação do e-mail','Preenche' in pg.inner_text('#cs'))
    T('segurança (modelo): anónimo não lê mensagens',r['msgs']==0 or r['msgs']=='denied',r)
    # I mensagens no painel
    login('admin@t.pt','Ok-pass-1');tab('messages');T('admin: vê a mensagem recebida','Mensagem de teste' in pg.inner_text('#views'))
    # J responsivo
    for u in ('index.html','admin.html'):
        m=ctx.new_page();m.set_viewport_size({'width':390,'height':800});m.goto(B+u);m.wait_for_timeout(500)
        T(f'telemóvel: sem scroll horizontal em {u}',m.evaluate('document.documentElement.scrollWidth<=window.innerWidth'));m.close()
    T('sem erros JavaScript',not errs,errs)
    b.close()
srv.terminate()
print(f'\n{sum(res)}/{len(res)} testes passaram');sys.exit(0 if all(res) else 1)
