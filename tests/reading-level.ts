/* Flesch-Kincaid grade, for the copy standard James set on 2026-12-11:
   polished prose a college freshman reads comfortably, grade 10 to 12.
   It measures sentence length and syllables only, not quality. */
const syllables = (word: string) => {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  let n = (w.match(/[aeiouy]+/g) ?? []).length;
  if (n > 1 && w.endsWith('e') && !/(le|ee)$/.test(w)) n -= 1;
  return Math.max(n, 1);
};

export function grade(paragraphs: string[]): number {
  const sentences = paragraphs.flatMap((p) => p.split(/(?<=[.!?])\s+/)).filter((s) => /[A-Za-z]/.test(s));
  const words = paragraphs.flatMap((p) => p.match(/[A-Za-z][A-Za-z'’-]*/g) ?? []);
  const perWord = words.reduce((n, w) => n + syllables(w), 0) / words.length;
  return 0.39 * (words.length / sentences.length) + 11.8 * perWord - 15.59;
}

/** Prose paragraphs of a Markdown body: no headings or bullets, links as text. */
export const prose = (markdown: string) =>
  markdown
    .split(/\n{2,}/)
    .filter((b) => b.trim() && !/^(#|- )/.test(b))
    .map((b) => b.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*/g, ''));
