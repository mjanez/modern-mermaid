# <img src="public/favicon.svg" width="32" height="32" align="center" alt=""> Modern Mermaid

Editor online de diagramas [Mermaid](https://mermaid.js.org/). Escribe el código a un lado, mira el diagrama al otro, elige un tema y expórtalo para tu documentación, una presentación o un pull request. No hay que instalar nada ni crear una cuenta.

**[Abrir el editor](https://modern-mermaid.mjanez.dev/es/)** · [Documentación](https://modern-mermaid.mjanez.dev/docs/)

[English](README.md) · Español · [Português](README.pt.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.png">
  <img src="docs/images/editor-light.png" alt="Modern Mermaid con el código de una arquitectura de AWS a la izquierda y el diagrama a la derecha">
</picture>

## Qué añade este fork

Este proyecto es un fork ampliado de [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid). Del original vienen el editor, la vista previa en vivo, las anotaciones y 24 de los temas. Esta versión parte de ahí:

|  | Original | Este fork |
|---|---|---|
| Mermaid | 11 | 13 (beta) |
| Temas | 24 | 38 |
| Iconos de arquitectura | Los 5 que incluye Mermaid | 240 más, entre ellos los de Azure, AWS y Google Cloud |
| Editor | Resaltado de sintaxis | Además, autocompletado, historial para deshacer, buscador de iconos y carga de archivos al soltarlos |
| Exportación | PNG y JPG | Además, SVG, `.mmd` y texto ASCII, con imágenes de 1x a 4x |
| Enlaces para compartir | Código, tema, fondo y fuente | Además, anotaciones y colores de los nodos |
| Guardado local | No tiene | Recupera la última sesión y guarda diagramas con nombre |
| Pantallas táctiles | Sin soporte | Arrastrar para mover, pellizcar para ampliar y pestañas en pantallas pequeñas |

También incluye una [documentación de referencia](https://modern-mermaid.mjanez.dev/docs/) con ejemplos que se abren en el editor.

## Temas

El mismo diagrama en seis de los 38 temas. Pulsa uno para abrirlo en el editor.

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

## Iconos de arquitectura cloud

Escribe el icono como `paquete:nombre` en cualquier diagrama `architecture-beta`:

```text
architecture-beta
  group cloud(azure:subscription)[Azure]
  service api(azure:container-apps)[API] in cloud
  service db(azure:postgresql)[Database] in cloud

  api:R --> L:db
```

Puedes buscarlos todos en el [catálogo de iconos](https://modern-mermaid.mjanez.dev/docs/icons) o pulsar `Ctrl/Cmd + K` en el editor. Estos paquetes son propios de Modern Mermaid, así que GitHub y otros visores de Mermaid pueden no mostrarlos. En esos casos, exporta el diagrama como imagen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icons-dark.png">
  <img src="docs/images/icons-light.png" alt="Catálogo de iconos con buscador y filtros por paquete">
</picture>

## Conviene saber

- Los borradores y los diagramas guardados se quedan en tu navegador. Si borras los datos del sitio, se pierden.
- El enlace para compartir contiene el diagrama completo: quien tenga el enlace puede leerlo.
- Las anotaciones viajan en el enlace, pero no aparecen en las imágenes exportadas.
- El texto ASCII funciona con diagramas de flujo, de secuencia, ER y algunos más. El editor avisa cuando un tipo no tiene versión en texto.
- Haz clic derecho en un nodo, o mantenlo pulsado en pantallas táctiles, para cambiarle el color.
| Atajo | Acción |
|---|---|
| `Ctrl/Cmd + K` | Buscar un icono |
| `Ctrl/Cmd + /` | Comentar o descomentar líneas |
| `Ctrl/Cmd + Z`, `Ctrl/Cmd + Shift + Z` | Deshacer, rehacer |
| `Esc` | Salir de pantalla completa o cerrar un menú |

## Ejecutarlo en local

Necesitas Node.js 20.19+ o 22.12+ y pnpm.

```bash
git clone https://github.com/mjanez/modern-mermaid.git
cd modern-mermaid
pnpm install
pnpm dev
```

El editor se abre en http://localhost:5173. Para usarlo como extensión de Chrome, ejecuta `pnpm build:extension` y carga la carpeta `dist-extension` desde `chrome://extensions` con el modo de desarrollador activado.

Antes de abrir un pull request, lee [CONTRIBUTING.md](CONTRIBUTING.md) y ejecuta `pnpm lint`, `pnpm test` y `pnpm build`. Los agentes de código tienen su propia guía en [AGENTS.md](AGENTS.md) y una [skill](skills/modern-mermaid/SKILL.md) para crear diagramas con el editor.

## Licencia y créditos

[MIT](LICENSE), igual que el proyecto original. Gracias a [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) y a quienes contribuyeron a él por la base de este editor, y al equipo de [Mermaid](https://mermaid.js.org/) por el motor de diagramas.
