# Geraldo Custódio — site oficial

Site estático (GitHub Pages) + Appwrite Cloud (região fra). Projecto Appwrite: `6b253fd3000c21a349dc`.
Isolado: não usa nem altera a Associação dos Estudantes nem o Geraldo Custódio Blog (só os liga como projectos).

## 1. Colocar no GitHub (branch separada)
```
git checkout -b redesign-appwrite
# antes de copiar, vê o que já existe (index.html, styles.css, script.js, admin.html, data/content.json)
# copia os ficheiros desta pasta para a raiz do repositório (a pasta tests/ é opcional)
git add . && git commit -m "Nova identidade, painel completo e integração Appwrite"
git push -u origin redesign-appwrite
```
Abre um Pull Request para `main` e revê antes de integrar. O `script.js` e o `data/content.json` antigos deixam de ser usados.

## 2. Consola Appwrite (só no projecto 6b253fd3000c21a349dc)
1. **Overview → Add platform → Web**: hostname `geraldocustodio299-ctrl.github.io` (sem https nem caminho).
2. **Databases → Create database**: ID `site`.
3. Cria as colecções abaixo. Em todas, **Permissions → Create → Label `admin`**, excepto `messages`. Em `posts`, `projects` e `site_settings` liga *Document security*.
   Todos os atributos `string` indicam o tamanho; «ob.» = obrigatório.

| Colecção (ID) | Atributos |
|---|---|
| `posts` | title 200 ob. · slug 200 ob. · summary 500 · body 100000 ob. · category 80 · cover 50 · lang 2 ob. · status 20 ob. · publishedAt datetime. Índices: `slug_lang` (unique: slug + lang), `status`, `publishedAt` |
| `projects` | title 200 ob. · description 2000 ob. · category 100 · pstate 60 · url 500 · cover 50 · position integer · lang 2 ob. · status 20 ob. |
| `site_settings` | def 500 · bio 5000 · interests 1000 · timeline 5000 · photo 50 · photoAlt 200 · email 150 · social 2000. Os documentos têm ID `pt` e `en` (criados pelo painel) |
| `gallery` | kind 10 ob. · caption 200 · album 80 · file 50 · alt 200 · url 500 · vfile 50 · position integer · status 20 ob. (Document security ligado) |
| `media` | fileId 50 ob. · name 200 ob. · mime 30 ob. · size integer ob. · alt 200 ob. · caption 200 |
| `messages` | name 100 · email 150 · subject 150 · message 2000 (todos ob.). Permissions: **Create → Any**; **Read e Delete → Label `admin`**. Document security desligado |

4. **Storage → Create bucket**: ID `videos`, *File security* ligado, tamanho máximo 40 MB, extensões `mp4, webm`, **Create → Label `admin`**. Depois cria o bucket de imagens: ID `images`, *File security* ligado, tamanho máximo 3 MB, extensões `jpg, jpeg, png, webp`. Permissions: **Create → Label `admin`**.
5. **Auth → Settings**: desliga o registo público. **Auth → Users → Create user** com o teu e-mail e uma palavra-passe forte escolhida por ti. Abre o utilizador e, em **Labels**, adiciona `admin`.
6. Activa o que o plano gratuito permitir contra abuso (rate limits) e confirma as quotas em Appwrite.

## 3. Como funciona a segurança
- Quem publica é o painel: rascunhos ficam com leitura só para `label:admin`; ao publicar acrescenta leitura `any`. Criar, editar e apagar exige `label:admin`, imposto pelo Appwrite.
- Não há segredos no código; `config.js` só tem identificadores públicos.
- O texto vindo da base de dados é inserido como texto (nunca como HTML). Ligações externas só `https` e abrem com `noopener noreferrer`.
- Imagens: o painel verifica a assinatura real do ficheiro (JPEG/PNG/WebP), tamanho (3 MB) e dimensões (6000 px). O bucket repete os limites no servidor.

## 4. Como usar o painel (`/admin.html`)
- **Notas**: preencher, Estado «Rascunho» ou «Publicado», Guardar. Para despublicar, Editar e passar a «Rascunho».
- **Projectos**: no primeiro uso, «Importar os 3 projectos base». Se não houver projectos publicados num idioma, o site mostra os textos base.
- **Perfil e site**: escolhe o idioma, edita definição, biografia, interesses, cronologia, fotografia (com texto alternativo), e-mail público e redes. Campos vazios mantêm o texto base. Sem versão inglesa, o site mostra o texto base em inglês.
- **Imagens** (e vídeos): carrega, escreve o texto alternativo; usa-as em capas, na fotografia e na galeria. Ficheiros em uso não podem ser eliminados.
- **Galeria**: escolhe «Fotografia» (de Imagens) ou «Vídeo» (ligação https do YouTube, ou ficheiro MP4/WebM carregado em Imagens). Sem itens publicados, o site mostra espaços reservados.
- **Mensagens**: lê e elimina as mensagens do formulário.

## 5. Testes
`python3 tests/run.py` (precisa de Python, Playwright e Pillow). Usa um Appwrite **simulado** (`tests/mock-appwrite.js`) e valida o código do site e do painel. **Não substitui testar no Appwrite real.**

## Limitações conhecidas
- Não testado contra o Appwrite real nem em Safari/iPhone; o link da biblioteca (jsDelivr, appwrite 16.0.2) deve ser confirmado.
- A recuperação de palavra-passe depende do e-mail do Appwrite; confirma no Appwrite real que o e-mail chega e a ligação volta a `/admin.html`.
- As notas têm ligação própria (`#nota-…`) e botão Partilhar, mas continuam numa só página, por isso o Google indexa mal cada nota em separado.
- Período de conservação das mensagens por definir pelo proprietário (página de privacidade).
- Falta a fotografia real e a cronologia (campos prontos no painel).

## 6. Depois de publicar
1. **Google Search Console**: adiciona a propriedade com o endereço do site, escolhe verificação por «etiqueta HTML», envia-me o conteúdo da etiqueta e eu coloco-a no `index.html`. Depois submete `sitemap.xml`.
2. **Bing Webmaster Tools**: importa a propriedade do Google Search Console.
3. **Velocidade**: abre pagespeed.web.dev, testa o endereço do site (telemóvel e computador) e envia-me o resultado.
4. Não há garantia de posição no Google; a indexação pode demorar dias.
