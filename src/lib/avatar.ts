// Color de avatar estable por persona: el mismo nombre siempre tiene el mismo color,
// pero distintos nombres tienen colores distintos (sin parpadeos al re-renderizar).
import type { CSSProperties } from "react";

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function avatarStyle(name: string): CSSProperties {
  const seed = hashString(name.trim().toLowerCase() || "?");
  const hue = seed % 360;
  const hue2 = (hue + 35 + (seed % 40)) % 360;

  return {
    background: `linear-gradient(135deg, hsl(${hue} 78% 52%), hsl(${hue2} 82% 38%))`,
    boxShadow: `0 4px 14px hsl(${hue} 80% 45% / 0.35)`,
    borderColor: `hsl(${hue} 90% 75% / 0.45)`,
  };
}
