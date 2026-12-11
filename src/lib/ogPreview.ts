async function fetchMercadoLibreApiImage(url: string): Promise<string | null> {
  const match = url.match(/\b(ML[A-Z])-?(\d{6,})\b/i);
  if (!match) return null;

  const itemId = `${match[1].toUpperCase()}${match[2]}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(`https://api.mercadolibre.com/items/${itemId}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      pictures?: Array<{ secure_url?: string; url?: string }>;
      secure_thumbnail?: string;
      thumbnail?: string;
    };
    const pic =
      data.pictures?.[0]?.secure_url ||
      data.pictures?.[0]?.url ||
      data.secure_thumbnail ||
      data.thumbnail;
    return pic ? pic.replace(/^http:\/\//i, "https://") : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchProductImage(url: string): Promise<string | null> {
  if (!url) return null;

  if (/mercadoli[bv]re\./i.test(url)) {
    const mlPic = await fetchMercadoLibreApiImage(url);
    if (mlPic) return mlPic;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        // Las tiendas suelen permitir este User-Agent para previews de WhatsApp/Facebook.
        "User-Agent":
          "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "es-AR,es;q=0.9",
      },
    });

    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) return null;

    const html = (await res.text()).slice(0, 150_000);

    const patterns = [
      /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
    ];

    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match?.[1]) {
        const candidate = match[1].trim().replace(/&amp;/g, "&");
        const resolved = new URL(candidate, url).toString();
        if (resolved.startsWith("https://") || resolved.startsWith("http://")) {
          return resolved.replace(/^http:\/\//i, "https://");
        }
      }
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
