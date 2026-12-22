# <img src="public/favicon.svg" width="32" height="32" align="center" alt=""> Modern Mermaid

An online editor for [Mermaid](https://mermaid.js.org/) diagrams. Write the code on one side, see the diagram on the other, then pick a theme and export it for your docs, slides or pull request. There is nothing to install and no account to create.

**[Open the editor](https://modern-mermaid.mjanez.dev/)** · [Documentation](https://modern-mermaid.mjanez.dev/docs/)

English · [Español](README.es.md) · [Português](README.pt.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.png">
  <img src="docs/images/editor-light.png" alt="Modern Mermaid with the code of an AWS architecture on the left and the rendered diagram on the right">
</picture>

## What this fork adds

This is an extended fork of [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid). The original provides the editor, live preview, annotations and 24 of the themes. This version builds on it:

|  | Original | This fork |
|---|---|---|
| Mermaid | 11 | 13 (beta) |
| Themes | 24 | 38 |
| Architecture icons | Mermaid's 5 built-in icons | 240 more, including Azure, AWS and Google Cloud |
| Editor | Syntax highlighting | Also autocomplete, undo history, an icon picker and file drop |
| Export | PNG and JPG | Also SVG, `.mmd` and ASCII text, with images at 1x to 4x |
| Share links | Code, theme, background and font | Also annotations and node colors |
| Local storage | None | Restores your last session and keeps named diagrams |
| Touch screens | Not supported | Drag to pan, pinch to zoom, and tabs on small screens |

It also adds [reference docs](https://modern-mermaid.mjanez.dev/docs/) with examples you can open in the editor.

## Themes

The same flowchart in six of the 38 themes. Select one to open it in the editor.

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

## Cloud architecture icons

Write an icon as `pack:name` in any `architecture-beta` diagram:

```text
architecture-beta
  group cloud(azure:subscription)[Azure]
  service api(azure:container-apps)[API] in cloud
  service db(azure:postgresql)[Database] in cloud

  api:R --> L:db
```

Search all of them in the [icon catalog](https://modern-mermaid.mjanez.dev/docs/icons), or press `Ctrl/Cmd + K` in the editor. These icon packs are part of Modern Mermaid, so GitHub and other Mermaid renderers may not show them. Export the diagram as an image for those.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icons-dark.png">
  <img src="docs/images/icons-light.png" alt="Icon catalog with a search box and filters for each pack">
</picture>

## Good to know

- Drafts and saved diagrams stay in your browser. Clearing the site data deletes them.
- A share link contains the whole diagram, so anyone who has the link can read it.
- Annotations travel in share links but are not included in exported images.
- ASCII works for flowcharts, sequence and ER diagrams, and a few other types. The editor tells you when a type has no text version.
- Right-click a node, or touch and hold it, to change its color.
| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + K` | Find an icon |
| `Ctrl/Cmd + /` | Comment or uncomment lines |
| `Ctrl/Cmd + Z`, `Ctrl/Cmd + Shift + Z` | Undo, redo |
| `Esc` | Leave fullscreen or close a menu |

## Run it locally

You need Node.js 20.19+ or 22.12+ and pnpm.

```bash
git clone https://github.com/mjanez/modern-mermaid.git
cd modern-mermaid
pnpm install
pnpm dev
```

The editor opens at http://localhost:5173. To use it as a Chrome extension, run `pnpm build:extension` and load the `dist-extension` folder from `chrome://extensions` with developer mode on.

Before opening a pull request, read [CONTRIBUTING.md](CONTRIBUTING.md) and run `pnpm lint`, `pnpm test` and `pnpm build`. Coding agents have their own guide in [AGENTS.md](AGENTS.md), and a [skill](skills/modern-mermaid/SKILL.md) for creating diagrams with the editor.

## License and credits

[MIT](LICENSE), like the original project. Thanks to [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) and its contributors for the base of this editor, and to the [Mermaid](https://mermaid.js.org/) team for the diagram engine.
