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

/** Search results cut long descriptions, so stop at a full sentence. */
export function summarize(text: string): string {
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let summary = '';
  for (const sentence of sentences) {
    if (summary !== '' && summary.length + sentence.length > 165) {
      break;
    }
    summary += sentence;
  }
  return summary.trim();
}
