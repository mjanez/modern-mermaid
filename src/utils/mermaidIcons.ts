import { icons as iconPlugin } from '@mermaid-js/plugin-icons';
import mermaid from 'mermaid';

export const mermaidIconsReady = mermaid
  .registerExternalDiagrams([iconPlugin])
  .then(() => {
    mermaid.registerIconPacks([
      {
        name: 'logos',
        loader: () => import('./logoIconPack').then(({ logosIconPack }) => logosIconPack),
      },
      {
        name: 'azure',
        loader: () => import('./azureIconPack').then(({ azureIconPack }) => azureIconPack),
      },
      {
        name: 'gcp',
        loader: () => import('./gcpIconPack').then(({ gcpIconPack }) => gcpIconPack),
      },
    ]);
  });
