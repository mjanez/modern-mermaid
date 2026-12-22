import { writeFile } from 'node:fs/promises';
import { icons } from '@iconify-json/logos';

const iconNames = [
  'microsoft',
  'microsoft-icon',
  'microsoft-azure',
  'azure',
  'azure-icon',
  'microsoft-power-bi',
  'docker',
  'docker-icon',
  'postgresql',
  'google-cloud',
  'google-cloud-platform',
  'google-cloud-run',
  'google-icon',
  'aws',
  'kubernetes',
  'redis',
  'kafka-icon',
  'github-icon',
  'gitlab-icon',
  'linux-tux',
  'nginx',
  'python',
  'nodejs-icon',
  'react',
  'typescript-icon',
  'mongodb-icon',
  'mysql-icon',
  'elasticsearch',
  'grafana',
  'prometheus',
  'terraform-icon',
  'rabbitmq-icon',
  'snowflake-icon',
  'cloudflare-icon',
  'datadog-icon',
  // AWS Services
  'aws-lambda',
  'aws-s3',
  'aws-ec2',
  'aws-rds',
  'aws-dynamodb',
  'aws-eks',
  'aws-api-gateway',
  'aws-cloudfront',
  'aws-sqs',
  'aws-sns',
  // Languages & Frameworks
  'go',
  'rust',
  'java',
  'dotnet',
  'nextjs-icon',
  'vue',
  'angular-icon',
  'svelte-icon',
  'tailwindcss-icon',
  'vite',
  'graphql',
  'prisma',
  // Data, Databases & Analytics
  'supabase-icon',
  'firebase',
  'databricks-icon',
  'dbt-icon',
  'apache-spark',
  'airflow-icon',
  'clickhouse-icon',
  'duckdb-icon',
  'opensearch-icon',
  // DevOps, CI/CD, Hosting & Security
  'vercel-icon',
  'netlify-icon',
  'helm',
  'argo-icon',
  'ansible',
  'vault-icon',
  'consul',
  'envoy',
  'sentry-icon',
  'sonarqube',
  'jenkins',
  'circleci',
  // AI & Collaboration / SaaS
  'openai-icon',
  'anthropic-icon',
  'hugging-face-icon',
  'stripe',
  'twilio',
  'slack-icon',
  'jira',
  'notion-icon',
  'figma',
  'postman-icon',
  // AWS Extended
  'aws-vpc',
  'aws-elb',
  'aws-iam',
  'aws-cloudwatch',
  'aws-kinesis',
  'aws-step-functions',
  'aws-eventbridge',
  'aws-cognito',
  'aws-fargate',
  'aws-ecs',
  'aws-route53',
  'aws-secrets-manager',
  'aws-aurora',
  'aws-redshift',
  'aws-glue',
  'aws-athena',
  'aws-bedrock',
  'aws-amplify',
  'aws-app-mesh',
  'aws-appflow',
  'aws-appsync',
  'aws-backup',
  'aws-batch',
  'aws-certificate-manager',
  'aws-cloudformation',
  'aws-cloudsearch',
  'aws-cloudtrail',
  'aws-codebuild',
  'aws-codecommit',
  'aws-codedeploy',
  'aws-codepipeline',
  'aws-codestar',
  'aws-config',
  'aws-documentdb',
  'aws-elastic-beanstalk',
  'aws-elasticache',
  'aws-glacier',
  'aws-keyspaces',
  'aws-kms',
  'aws-lake-formation',
  'aws-lightsail',
  'aws-mobilehub',
  'aws-mq',
  'aws-msk',
  'aws-neptune',
  'aws-open-search',
  'aws-opsworks',
  'aws-quicksight',
  'aws-ses',
  'aws-shield',
  'aws-systems-manager',
  'aws-timestream',
  'aws-waf',
  'aws-xray',
  // Networking, Gateways & Orchestration
  'cloudflare-workers-icon',
  'kong-icon',
  'rancher-icon',
  'openshift',
  'nomad',
  // Databases, Messaging & Workflows
  'cassandra',
  'couchdb',
  'neo4j',
  'influxdb',
  'sqlite',
  'mariadb-icon',
  'oracle',
  'nats-icon',
  'temporal-icon',
  // Observability & Auth
  'kibana',
  'logstash',
  'opentelemetry-icon',
  'new-relic-icon',
  'dynatrace-icon',
  'splunk',
  'auth0-icon',
  'okta-icon',
  'oauth',
  'jwt-icon',
  // Backend & Runtimes
  'fastapi-icon',
  'django-icon',
  'spring-icon',
  'nestjs',
  'express',
  'deno',
  'bun',
  'elixir',
  'scala',
  'kotlin-icon',
  'php',
  // CI/CD & IaC
  'github-actions',
  'gitlab',
  'bitbucket',
  'pulumi-icon',
  'packer',
  'vagrant-icon',
  // Vector DBs & AI
  'qdrant-icon',
  'pinecone-icon',
  'weaviate-icon',
  'milvus-icon',
  'langchain-icon',
];

/**
 * Icons whose official Iconify SVG relies on `<mask>` + `<use>` for rounded
 * silhouettes, which Mermaid's `@mermaid-js/plugin-icons` strips.
 */
const customBodies = {
  'microsoft-power-bi': {
    body:
      '<rect x="142.222" y="0" width="113.778" height="341.333" rx="14.222" fill="#d7960f"/>' +
      '<rect x="71.111" y="85.333" width="113.778" height="256" rx="14.222" fill="#eec231"/>' +
      '<rect x="0" y="170.667" width="113.778" height="170.666" rx="14.222" fill="#f8de6d"/>',
    width: 256,
    height: 342,
  },
};

function parseHexColor(color) {
  if (!color || !color.startsWith('#')) return null;
  let hex = color.slice(1).trim();
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (hex.length !== 6) return null;
  const num = Number.parseInt(hex, 16);
  if (Number.isNaN(num)) return null;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHexColor([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function extractGradientMap(body) {
  const gradients = new Map();
  const gradientRegex = /<(?:linearGradient|radialGradient)\b([^>]*)>([\s\S]*?)<\/(?:linearGradient|radialGradient)>/gi;

  for (const match of body.matchAll(gradientRegex)) {
    const attrs = match[1];
    const inner = match[2];
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    if (!idMatch) continue;
    const id = idMatch[1];

    const stops = [];
    for (const stopMatch of inner.matchAll(/<stop\b([^>]*)\/?>/gi)) {
      const stopAttrs = stopMatch[1];
      const colorMatch = stopAttrs.match(/\bstop-color=["']([^"']+)["']/i);
      const opacityMatch = stopAttrs.match(/\bstop-opacity=["']([^"']+)["']/i);
      const color = colorMatch ? colorMatch[1].trim() : null;
      const opacity = opacityMatch ? Number.parseFloat(opacityMatch[1]) : 1;
      stops.push({ color, opacity: Number.isFinite(opacity) ? opacity : 1 });
    }

    if (stops.length === 0) continue;

    // Pure transparent shadow overlay (no explicit color, low opacity fading out):
    // drop it instead of flattening to an opaque black blob.
    const hasExplicitColor = stops.some((s) => s.color !== null);
    const maxOpacity = Math.max(...stops.map((s) => s.opacity));
    if (!hasExplicitColor && maxOpacity < 0.5) {
      gradients.set(id, { drop: true });
      continue;
    }

    const coloredStops = stops.filter((s) => s.color !== null);
    const pickedStops = coloredStops.length > 0 ? coloredStops : stops;
    const firstRgb = parseHexColor(pickedStops[0].color);
    const lastRgb = parseHexColor(pickedStops[pickedStops.length - 1].color);

    let resolvedColor;
    if (firstRgb && lastRgb) {
      resolvedColor = toHexColor([
        (firstRgb[0] + lastRgb[0]) / 2,
        (firstRgb[1] + lastRgb[1]) / 2,
        (firstRgb[2] + lastRgb[2]) / 2,
      ]);
    } else {
      resolvedColor = pickedStops[0].color || '#000000';
    }

    gradients.set(id, { drop: false, color: resolvedColor });
  }

  return gradients;
}

/**
 * Mermaid's `@mermaid-js/plugin-icons` strips `<defs>`, `<linearGradient>`,
 * `<radialGradient>`, `<mask>`, `<clipPath>`, `<use>` and turns any `url(#...)`
 * fill/stroke into `currentColor` (rendering multi-color logos solid black).
 * Flatten gradients into representative solid brand colors so icons render cleanly.
 */
function flattenSvgForMermaid(body) {
  const gradients = extractGradientMap(body);

  let cleaned = body
    .replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/gi, '')
    .replace(/<mask\b[^>]*>[\s\S]*?<\/mask>/gi, '')
    .replace(/<clipPath\b[^>]*>[\s\S]*?<\/clipPath>/gi, '')
    .replace(/\s+(?:mask|clip-path|filter)=["']url\([^)]+\)["']/gi, '');

  // Remove shape elements whose fill is a dropped transparent shadow gradient.
  for (const [id, info] of gradients.entries()) {
    if (info.drop) {
      const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const dropElementRegex = new RegExp(
        `<(?:path|rect|circle|ellipse|polygon)\\b[^>]*\\bfill=["']url\\(#${escapedId}\\)["'][^>]*\\/>`,
        'gi',
      );
      cleaned = cleaned.replace(dropElementRegex, '');
    }
  }

  // Replace remaining url(#id) gradient paints with their flattened solid colors.
  cleaned = cleaned.replace(/\b(fill|stroke)=["']url\(#([^)]+)\)["']/gi, (full, attr, id) => {
    const info = gradients.get(id);
    if (!info) return full;
    if (info.drop) return `${attr}="none"`;
    return `${attr}="${info.color}"`;
  });

  return cleaned.trim();
}

function luminance(color) {
  const [r, g, b] = parseHexColor(color).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** White in these logos is a detail, not lettering on a dark backdrop. */
const inkDespiteWhite = new Set(['vite', 'cassandra']);

/**
 * Paints near-black parts with `currentColor` and keeps the brand color in `color`,
 * so CSS can lighten them on dark themes. Mermaid drops `var()` from icon paints.
 * Logos that contain white are left alone: their dark areas are its backdrop.
 */
function useThemeableInk(name, body) {
  const paints = [...body.matchAll(/\b(?:fill|stroke)="(#[0-9a-f]{3,6})"/gi)].map((m) => m[1]);
  if (!inkDespiteWhite.has(name) && paints.some((color) => luminance(color) > 0.8)) return body;

  const themed = body.replace(/\bfill="(#[0-9a-f]{3,6})"/gi, (full, color) =>
    luminance(color) < 0.05 ? `fill="currentColor" color="${color}"` : full,
  );
  if (/<g\b[^>]*\bfill=/i.test(themed)) return themed;
  return themed.replace(
    /<(path|rect|circle|ellipse|polygon)\b(?![^>]*\bfill=)/gi,
    '<$1 fill="currentColor" color="#000000"',
  );
}

function normalizeIcon(name) {
  const custom = customBodies[name];
  const source = custom ?? icons.icons[name];
  if (!source) {
    throw new Error(`Icon "${name}" was not found in the logos icon set.`);
  }

  const rawLeft = source.left ?? icons.left ?? 0;
  const rawTop = source.top ?? icons.top ?? 0;
  const rawWidth = source.width ?? icons.width ?? 256;
  const rawHeight = source.height ?? icons.height ?? 256;

  const maxDim = Math.max(rawWidth, rawHeight);
  const minDim = Math.min(rawWidth, rawHeight);
  const aspect = maxDim / minDim;

  // Give logos consistent breathing room inside architecture-beta service boxes
  // (80x80) and group headers (30x30) so they never touch edges, arrows, or labels.
  const padRatio = aspect > 2.5 ? 0.08 : 0.14;
  const pad = Math.round(maxDim * padRatio);

  const body = custom ? custom.body : useThemeableInk(name, flattenSvgForMermaid(source.body));

  if (/<defs\b|<mask\b|<clipPath\b|<use\b|url\(#/i.test(body)) {
    throw new Error(`Icon "${name}" still contains unsupported SVG references after flattening.`);
  }

  return {
    body,
    left: rawLeft - pad,
    top: rawTop - pad,
    width: rawWidth + pad * 2,
    height: rawHeight + pad * 2,
  };
}

const selectedIcons = Object.fromEntries(iconNames.map((name) => [name, normalizeIcon(name)]));

const iconPack = {
  prefix: 'logos',
  width: icons.width ?? 256,
  height: icons.height ?? 256,
  icons: selectedIcons,
};

const output = new URL('../src/utils/logoIconPack.ts', import.meta.url);
const source = `import type { IconifyJSON } from 'mermaid';\n\nexport const logosIconPack: IconifyJSON = ${JSON.stringify(iconPack, null, 2)};\n`;

await writeFile(output, source);
console.log(`Generated ${iconNames.length} normalized icons in src/utils/logoIconPack.ts`);
