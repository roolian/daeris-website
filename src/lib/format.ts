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
