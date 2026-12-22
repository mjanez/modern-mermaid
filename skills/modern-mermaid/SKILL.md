---
name: modern-mermaid
description: Create, validate, style and share Mermaid diagrams with Modern Mermaid (modern-mermaid.mjanez.dev). Use when the user wants a flowchart, sequence, architecture, ER, Gantt or other Mermaid diagram, a themed share link to one, cloud architecture diagrams with Azure, AWS or GCP icons, or an ASCII version for a terminal, code comment or pull request.
---

# Modern Mermaid

Modern Mermaid is a browser editor for Mermaid 13 diagrams. An agent works with it by writing Mermaid code, checking it with the Mermaid command line, and giving the user the code, a link that opens it in the editor, or both.

## Workflow

1. Choose the diagram type from the table below.
2. Write the code to a `.mmd` file.
3. Validate it. Do not deliver a diagram that fails to render.
4. Deliver the code, and a share link if the user wants to view or edit it.

## Choose a diagram type

| Need | First line |
|---|---|
| Process or decision | `flowchart TD` or `flowchart LR` |
| Calls between systems over time | `sequenceDiagram` |
| Cloud or system architecture | `architecture-beta` |
| Multi-agent workflow | `agentflow LR` |
| Database schema | `erDiagram` |
| Object model | `classDiagram` |
| State machine | `stateDiagram-v2` |
| Schedule | `gantt` |
| Chronology | `timeline` |
| Topic hierarchy | `mindmap` |
| Task board | `kanban` |
| Volume between stages | `sankey-beta` |
| Proportions | `pie` |
| Bars and lines | `xychart-beta` |
| Comparison on several axes | `radar-beta` |
| Prioritization in two axes | `quadrantChart` |
| Root causes | `ishikawa-beta` |
| Others | `gitGraph`, `journey`, `block-beta`, `C4Context`, `wardley-beta` |

## Validate

```bash
npx -y mermaid@13.0.0-beta.6 render diagram.mmd --format svg > /dev/null
```

Exit status 0 means the diagram is valid. On an error, the message goes to stderr.

For text output, use `--format ascii`. Add `--charset ascii` to avoid box-drawing characters. Exit status 2 means that the type has no text renderer: flowchart, sequence, ER, agentflow, block, C4, kanban and ishikawa have one; architecture, class, state, gantt, pie and mindmap do not.

## Architecture icons

Write icons as `pack:name` inside the parentheses of a group or service:

```mermaid
architecture-beta
  group cloud(azure:subscription)[Azure]
  service edge(internet)[Users]
  service api(azure:container-apps)[API] in cloud
  service db(azure:postgresql)[Database] in cloud

  edge:R --> L:api
  api:R --> L:db
```

| Pack | Examples |
|---|---|
| Built in, no prefix | `cloud`, `database`, `disk`, `internet`, `server` |
| `azure:` | `aks`, `app-service`, `container-apps`, `cosmos-db`, `entra-id`, `functions`, `key-vault`, `postgresql`, `storage-account` |
| `gcp:` | `bigquery`, `cloud-run`, `cloud-sql`, `cloud-storage`, `gke`, `pubsub`, `vertex-ai` |
| `logos:` for AWS | `aws-lambda`, `aws-s3`, `aws-rds`, `aws-dynamodb`, `aws-api-gateway`, `aws-eks` |
| `logos:` for other products | `docker-icon`, `kubernetes`, `postgresql`, `redis`, `kafka-icon`, `nodejs-icon`, `python` |

Do not guess names. The complete, searchable catalog is at https://modern-mermaid.mjanez.dev/docs/icons. These packs belong to Modern Mermaid: other renderers, GitHub included, may not show them, and the validation command does not check that an icon exists.

## Create a share link

The link carries the whole diagram in its query string, so opening it sends the content to the site's host. Do not create links for diagrams with secrets or confidential details unless the user agrees; give them the `.mmd` file to drop onto the editor instead.

```bash
deps=$(mktemp -d)
npm install --silent --prefix "$deps" lz-string@1.5.0
NODE_PATH="$deps/node_modules" node -e '
  const { readFileSync } = require("node:fs");
  const { compressToEncodedURIComponent } = require("lz-string");
  const [file, theme] = process.argv.slice(1);
  const url = new URL("https://modern-mermaid.mjanez.dev/");
  url.searchParams.set("c", compressToEncodedURIComponent(readFileSync(file, "utf8")));
  if (theme) url.searchParams.set("theme", theme);
  console.log(url.href);
' diagram.mmd tokyoNight
```

Build the link with `URL` as shown. The compressed text can contain `+`, which must be escaped.

| Parameter | Value |
|---|---|
| `c` | Compressed diagram code |
| `theme` | Theme id |
| `bg` | Background id: `default`, `white`, `black`, `gray`, `dots`, `grid`, `paper-texture` and others |
| `font` | `default`, `inter`, `mono`, `serif`, `handwriting`, `rounded` or `system` |
| `lang` | UI language: `en`, `es`, `pt`, `ja`, `zh-CN` or `zh-TW` |
| `example` | Id of a bundled example, instead of `c`: `architecture-cloud`, `sequence-api`, `er-blog` and others |

### Themes

- Formal documents: `academic` (black and white, serif), `technicalReport`
- Platforms: `githubLight`, `githubDark`, `gitlabLight`, `gitlabDark`, `obsidianLight`, `obsidianDark`
- Code: `oneDark`, `solarizedLight` (monospaced)
- Neutral light: `linearLight` (default), `notion`, `spotless`, `warmPaper`, `material`, `monochrome`
- Dark: `linearDark`, `tokyoNight`, `nord`, `catppuccin`, `darkMinimal`, `noir`, `grafana`
- Expressive: `handDrawn`, `ghibli`, `brutalist`, `memphis`, `cyberpunk`, `aurora`, `doodle`, `organic`, `kawaii`, `win95`

Match the platform where the diagram will be shown. Otherwise use a formal or neutral theme for technical documentation, unless the user asks for something else. Ids are case-sensitive, and an unknown id is ignored.

## What the user does in the editor

These actions have no command-line equivalent, so explain them instead of claiming to have done them:

- Load a file: drop a `.mmd`, or a `.md` that contains a Mermaid code block, onto the window.
- Export: the Export menu produces PNG, JPG, SVG and `.mmd`, with images at 1x to 4x.
- Copy: the Copy menu copies the image, the code, a Markdown block or ASCII text.
- Color a node: right-click it, or touch and hold it on a touch screen.
- Annotate: draw arrows, shapes and text from the toolbar. Annotations travel in share links and are included in exported images.
- Save: the Saved menu keeps named diagrams in that browser only.
