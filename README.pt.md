# <img src="public/favicon.svg" width="32" height="32" align="center" alt=""> Modern Mermaid

Editor online de diagramas [Mermaid](https://mermaid.js.org/). Escreva o código de um lado, veja o diagrama do outro, escolha um tema e exporte para a sua documentação, uma apresentação ou um pull request. Não é preciso instalar nada nem criar conta.

**[Abrir o editor](https://modern-mermaid.mjanez.dev/pt/)** · [Documentação](https://modern-mermaid.mjanez.dev/docs/)

[English](README.md) · [Español](README.es.md) · Português · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.png">
  <img src="docs/images/editor-light.png" alt="Modern Mermaid com o código de uma arquitetura da AWS à esquerda e o diagrama à direita">
</picture>

## O que este fork acrescenta

Este projeto é um fork ampliado de [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid). Do original vêm o editor, a visualização ao vivo, as anotações e 24 dos temas. Esta versão parte daí:

|  | Original | Este fork |
|---|---|---|
| Mermaid | 11 | 13 (beta) |
| Temas | 24 | 38 |
| Ícones de arquitetura | Os 5 incluídos no Mermaid | Mais 240, entre eles os de Azure, AWS e Google Cloud |
| Editor | Realce de sintaxe | Também autocompletar, histórico para desfazer, busca de ícones e abertura de arquivos ao soltá-los |
| Exportação | PNG e JPG | Também SVG, `.mmd` e texto ASCII, com imagens de 1x a 4x |
| Links para compartilhar | Código, tema, fundo e fonte | Também anotações e cores dos nós |
| Armazenamento local | Não tem | Recupera a última sessão e guarda diagramas com nome |
| Telas sensíveis ao toque | Sem suporte | Arrastar para mover, pinça para ampliar e abas em telas pequenas |

Inclui também uma [documentação de referência](https://modern-mermaid.mjanez.dev/docs/) com exemplos que abrem no editor.

## Temas

O mesmo diagrama em seis dos 38 temas. Clique em um para abri-lo no editor.

<table>
  <tr>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=githubDark&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-githubDark.png" alt="GitHub Dark"></a><br>GitHub Dark</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=gitlabLight&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-gitlabLight.png" alt="GitLab Light"></a><br>GitLab Light</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=academic&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-academic.png" alt="Academic Paper"></a><br>Academic Paper</td>
  </tr>
  <tr>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=solarizedLight&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-solarizedLight.png" alt="Solarized Light"></a><br>Solarized Light</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=ghibli&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-ghibli.png" alt="Studio Ghibli"></a><br>Studio Ghibli</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=brutalist&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-brutalist.png" alt="Brutalist"></a><br>Brutalist</td>
  </tr>
</table>

## Ícones de arquitetura em nuvem

Escreva o ícone como `pacote:nome` em qualquer diagrama `architecture-beta`:

```text
architecture-beta
  group cloud(azure:subscription)[Azure]
  service api(azure:container-apps)[API] in cloud
  service db(azure:postgresql)[Database] in cloud

  api:R --> L:db
```

Procure todos no [catálogo de ícones](https://modern-mermaid.mjanez.dev/docs/icons) ou pressione `Ctrl/Cmd + K` no editor. Esses pacotes fazem parte do Modern Mermaid, por isso o GitHub e outros visualizadores de Mermaid podem não exibi-los. Nesses casos, exporte o diagrama como imagem.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icons-dark.png">
  <img src="docs/images/icons-light.png" alt="Catálogo de ícones com busca e filtros por pacote">
</picture>

## Bom saber

- Os rascunhos e os diagramas salvos ficam no seu navegador. Se você limpar os dados do site, eles se perdem.
- O link para compartilhar contém o diagrama inteiro: quem tiver o link pode lê-lo.
- As anotações vão no link, mas não aparecem nas imagens exportadas.
- O texto ASCII funciona com fluxogramas, diagramas de sequência, ER e alguns outros. O editor avisa quando um tipo não tem versão em texto.
- Clique com o botão direito em um nó, ou mantenha-o pressionado em telas sensíveis ao toque, para mudar a cor.
| Atalho | Ação |
|---|---|
| `Ctrl/Cmd + K` | Procurar um ícone |
| `Ctrl/Cmd + /` | Comentar ou descomentar linhas |
| `Ctrl/Cmd + Z`, `Ctrl/Cmd + Shift + Z` | Desfazer, refazer |
| `Esc` | Sair da tela cheia ou fechar um menu |

## Executar localmente

Você precisa do Node.js 20.19+ ou 22.12+ e do pnpm.

```bash
git clone https://github.com/mjanez/modern-mermaid.git
cd modern-mermaid
pnpm install
pnpm dev
```

O editor abre em http://localhost:5173. Para usá-lo como extensão do Chrome, execute `pnpm build:extension` e carregue a pasta `dist-extension` em `chrome://extensions` com o modo de desenvolvedor ativado.

Antes de abrir um pull request, leia o [CONTRIBUTING.md](CONTRIBUTING.md) e execute `pnpm lint`, `pnpm test` e `pnpm build`. Agentes de código têm um guia próprio em [AGENTS.md](AGENTS.md) e uma [skill](skills/modern-mermaid/SKILL.md) para criar diagramas com o editor.

## Licença e créditos

[MIT](LICENSE), como o projeto original. Obrigado a [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) e a quem contribuiu com ele pela base deste editor, e à equipe do [Mermaid](https://mermaid.js.org/) pelo motor de diagramas.
