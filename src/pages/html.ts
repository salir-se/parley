export const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Structured data for search engines. A "<" in a text must not be able to end the script. */
export const jsonLd = (graph: object[]): string => {
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  return `<script type="application/ld+json">${data.replaceAll('<', '\\u003c')}</script>`;
};

/** Search results cut descriptions that are longer than about this many characters. */
const MAX_SUMMARY_LENGTH = 165;

/** The first sentences that fit in a search result, and always at least one. */
export function summarize(text: string): string {
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let summary = '';
  for (const sentence of sentences) {
    if (summary !== '' && summary.length + sentence.length > MAX_SUMMARY_LENGTH) {
      break;
    }
    summary += sentence;
  }
  return summary.trim();
}
