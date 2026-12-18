# Geraldo Custódio — Website Oficial

Primeira versão estática, bilingue (português/inglês), responsiva e preparada para GitHub Pages.

## Conteúdo
- `index.html`: website público.
- `styles.css`: apresentação visual.
- `script.js`: menu, idioma e carregamento de publicações.
- `admin.html`: área de gestão que encaminha para o editor autenticado do GitHub.
- `data/content.json`: dados de publicações.
- `assets/`: fotografias, ícones e outros ficheiros.

## Publicação gratuita no GitHub Pages
1. Crie um repositório público chamado `geraldo-custodio-oficial` na conta `geraldocustodio045-byte`.
2. Carregue todos os ficheiros desta pasta para a raiz do repositório.
3. No repositório, abra Settings → Pages.
4. Em Build and deployment, seleccione Deploy from a branch.
5. Escolha `main` e `/ (root)` e guarde.
6. O endereço esperado será `https://geraldocustodio045-byte.github.io/geraldo-custodio-oficial/`.

## Gestão exclusiva
O controlo de escrita é feito pelas permissões do repositório GitHub. Não há senha de administrador no JavaScript nem uma senha fraca embutida no site. Mantenha o repositório sob controlo da sua conta e não adicione colaboradores que não devam publicar.

O link do editor em `admin.html` pressupõe que o repositório tenha o nome `geraldo-custodio-oficial`.

## Publicar uma nota
Edite `data/content.json` no GitHub e acrescente um item ao array `posts`:
```json
{
  "date": "2026-12-18",
  "title": "Título da publicação",
  "excerpt": "Resumo curto da publicação.",
  "published": true
}
```
Guarde com Commit changes. A publicação aparece automaticamente na secção Publicações.

## Antes de lançar
- Substituir o e-mail provisório `contacto@exemplo.com`.
- Adicionar fotografias reais autorizadas em `assets/`.
- Rever a biografia e confirmar os dados institucionais.
- Acrescentar o URL público final ao campo `url` do Schema.org em `index.html`.
- Confirmar a versão inglesa de todos os conteúdos.
- Activar autenticação de dois factores na conta GitHub.

## Limites desta primeira versão
GitHub Pages aloja apenas ficheiros estáticos. O painel de administração completo com login próprio, editor visual e armazenamento de fotografias exige um serviço backend. Esta versão usa o acesso privado de escrita do GitHub para assegurar que só a conta autorizada consegue publicar alterações, sem custos de alojamento.
