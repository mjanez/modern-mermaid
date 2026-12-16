import type { Translation } from './i18n';

export interface DiagramTypeDoc {
  id: string;
  name: string;
  descKey: keyof Translation;
  officialUrl: string;
  snippet: string;
}

export const DIAGRAM_TYPE_DOCS: DiagramTypeDoc[] = [
  {
    id: 'type-flowchart',
    name: 'Flowchart',
    descKey: 'docsTypeFlowchartDesc',
    officialUrl: 'https://mermaid.js.org/syntax/flowchart.html',
    snippet: `flowchart LR
  Start([Request]) --> Auth{Authenticated?}
  Auth -->|Yes| API[API Gateway]
  Auth -->|No| Login[Sign In]`,
  },
  {
    id: 'type-sequence',
    name: 'Sequence Diagram',
    descKey: 'docsTypeSequenceDesc',
    officialUrl: 'https://mermaid.js.org/syntax/sequenceDiagram.html',
    snippet: `sequenceDiagram
  participant Client
  participant API
  Client->>API: POST /render
  API-->>Client: 200 OK (SVG)`,
  },
  {
    id: 'type-architecture',
    name: 'Architecture (architecture-beta)',
    descKey: 'docsTypeArchDesc',
    officialUrl: 'https://mermaid.js.org/syntax/architecture.html',
    snippet: `architecture-beta
  group cloud(azure:subscription)[Cloud]
  service api(logos:nodejs-icon)[API] in cloud
  service db(azure:cosmos-db)[DB] in cloud
  api:R --> L:db`,
  },
  {
    id: 'type-class',
    name: 'Class Diagram',
    descKey: 'docsTypeClassDesc',
    officialUrl: 'https://mermaid.js.org/syntax/classDiagram.html',
    snippet: `classDiagram
  class Diagram {
    +string code
    +render() SVG
  }
  Diagram <|-- Flowchart`,
  },
  {
    id: 'type-state',
    name: 'State Diagram',
    descKey: 'docsTypeStateDesc',
    officialUrl: 'https://mermaid.js.org/syntax/stateDiagram.html',
    snippet: `stateDiagram-v2
  [*] --> Idle
  Idle --> Rendering: edit
  Rendering --> Ready: success`,
  },
  {
    id: 'type-er',
    name: 'Entity Relationship (ER)',
    descKey: 'docsTypeErDesc',
    officialUrl: 'https://mermaid.js.org/syntax/entityRelationshipDiagram.html',
    snippet: `erDiagram
  USER ||--o{ DIAGRAM : owns
  DIAGRAM {
    string id PK
    string theme
  }`,
  },
  {
    id: 'type-gantt',
    name: 'Gantt Chart',
    descKey: 'docsTypeGanttDesc',
    officialUrl: 'https://mermaid.js.org/syntax/gantt.html',
    snippet: `gantt
  title Release Plan
  section Core
  Editor   :a1, 2026-01-01, 5d
  Export   :after a1, 3d`,
  },
  {
    id: 'type-pie',
    name: 'Pie Chart',
    descKey: 'docsTypePieDesc',
    officialUrl: 'https://mermaid.js.org/syntax/pie.html',
    snippet: `pie title Traffic by Source
  "Direct" : 45
  "GitHub" : 35
  "Docs" : 20`,
  },
  {
    id: 'type-git',
    name: 'Git Graph',
    descKey: 'docsTypeGitDesc',
    officialUrl: 'https://mermaid.js.org/syntax/gitgraph.html',
    snippet: `gitGraph
  commit
  branch feat/docs
  commit
  checkout main
  merge feat/docs`,
  },
  {
    id: 'type-mindmap',
    name: 'Mindmap',
    descKey: 'docsTypeMindmapDesc',
    officialUrl: 'https://mermaid.js.org/syntax/mindmap.html',
    snippet: `mindmap
  root((Modern Mermaid))
    Themes
      Linear Light
      Linear Dark
    Export
      PNG
      SVG`,
  },
  {
    id: 'type-timeline',
    name: 'Timeline',
    descKey: 'docsTypeTimelineDesc',
    officialUrl: 'https://mermaid.js.org/syntax/timeline.html',
    snippet: `timeline
  title Product Milestones
  v1.0 : Live Editor
  v1.5 : Annotations
  v2.0 : Icon Packs & Docs`,
  },
  {
    id: 'type-quadrant',
    name: 'Quadrant Chart',
    descKey: 'docsTypeQuadrantDesc',
    officialUrl: 'https://mermaid.js.org/syntax/quadrantChart.html',
    snippet: `quadrantChart
  title Priority Matrix
  x-axis Low Effort --> High Effort
  y-axis Low Impact --> High Impact
  Docs: [0.3, 0.85]
  Icons: [0.45, 0.75]`,
  },
  {
    id: 'type-xy',
    name: 'XY Chart',
    descKey: 'docsTypeXyDesc',
    officialUrl: 'https://mermaid.js.org/syntax/xyChart.html',
    snippet: `xychart-beta
  title "Weekly Renders"
  x-axis [Mon, Tue, Wed, Thu, Fri]
  bar [120, 180, 150, 210, 260]
  line [120, 180, 150, 210, 260]`,
  },
];
