import type { IconifyJSON } from 'mermaid';

/**
 * Curated Microsoft Azure Architecture icon pack (`azure:*`) designed for
 * Mermaid v13 `@mermaid-js/plugin-icons`.
 *
 * All icons use pure SVG shape primitives (no `<defs>`, `<linearGradient>`,
 * `<mask>`, or `url(#...)`) and a padded 64x64 viewBox (icon artwork centered
 * inside 8..56) so they never trigger `ICON_SIMPLIFIED` or collide with
 * `architecture-beta` arrows and group titles.
 */
export const azureIconPack: IconifyJSON = {
  prefix: 'azure',
  width: 64,
  height: 64,
  icons: {
    // Azure Subscription: classic golden key
    subscription: {
      body:
        '<circle cx="23" cy="24" r="12" fill="#f2b800"/>' +
        '<circle cx="23" cy="24" r="7.5" fill="#ffd84d"/>' +
        '<circle cx="20.5" cy="21.5" r="3" fill="#ffffff"/>' +
        '<path fill="#e3a008" d="M31.5 29.5L52 50a3.5 3.5 0 0 1-5 5l-3.5-3.5l-3.5 3.5l-4-4l3.5-3.5l-2.5-2.5l-3.5 3.5l-4-4l3.5-3.5l-5-5z"/>' +
        '<path fill="#ffd84d" d="M32.5 28.5L51.5 47.5a2.2 2.2 0 0 1-3.1 3.1L29.4 31.6z"/>',
    },

    // Azure Resource Group: iconic blue 3D cube inside cyan brackets
    'resource-group': {
      body:
        '<path fill="#0078d4" d="M12 14h8v4h-4v28h4v4h-8z"/>' +
        '<path fill="#0078d4" d="M52 14h-8v4h4v28h-4v4h8z"/>' +
        '<polygon fill="#50e6ff" points="32,17 44,23.5 32,30 20,23.5"/>' +
        '<polygon fill="#0078d4" points="20,23.5 32,30 32,45 20,38.5"/>' +
        '<polygon fill="#198ab3" points="44,23.5 32,30 32,45 44,38.5"/>',
    },

    // Microsoft Entra ID: blue diamond with connected identity nodes
    'entra-id': {
      body:
        '<polygon fill="#0078d4" points="32,9 54,32 32,55 10,32"/>' +
        '<polygon fill="#50e6ff" points="32,9 54,32 32,39 10,32"/>' +
        '<polygon fill="#2892df" points="32,9 32,39 10,32"/>' +
        '<polygon fill="#114a8b" points="32,39 54,32 32,55"/>' +
        '<polygon fill="#ffffff" points="32,19 42,32 32,43 22,32"/>' +
        '<polygon fill="#0078d4" points="32,24 37.5,32 32,38 26.5,32"/>',
    },

    // Azure Virtual Network (VNet): iconic < • • • > chevrons
    'virtual-network': {
      body:
        '<path fill="#0078d4" d="M21.5 18L8.5 32l13 14l3.5-3.3L15.1 32l9.9-10.7z"/>' +
        '<path fill="#0078d4" d="M42.5 18l13 14l-13 14l-3.5-3.3L48.9 32l-9.9-10.7z"/>' +
        '<circle cx="23" cy="32" r="3.4" fill="#50e6ff"/>' +
        '<circle cx="32" cy="32" r="3.4" fill="#32bedd"/>' +
        '<circle cx="41" cy="32" r="3.4" fill="#50e6ff"/>',
    },

    // Azure Key Vault: blue circle with golden key
    'key-vault': {
      body:
        '<circle cx="32" cy="32" r="22" fill="#0078d4"/>' +
        '<circle cx="32" cy="32" r="17.5" fill="#1b93eb"/>' +
        '<circle cx="27" cy="27" r="7.5" fill="#ffd84d"/>' +
        '<circle cx="25.5" cy="25.5" r="2.6" fill="#0078d4"/>' +
        '<path fill="#f2b800" d="M32 30.5L45 43.5a2.4 2.4 0 0 1-3.4 3.4l-2.3-2.3l-2.3 2.3l-2.8-2.8l2.3-2.3l-6.5-6.5z"/>',
    },

    // Azure Container Apps (ACA): cluster of green/cyan/blue containers
    'container-apps': {
      body:
        '<rect x="11" y="25" width="16" height="14" rx="2.5" fill="#0078d4"/>' +
        '<rect x="14" y="28" width="3" height="8" rx="1" fill="#50e6ff"/>' +
        '<rect x="19" y="28" width="3" height="8" rx="1" fill="#50e6ff"/>' +
        '<rect x="24" y="12" width="18" height="15" rx="2.5" fill="#76bc2d"/>' +
        '<rect x="27.5" y="15.5" width="3" height="8" rx="1" fill="#d4f4a7"/>' +
        '<rect x="32.5" y="15.5" width="3" height="8" rx="1" fill="#d4f4a7"/>' +
        '<rect x="37" y="15.5" width="2.5" height="8" rx="1" fill="#d4f4a7"/>' +
        '<rect x="35" y="29" width="18" height="15" rx="2.5" fill="#32bedd"/>' +
        '<rect x="38.5" y="32.5" width="3" height="8" rx="1" fill="#ffffff"/>' +
        '<rect x="43.5" y="32.5" width="3" height="8" rx="1" fill="#ffffff"/>' +
        '<rect x="18" y="40" width="16" height="12" rx="2.5" fill="#198ab3"/>' +
        '<rect x="21" y="43" width="3" height="6" rx="1" fill="#9cebff"/>' +
        '<rect x="26" y="43" width="3" height="6" rx="1" fill="#9cebff"/>',
    },

    // Azure Container Registry (ACR): cloud registry with stacked container boxes
    'container-registry': {
      body:
        '<path fill="#0078d4" d="M48 30.5A12 12 0 0 0 25.2 26a9.5 9.5 0 0 0-12.7 9a9.5 9.5 0 0 0 9.5 9.5h24a8.5 8.5 0 0 0 2-14z"/>' +
        '<rect x="18" y="34" width="12" height="11" rx="1.8" fill="#50e6ff"/>' +
        '<rect x="20.5" y="36.5" width="2.2" height="6" fill="#0078d4"/>' +
        '<rect x="25" y="36.5" width="2.2" height="6" fill="#0078d4"/>' +
        '<rect x="33" y="34" width="12" height="11" rx="1.8" fill="#32bedd"/>' +
        '<rect x="35.5" y="36.5" width="2.2" height="6" fill="#005ba1"/>' +
        '<rect x="40" y="36.5" width="2.2" height="6" fill="#005ba1"/>' +
        '<rect x="25.5" y="21" width="13" height="11" rx="1.8" fill="#9cebff"/>' +
        '<rect x="28.2" y="23.5" width="2.2" height="6" fill="#0078d4"/>' +
        '<rect x="33" y="23.5" width="2.2" height="6" fill="#0078d4"/>',
    },

    // Azure Log Analytics: magnifying glass with telemetry bar chart
    'log-analytics': {
      body:
        '<rect x="22" y="11" width="30" height="30" rx="4" fill="#0078d4"/>' +
        '<rect x="27" y="27" width="4.5" height="9" rx="1" fill="#50e6ff"/>' +
        '<rect x="34.5" y="21" width="4.5" height="15" rx="1" fill="#9cebff"/>' +
        '<rect x="42" y="16" width="4.5" height="20" rx="1" fill="#ffffff"/>' +
        '<circle cx="23" cy="39" r="11" fill="#32bedd"/>' +
        '<circle cx="23" cy="39" r="7" fill="#ffffff"/>' +
        '<rect x="18.5" y="39" width="2.5" height="4" fill="#0078d4"/>' +
        '<rect x="22" y="36" width="2.5" height="7" fill="#0078d4"/>' +
        '<rect x="25.5" y="37.5" width="2.5" height="5.5" fill="#32bedd"/>' +
        '<path fill="#005ba1" d="M10.5 48.5l5.5-5.5l3 3l-5.5 5.5a2.1 2.1 0 0 1-3-3z"/>',
    },

    // Azure Database for PostgreSQL: database cylinder with elephant badge
    postgresql: {
      body:
        '<path fill="#0078d4" d="M14 19v25c0 4.4 8.1 8 18 8s18-3.6 18-8V19z"/>' +
        '<ellipse cx="32" cy="19" rx="18" ry="7" fill="#50e6ff"/>' +
        '<ellipse cx="32" cy="19" rx="13" ry="4.5" fill="#198ab3"/>' +
        '<path fill="#ffffff" d="M25.5 31c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5c0 2.6-1.2 4.6-2.5 5.6v5.2c0 1.4-1.1 2.2-2.2 2.2s-2-.8-2-2v-3.5h-1.8v2.2c0 1.2-1 2-2.1 2c-1.5 0-2.4-1.5-2.4-3.7c0-1.6.7-2.6 1.5-3.2c-1-1.1-1.5-2.7-1.5-4.8z"/>' +
        '<circle cx="29.5" cy="30.5" r="1.2" fill="#005ba1"/>' +
        '<circle cx="34.5" cy="30.5" r="1.2" fill="#005ba1"/>',
    },

    // SQL Server / Azure SQL: blue cylinder with crisp SQL label
    'sql-server': {
      body:
        '<path fill="#0078d4" d="M14 18v27c0 4.4 8.1 8 18 8s18-3.6 18-8V18z"/>' +
        '<ellipse cx="32" cy="18" rx="18" ry="7" fill="#50e6ff"/>' +
        '<ellipse cx="32" cy="18" rx="13" ry="4.5" fill="#198ab3"/>' +
        '<rect x="17" y="30" width="30" height="13" rx="3" fill="#005ba1"/>' +
        '<text x="32" y="40" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="sans-serif">SQL</text>',
    },

    // Azure Application Gateway / Ingress: routing shield with directional arrows
    'application-gateway': {
      body:
        '<path fill="#0078d4" d="M32 10L51 17v14c0 11.5-8.1 19.6-19 23c-10.9-3.4-19-11.5-19-23V17z"/>' +
        '<path fill="#2892df" d="M32 13.5L47.5 19.3V31c0 9.4-6.4 16.3-15.5 19.2z"/>' +
        '<circle cx="32" cy="31" r="10.5" fill="#50e6ff"/>' +
        '<path fill="#005ba1" d="M32 23.5l5.5 6.5h-3.5v8.5h-4V30h-3.5z"/>' +
        '<circle cx="22.5" cy="37" r="2.2" fill="#ffffff"/>' +
        '<circle cx="41.5" cy="37" r="2.2" fill="#ffffff"/>',
    },

    // Azure Private Endpoint / Private Link: protected link connector
    'private-endpoint': {
      body:
        '<circle cx="21" cy="32" r="10" fill="#0078d4"/>' +
        '<circle cx="21" cy="32" r="5.5" fill="#50e6ff"/>' +
        '<rect x="28" y="29.5" width="10" height="5" rx="2" fill="#198ab3"/>' +
        '<path fill="#76bc2d" d="M45 19l10 4v8.5c0 6.5-4.3 11.3-10 13.5c-5.7-2.2-10-7-10-13.5V23z"/>' +
        '<path fill="#ffffff" d="M43.5 34.5l-3.5-3.5l2-2l1.5 1.5l4.5-4.5l2 2z"/>',
    },

    // Microsoft Purview: interlocking cyan/blue/purple governance arcs
    purview: {
      body:
        '<path fill="#0078d4" d="M12 32a14 14 0 0 1 25.5-8l-5.2 3.5a7.8 7.8 0 0 0-14 4.5a7.8 7.8 0 0 0 14 4.5l5.2 3.5A14 14 0 0 1 12 32z"/>' +
        '<path fill="#50e6ff" d="M52 32a14 14 0 0 1-25.5 8l5.2-3.5a7.8 7.8 0 0 0 14-4.5a7.8 7.8 0 0 0-14-4.5l-5.2-3.5A14 14 0 0 1 52 32z"/>' +
        '<circle cx="32" cy="32" r="5" fill="#773ADC"/>',
    },

    // Power BI: 3 rounded gold/amber bars
    'power-bi': {
      body:
        '<rect x="35" y="10" width="15" height="44" rx="3" fill="#d7960f"/>' +
        '<rect x="24.5" y="21" width="15" height="33" rx="3" fill="#eec231"/>' +
        '<rect x="14" y="32" width="15" height="22" rx="3" fill="#f8de6d"/>',
    },

    // Microsoft Fabric: teal/green layered ribbon
    fabric: {
      body:
        '<path fill="#117865" d="M16 42c0-7 6-11 16-11h16l-6 18H23a7 7 0 0 1-7-7z"/>' +
        '<path fill="#199e7e" d="M16 32c0-7 6-11 16-11h18l-5 15H24a8 8 0 0 1-8-4z"/>' +
        '<path fill="#4ad295" d="M18 22c0-5.5 5-10 12-10h20l-4 13H26a8 8 0 0 1-8-3z"/>',
    },

    // Azure Storage Account: stacked horizontal storage blocks
    'storage-account': {
      body:
        '<rect x="10" y="13" width="44" height="38" rx="4" fill="#0078d4"/>' +
        '<rect x="15" y="19" width="34" height="7" rx="1.5" fill="#50e6ff"/>' +
        '<rect x="15" y="29" width="34" height="7" rx="1.5" fill="#9cebff"/>' +
        '<rect x="15" y="39" width="34" height="7" rx="1.5" fill="#ffffff"/>',
    },

    // Azure Kubernetes Service (AKS): clustered hexagonal/cubic pods
    aks: {
      body:
        '<polygon fill="#76bc2d" points="22,12 31,16.5 31,26 22,30.5 13,26 13,16.5"/>' +
        '<polygon fill="#50e6ff" points="42,12 51,16.5 51,26 42,30.5 33,26 33,16.5"/>' +
        '<polygon fill="#0078d4" points="32,29 41,33.5 41,43 32,47.5 23,43 23,33.5"/>' +
        '<polygon fill="#32bedd" points="22,12 31,16.5 22,21 13,16.5"/>' +
        '<polygon fill="#9cebff" points="42,12 51,16.5 42,21 33,16.5"/>' +
        '<polygon fill="#50e6ff" points="32,29 41,33.5 32,38 23,33.5"/>',
    },

    // Azure Functions: golden lightning bolt inside blue chevrons
    functions: {
      body:
        '<path fill="#0078d4" d="M21 17L9 32l12 15l3.5-3L15 32l9.5-12z"/>' +
        '<path fill="#0078d4" d="M43 17l12 15l-12 15l-3.5-3L49 32l-9.5-12z"/>' +
        '<polygon fill="#ffd84d" points="35,12 23,34 32,34 28,52 42,29 33,29"/>',
    },

    // Azure App Service: blue globe with orbital ring
    'app-service': {
      body:
        '<circle cx="32" cy="32" r="20" fill="#0078d4"/>' +
        '<ellipse cx="32" cy="32" rx="20" ry="8" fill="none" stroke="#50e6ff" stroke-width="2.5"/>' +
        '<ellipse cx="32" cy="32" rx="9" ry="20" fill="none" stroke="#9cebff" stroke-width="2.2"/>' +
        '<circle cx="32" cy="32" r="4.5" fill="#ffffff"/>',
    },

    // Azure API Management: cloud with gateway connector
    'api-management': {
      body:
        '<path fill="#0078d4" d="M48 31a11 11 0 0 0-21.3-3.5A8.5 8.5 0 0 0 14 35.5A8.5 8.5 0 0 0 22.5 44H46a7.5 7.5 0 0 0 2-13z"/>' +
        '<circle cx="24" cy="35" r="3.5" fill="#50e6ff"/>' +
        '<circle cx="32" cy="27" r="3.5" fill="#ffffff"/>' +
        '<circle cx="40" cy="35" r="3.5" fill="#50e6ff"/>' +
        '<path stroke="#ffffff" stroke-width="2.2" d="M26.5 32.5L29.5 29.5M34.5 29.5L37.5 32.5M27.5 35H36.5"/>',
    },

    // Azure Firewall: brick wall with security shield
    firewall: {
      body:
        '<rect x="11" y="16" width="42" height="32" rx="4" fill="#d83b01"/>' +
        '<path stroke="#ffffff" stroke-width="2.2" d="M11 26.5h42M11 37.5h42M24 16v10.5M40 16v10.5M18 26.5v11M32 26.5v11M46 26.5v11M24 37.5V48M40 37.5V48"/>' +
        '<circle cx="46" cy="43" r="9" fill="#0078d4"/>' +
        '<path fill="#ffd84d" d="M46 37.5l5 2v4c0 3.2-2.1 5.5-5 6.5c-2.9-1-5-3.3-5-6.5v-4z"/>',
    },

    // Azure Virtual Machine: monitor with 3D cube
    vm: {
      body:
        '<rect x="10" y="12" width="44" height="30" rx="3.5" fill="#0078d4"/>' +
        '<rect x="14" y="16" width="36" height="22" rx="1.5" fill="#005ba1"/>' +
        '<polygon fill="#50e6ff" points="32,19 40,23.5 32,28 24,23.5"/>' +
        '<polygon fill="#198ab3" points="24,23.5 32,28 32,36 24,31.5"/>' +
        '<polygon fill="#32bedd" points="40,23.5 32,28 32,36 40,31.5"/>' +
        '<rect x="27" y="42" width="10" height="5" fill="#198ab3"/>' +
        '<rect x="20" y="47" width="24" height="3.5" rx="1.5" fill="#0078d4"/>',
    },

    // Azure Service Bus: message queue bars inside brackets
    'service-bus': {
      body:
        '<path fill="#0078d4" d="M12 16h8v4h-4v24h4v4h-8z"/>' +
        '<path fill="#0078d4" d="M52 16h-8v4h4v24h-4v4h8z"/>' +
        '<rect x="20" y="21" width="24" height="5.5" rx="2" fill="#50e6ff"/>' +
        '<rect x="20" y="29.2" width="24" height="5.5" rx="2" fill="#32bedd"/>' +
        '<rect x="20" y="37.5" width="24" height="5.5" rx="2" fill="#0078d4"/>',
    },

    // Azure Cache for Redis: red/blue database cache
    redis: {
      body:
        '<path fill="#d82c20" d="M14 20v24c0 4.2 8.1 7.5 18 7.5s18-3.3 18-7.5V20z"/>' +
        '<ellipse cx="32" cy="20" rx="18" ry="7" fill="#ff5a4e"/>' +
        '<polygon fill="#ffffff" points="32,15 36,19 32,23 28,19"/>' +
        '<path stroke="#ffffff" stroke-width="2" fill="none" d="M18 32c4 2.5 9 3.5 14 3.5s10-1 14-3.5M18 40c4 2.5 9 3.5 14 3.5s10-1 14-3.5"/>',
    },

    // Azure Cosmos DB: orbiting planet
    'cosmos-db': {
      body:
        '<circle cx="32" cy="32" r="13" fill="#0078d4"/>' +
        '<circle cx="32" cy="32" r="9" fill="#50e6ff"/>' +
        '<ellipse cx="32" cy="32" rx="22" ry="8" transform="rotate(-25 32 32)" fill="none" stroke="#32bedd" stroke-width="3"/>' +
        '<circle cx="48" cy="23" r="3" fill="#ffd84d"/>',
    },

    // Azure Event Hubs: streaming event lanes
    'event-hubs': {
      body:
        '<rect x="12" y="14" width="40" height="36" rx="5" fill="#0078d4"/>' +
        '<rect x="18" y="21" width="16" height="4.5" rx="2" fill="#50e6ff"/>' +
        '<rect x="24" y="29.5" width="22" height="4.5" rx="2" fill="#ffffff"/>' +
        '<rect x="18" y="38" width="18" height="4.5" rx="2" fill="#9cebff"/>',
    },

    // Azure Logic Apps: workflow connector nodes
    'logic-apps': {
      body:
        '<rect x="25" y="12" width="14" height="12" rx="3" fill="#50e6ff"/>' +
        '<path stroke="#0078d4" stroke-width="3" fill="none" d="M32 24v8M19 32h26M19 32v8M45 32v8"/>' +
        '<rect x="12" y="40" width="14" height="12" rx="3" fill="#0078d4"/>' +
        '<rect x="38" y="40" width="14" height="12" rx="3" fill="#32bedd"/>',
    },

    // Azure Data Factory: pipeline factory silhouette
    'data-factory': {
      body:
        '<path fill="#0078d4" d="M12 48V24l12 8V24l12 8V16h16v32z"/>' +
        '<rect x="40" y="24" width="6" height="6" rx="1" fill="#50e6ff"/>' +
        '<rect x="40" y="34" width="6" height="6" rx="1" fill="#9cebff"/>',
    },

    // Azure Synapse Analytics: hexagonal analytics prism
    synapse: {
      body:
        '<polygon fill="#0078d4" points="32,10 50,21 50,43 32,54 14,43 14,21"/>' +
        '<polygon fill="#50e6ff" points="32,18 44,25 32,32 20,25"/>' +
        '<polygon fill="#32bedd" points="20,25 32,32 32,46 20,39"/>',
    },

    // Azure OpenAI Service: hexagonal neural knot
    openai: {
      body:
        '<circle cx="32" cy="32" r="20" fill="#0078d4"/>' +
        '<circle cx="32" cy="21" r="4" fill="#50e6ff"/>' +
        '<circle cx="42" cy="37" r="4" fill="#50e6ff"/>' +
        '<circle cx="22" cy="37" r="4" fill="#50e6ff"/>' +
        '<path stroke="#ffffff" stroke-width="2.5" fill="none" d="M32 21l10 16H22z"/>',
    },

    // Azure CDN: global edge delivery
    cdn: {
      body:
        '<circle cx="32" cy="32" r="19" fill="#0078d4"/>' +
        '<ellipse cx="32" cy="32" rx="8" ry="19" fill="none" stroke="#50e6ff" stroke-width="2"/>' +
        '<path stroke="#50e6ff" stroke-width="2" fill="none" d="M13 32h38M16 23h32M16 41h32"/>' +
        '<circle cx="46" cy="20" r="4" fill="#ffd84d"/>',
    },

    // Azure Container Instances: stacked container cube
    'container-instances': {
      body:
        '<rect x="14" y="14" width="36" height="36" rx="6" fill="#0078d4"/>' +
        '<rect x="20" y="21" width="24" height="6" rx="2" fill="#50e6ff"/>' +
        '<rect x="20" y="30" width="24" height="6" rx="2" fill="#9cebff"/>' +
        '<rect x="20" y="39" width="24" height="5" rx="2" fill="#ffffff"/>',
    },
  },
  aliases: {
    subscriptions: { parent: 'subscription' },
    'resource-groups': { parent: 'resource-group' },
    rg: { parent: 'resource-group' },
    tenant: { parent: 'entra-id' },
    'microsoft-entra-id': { parent: 'entra-id' },
    'active-directory': { parent: 'entra-id' },
    vnet: { parent: 'virtual-network' },
    'key-vaults': { parent: 'key-vault' },
    kv: { parent: 'key-vault' },
    aca: { parent: 'container-apps' },
    acr: { parent: 'container-registry' },
    'log-analytics-workspaces': { parent: 'log-analytics' },
    monitor: { parent: 'log-analytics' },
    'azure-postgresql': { parent: 'postgresql' },
    'sql-database': { parent: 'sql-server' },
    sql: { parent: 'sql-server' },
    ingress: { parent: 'application-gateway' },
    'front-door': { parent: 'application-gateway' },
    'load-balancer': { parent: 'application-gateway' },
    'private-link': { parent: 'private-endpoint' },
    pe: { parent: 'private-endpoint' },
    'microsoft-purview': { parent: 'purview' },
    'microsoft-fabric': { parent: 'fabric' },
    storage: { parent: 'storage-account' },
    'blob-storage': { parent: 'storage-account' },
    'kubernetes-services': { parent: 'aks' },
    'function-apps': { parent: 'functions' },
    'web-app': { parent: 'app-service' },
    apim: { parent: 'api-management' },
    nsg: { parent: 'firewall' },
    'virtual-machine': { parent: 'vm' },
    'virtual-machines': { parent: 'vm' },
    'event-hub': { parent: 'event-hubs' },
    'cache-redis': { parent: 'redis' },
  },
};
