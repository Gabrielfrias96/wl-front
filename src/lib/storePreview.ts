export interface StorePreview {
  host: string;
  storeName: string;
  ctaLabel: string;
  faviconUrl: string;
  variant: "ml" | "amazon" | "default";
}

const KNOWN_STORES: Array<{
  match: RegExp;
  name: string;
  variant: StorePreview["variant"];
}> = [
  { match: /(^|\.)mercadolibre\./i, name: "Mercado Libre", variant: "ml" },
  { match: /(^|\.)mercadolivre\./i, name: "Mercado Libre", variant: "ml" },
  { match: /(^|\.)amazon\./i, name: "Amazon", variant: "amazon" },
  { match: /(^|\.)fravega\./i, name: "Frávega", variant: "default" },
  { match: /(^|\.)cetrogar\./i, name: "Cetrogar", variant: "default" },
  { match: /(^|\.)musimundo\./i, name: "Musimundo", variant: "default" },
  { match: /(^|\.)zara\./i, name: "Zara", variant: "default" },
  { match: /(^|\.)nike\./i, name: "Nike", variant: "default" },
  { match: /(^|\.)adidas\./i, name: "Adidas", variant: "default" },
  { match: /(^|\.)dexter\./i, name: "Dexter", variant: "default" },
  { match: /(^|\.)tiendanube\./i, name: "Tienda Nube", variant: "default" },
  { match: /(^|\.)mitiendanube\./i, name: "Tienda Nube", variant: "default" },
  { match: /(^|\.)instagram\./i, name: "Instagram", variant: "default" },
];

export function getStorePreview(rawUrl: string): StorePreview {
  let host = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    host = parsed.hostname.replace(/^www\./i, "");
  } catch {
    host = rawUrl.replace(/^https?:\/\//i, "").split("/")[0] || "tienda";
  }

  const known = KNOWN_STORES.find((s) => s.match.test(host));
  const storeName = known ? known.name : host;
  const variant = known ? known.variant : "default";

  return {
    host,
    storeName,
    ctaLabel: `Ver en ${storeName}`,
    faviconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`,
    variant,
  };
}

export function getMercadoLibreSearchUrl(query: string): string {
  const cleaned = query.trim().replace(/\s+/g, "-");
  return `https://listado.mercadolibre.com.ar/${encodeURIComponent(cleaned)}`;
}
