import type { IconifyJSON } from 'mermaid';

/**
 * Curated Google Cloud Platform architecture icon pack (`gcp:*`) designed for
 * Mermaid v13 `@mermaid-js/plugin-icons`.
 *
 * Uses pure SVG primitives (no `<defs>`, gradients, or masks) and a padded
 * 64x64 viewBox (artwork inside 8..56) so icons render cleanly and never
 * trigger `ICON_SIMPLIFIED`.
 */
export const gcpIconPack: IconifyJSON = {
  prefix: 'gcp',
  width: 64,
  height: 64,
  icons: {
    // Google Cloud BigQuery: iconic blue magnifying glass with 3-bar chart
    bigquery: {
      body:
        '<circle cx="28" cy="28" r="17" fill="#4285f4"/>' +
        '<circle cx="28" cy="28" r="12.5" fill="#ffffff"/>' +
        '<rect x="20.5" y="27" width="3.8" height="8" rx="1" fill="#669df6"/>' +
        '<rect x="26.1" y="21" width="3.8" height="14" rx="1" fill="#4285f4"/>' +
        '<rect x="31.7" y="24.5" width="3.8" height="10.5" rx="1" fill="#1a73e8"/>' +
        '<path fill="#1a73e8" d="M38.5 41.5l3-3l12.5 12.5a2.1 2.1 0 0 1-3 3z"/>' +
        '<path fill="#4285f4" d="M40.5 39.5l1.5-1.5l11 11l-1.5 1.5z"/>',
    },

    // Google Cloud Run: angled twin chevrons
    'cloud-run': {
      body:
        '<polygon fill="#4285f4" points="25,11 49,32 25,53 33,32"/>' +
        '<polygon fill="#669df6" points="14,17 26,32 14,47 21,32"/>' +
        '<polygon fill="#1a73e8" points="25,32 49,32 25,53 33,32"/>',
    },

    // Google Cloud Storage: stacked bucket shelves with status indicators
    'cloud-storage': {
      body:
        '<rect x="11" y="13" width="42" height="16" rx="2.5" fill="#4285f4"/>' +
        '<rect x="11" y="35" width="42" height="16" rx="2.5" fill="#669df6"/>' +
        '<rect x="17" y="19" width="18" height="4" rx="1.5" fill="#ffffff"/>' +
        '<circle cx="44" cy="21" r="3" fill="#ffffff"/>' +
        '<rect x="17" y="41" width="18" height="4" rx="1.5" fill="#ffffff"/>' +
        '<circle cx="44" cy="43" r="3" fill="#ffffff"/>',
    },

    // Google Cloud SQL: stacked Google-blue database layers
    'cloud-sql': {
      body:
        '<path fill="#4285f4" d="M14 18l18-7l18 7v7l-18 7l-18-7z"/>' +
        '<path fill="#669df6" d="M14 29l18 7l18-7v7l-18 7l-18-7z"/>' +
        '<path fill="#1a73e8" d="M14 40l18 7l18-7v6l-18 7l-18-7z"/>' +
        '<polygon fill="#aecbfa" points="32,11 50,18 32,25 14,18"/>',
    },

    // Google Kubernetes Engine (GKE): hexagonal cluster
    gke: {
      body:
        '<polygon fill="#4285f4" points="32,9 51,20 51,44 32,55 13,44 13,20"/>' +
        '<polygon fill="#669df6" points="32,15 45.5,22.8 45.5,41.2 32,49 18.5,41.2 18.5,22.8"/>' +
        '<polygon fill="#ffffff" points="32,22 40,26.6 40,37.4 32,42 24,37.4 24,26.6"/>' +
        '<polygon fill="#1a73e8" points="32,26 36.5,28.6 36.5,35.4 32,38 27.5,35.4 27.5,28.6"/>',
    },

    // Google Compute Engine: CPU chip with pins
    'compute-engine': {
      body:
        '<rect x="17" y="17" width="30" height="30" rx="3" fill="#4285f4"/>' +
        '<rect x="24" y="24" width="16" height="16" rx="1.5" fill="#aecbfa"/>' +
        '<rect x="28" y="28" width="8" height="8" rx="1" fill="#1a73e8"/>' +
        '<path fill="#669df6" d="M23 10h3.5v7H23zm7.25 0h3.5v7h-3.5zm7.25 0H41v7h-3.5zM23 47h3.5v7H23zm7.25 0h3.5v7h-3.5zm7.25 0H41v7h-3.5zM10 23h7v3.5h-7zm0 7.25h7v3.5h-7zm0 7.25h7V41h-7zM47 23h7v3.5h-7zm0 7.25h7v3.5h-7zm0 7.25h7V41h-7z"/>',
    },

    // Google Cloud Functions: chevrons with three dots
    'cloud-functions': {
      body:
        '<path fill="#4285f4" d="M22 15L10 27v10l12 12l3.5-3.5L15 35V29l10.5-10.5z"/>' +
        '<path fill="#4285f4" d="M42 15l12 12v10L42 49l-3.5-3.5L49 35V29L38.5 18.5z"/>' +
        '<circle cx="24" cy="32" r="3" fill="#669df6"/>' +
        '<circle cx="32" cy="32" r="3" fill="#1a73e8"/>' +
        '<circle cx="40" cy="32" r="3" fill="#669df6"/>',
    },

    // Google Cloud Pub/Sub: hub and spoke event nodes
    pubsub: {
      body:
        '<path stroke="#669df6" stroke-width="3" d="M32 32L18 19M32 32l14-13M32 32L18 45M32 32l14 13M32 32V13M32 32v19"/>' +
        '<circle cx="32" cy="32" r="7.5" fill="#4285f4"/>' +
        '<circle cx="18" cy="19" r="4.5" fill="#669df6"/>' +
        '<circle cx="46" cy="19" r="4.5" fill="#669df6"/>' +
        '<circle cx="18" cy="45" r="4.5" fill="#669df6"/>' +
        '<circle cx="46" cy="45" r="4.5" fill="#669df6"/>' +
        '<circle cx="32" cy="13" r="4" fill="#1a73e8"/>' +
        '<circle cx="32" cy="51" r="4" fill="#1a73e8"/>',
    },

    // Google Cloud VPC: interconnected network nodes
    vpc: {
      body:
        '<rect x="11" y="11" width="16" height="16" rx="3" fill="#4285f4"/>' +
        '<rect x="37" y="11" width="16" height="16" rx="3" fill="#669df6"/>' +
        '<rect x="11" y="37" width="16" height="16" rx="3" fill="#669df6"/>' +
        '<rect x="37" y="37" width="16" height="16" rx="3" fill="#1a73e8"/>' +
        '<path stroke="#4285f4" stroke-width="3" d="M27 19h10M27 45h10M19 27v10M45 27v10"/>',
    },

    // Google Cloud Armor / Load Balancing: shield
    'cloud-armor': {
      body:
        '<path fill="#4285f4" d="M32 10L51 17v14c0 11.5-8.1 19.6-19 23c-10.9-3.4-19-11.5-19-23V17z"/>' +
        '<path fill="#669df6" d="M32 10L51 17v14c0 11.5-8.1 19.6-19 23z"/>' +
        '<path fill="#ffffff" d="M29.5 38.5l-7-7l3-3l4 4l9.5-9.5l3 3z"/>',
    },

    // Google Cloud Secret Manager: shield/key
    'secret-manager': {
      body:
        '<circle cx="32" cy="32" r="21" fill="#4285f4"/>' +
        '<circle cx="27" cy="27" r="7" fill="#ffffff"/>' +
        '<circle cx="25.5" cy="25.5" r="2.5" fill="#4285f4"/>' +
        '<path fill="#aecbfa" d="M31.5 30.5L44 43a2.2 2.2 0 0 1-3.1 3.1l-2.2-2.2l-2.2 2.2l-2.6-2.6l2.2-2.2l-6-6z"/>',
    },

    // Google Cloud Logging: structured log lines
    'cloud-logging': {
      body:
        '<rect x="12" y="13" width="40" height="38" rx="4" fill="#4285f4"/>' +
        '<rect x="18" y="20" width="28" height="4.5" rx="1.5" fill="#ffffff"/>' +
        '<rect x="18" y="29.5" width="22" height="4.5" rx="1.5" fill="#aecbfa"/>' +
        '<rect x="18" y="39" width="26" height="4.5" rx="1.5" fill="#ffffff"/>',
    },

    // Google Vertex AI: neural diamond nodes
    'vertex-ai': {
      body:
        '<polygon fill="#4285f4" points="32,10 52,32 32,54 12,32"/>' +
        '<polygon fill="#669df6" points="32,10 52,32 32,32"/>' +
        '<polygon fill="#1a73e8" points="32,32 52,32 32,54"/>' +
        '<circle cx="32" cy="32" r="6" fill="#ffffff"/>',
    },

    // Google Cloud Dataflow: branching data stream
    dataflow: {
      body:
        '<path stroke="#4285f4" stroke-width="4" fill="none" stroke-linecap="round" d="M16 32h14l14-14M30 32l14 14"/>' +
        '<circle cx="16" cy="32" r="5.5" fill="#1a73e8"/>' +
        '<circle cx="30" cy="32" r="5" fill="#669df6"/>' +
        '<circle cx="46" cy="18" r="5.5" fill="#4285f4"/>' +
        '<circle cx="46" cy="46" r="5.5" fill="#4285f4"/>',
    },

    // Google Cloud CDN: edge cache nodes
    'cloud-cdn': {
      body:
        '<circle cx="32" cy="32" r="18" fill="#4285f4"/>' +
        '<circle cx="32" cy="32" r="8" fill="#ffffff"/>' +
        '<circle cx="32" cy="14" r="4" fill="#669df6"/>' +
        '<circle cx="48" cy="41" r="4" fill="#669df6"/>' +
        '<circle cx="16" cy="41" r="4" fill="#669df6"/>',
    },

    // Google Cloud Artifact Registry: layered package cube
    'artifact-registry': {
      body:
        '<polygon fill="#669df6" points="32,11 50,21 32,31 14,21"/>' +
        '<polygon fill="#4285f4" points="14,21 32,31 32,52 14,42"/>' +
        '<polygon fill="#1a73e8" points="50,21 32,31 32,52 50,42"/>' +
        '<circle cx="32" cy="21" r="4" fill="#ffffff"/>',
    },

    // Google Cloud Memorystore: fast in-memory bars
    memorystore: {
      body:
        '<rect x="13" y="15" width="38" height="34" rx="5" fill="#4285f4"/>' +
        '<rect x="19" y="21" width="12" height="22" rx="2" fill="#ffffff"/>' +
        '<rect x="35" y="21" width="10" height="9" rx="2" fill="#aecbfa"/>' +
        '<rect x="35" y="34" width="10" height="9" rx="2" fill="#669df6"/>',
    },

    // Google Cloud Spanner: distributed globe database
    spanner: {
      body:
        '<circle cx="32" cy="32" r="19" fill="#1a73e8"/>' +
        '<ellipse cx="32" cy="32" rx="19" ry="7" fill="none" stroke="#aecbfa" stroke-width="2.5"/>' +
        '<circle cx="32" cy="32" r="6" fill="#ffffff"/>',
    },

    // Google Cloud Firestore: stacked document layers
    firestore: {
      body:
        '<polygon fill="#669df6" points="32,12 50,22 32,32 14,22"/>' +
        '<polygon fill="#4285f4" points="32,23 50,33 32,43 14,33"/>' +
        '<polygon fill="#1a73e8" points="32,34 50,44 32,54 14,44"/>',
    },

    // Google Cloud IAM: identity badge
    iam: {
      body:
        '<rect x="13" y="15" width="38" height="34" rx="6" fill="#4285f4"/>' +
        '<circle cx="32" cy="27" r="6" fill="#ffffff"/>' +
        '<path fill="#aecbfa" d="M21 43c0-5 5-8 11-8s11 3 11 8z"/>',
    },
  },
  aliases: {
    gcs: { parent: 'cloud-storage' },
    'kubernetes-engine': { parent: 'gke' },
    gce: { parent: 'compute-engine' },
    'pub-sub': { parent: 'pubsub' },
    'cloud-vpc': { parent: 'vpc' },
    'load-balancing': { parent: 'cloud-armor' },
    monitoring: { parent: 'cloud-logging' },
  },
};
