const eur = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** « 2 500 – 4 000 € HT » ou « 59 € HT / mois » */
export function formatPrice(min?: number | null, max?: number | null, unit = 'HT'): string {
  const range = max && min !== max ? `${eur.format(min ?? 0)} – ${eur.format(max)}` : eur.format(min ?? 0);
  return `${range} € ${unit}`.trim();
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(date);
}

/** Découpe « texte *mot* texte » pour mettre en couleur les mots entre astérisques (titres édités dans le CMS). */
export function splitEmphasis(text: string): { text: string; em: boolean }[] {
  return text.split(/\*([^*]+)\*/).map((part, i) => ({ text: part, em: i % 2 === 1 })).filter((p) => p.text);
}

/** Typographie française : espace insécable avant « : ; ? ! » et à l'intérieur des guillemets (évite un « ? » seul en début de ligne). */
export function nbsp(text: string): string {
  return text.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
}

export type InlinePart = { text: string; href?: string; strong?: boolean };

/** Texte court édité dans le CMS : « [libellé](/lien) » devient un lien, « **mot** » est mis en gras. */
export function inlineParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    parts.push(m[1] ? { text: m[1], href: m[2] } : { text: m[3], strong: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
