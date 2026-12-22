export type IconPackPrefix = 'logos' | 'azure' | 'gcp' | 'builtin';

export interface CatalogIcon {
  id: string;
  pack: IconPackPrefix;
  name: string;
  syntax: string;
  body: string;
  viewBox: string;
}

export const BUILTIN_ICONS: CatalogIcon[] = [
  {
    id: 'builtin:cloud',
    pack: 'builtin',
    name: 'cloud',
    syntax: 'cloud',
    viewBox: '0 0 24 24',
    body: '<path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  },
  {
    id: 'builtin:database',
    pack: 'builtin',
    name: 'database',
    syntax: 'database',
    viewBox: '0 0 24 24',
    body: '<ellipse cx="12" cy="5" rx="9" ry="3" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3 5v14a9 3 0 0 0 18 0V5"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3 12a9 3 0 0 0 18 0"/>',
  },
  {
    id: 'builtin:disk',
    pack: 'builtin',
    name: 'disk',
    syntax: 'disk',
    viewBox: '0 0 24 24',
    body: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  },
  {
    id: 'builtin:internet',
    pack: 'builtin',
    name: 'internet',
    syntax: 'internet',
    viewBox: '0 0 24 24',
    body: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"/>',
  },
  {
    id: 'builtin:server',
    pack: 'builtin',
    name: 'server',
    syntax: 'server',
    viewBox: '0 0 24 24',
    body: '<rect x="3" y="4" width="18" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><rect x="3" y="14" width="18" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="7" cy="7" r="1" fill="currentColor"/><circle cx="7" cy="17" r="1" fill="currentColor"/>',
  },
];

export const iconPackCache: Partial<Record<IconPackPrefix, CatalogIcon[]>> = {
  builtin: BUILTIN_ICONS,
};

export async function loadPackIcons(prefix: IconPackPrefix): Promise<CatalogIcon[]> {
  const cached = iconPackCache[prefix];
  if (cached) return cached;

  let pack: {
    width?: number;
    height?: number;
    icons: Record<
      string,
      { body: string; width?: number; height?: number; left?: number; top?: number }
    >;
  };

  if (prefix === 'logos') {
    pack = (await import('./logoIconPack')).logosIconPack;
  } else if (prefix === 'azure') {
    pack = (await import('./azureIconPack')).azureIconPack;
  } else {
    pack = (await import('./gcpIconPack')).gcpIconPack;
  }

  const defaultW = pack.width ?? 64;
  const defaultH = pack.height ?? 64;
  const items: CatalogIcon[] = Object.entries(pack.icons).map(([name, data]) => ({
    id: `${prefix}:${name}`,
    pack: prefix,
    name,
    syntax: `${prefix}:${name}`,
    body: data.body,
    viewBox: `${data.left ?? 0} ${data.top ?? 0} ${data.width ?? defaultW} ${data.height ?? defaultH}`,
  }));

  iconPackCache[prefix] = items;
  return items;
}
