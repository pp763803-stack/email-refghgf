export interface ElementSnapshot {
  tagName?: string;
  alt?: string | null;
  ariaLabel?: string | null;
  title?: string | null;
  textContent?: string | null;
}

export function normalizeExplainText(raw: string | null | undefined, maxLen = 220): string {
  if (!raw) return '';
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  if (!collapsed) return '';
  if (collapsed.length <= maxLen) return collapsed;
  return `${collapsed.slice(0, maxLen - 1).trimEnd()}…`;
}

export function extractExplainContextFromSnapshot(
  chain: ElementSnapshot[],
  fallbackSlideTitle: string,
): string {
  for (const node of chain) {
    const tag = (node.tagName || '').toLowerCase();
    if (tag === 'img' && node.alt) {
      const cleaned = normalizeExplainText(node.alt);
      if (cleaned) return cleaned;
    }
    if (node.ariaLabel) {
      const cleaned = normalizeExplainText(node.ariaLabel);
      if (cleaned) return cleaned;
    }
    if (node.title) {
      const cleaned = normalizeExplainText(node.title);
      if (cleaned) return cleaned;
    }
    if (
      tag === 'h1' ||
      tag === 'h2' ||
      tag === 'h3' ||
      tag === 'p' ||
      tag === 'li' ||
      tag === 'button' ||
      tag === 'text' ||
      tag === 'span'
    ) {
      const cleaned = normalizeExplainText(node.textContent);
      if (cleaned && cleaned.length >= 2) return cleaned;
    }
  }

  for (const node of chain) {
    const cleaned = normalizeExplainText(node.textContent, 200);
    if (cleaned && cleaned.length >= 2 && cleaned.length <= 240) return cleaned;
  }

  return normalizeExplainText(fallbackSlideTitle) || 'Current slide';
}

export function extractExplainLabelFromElement(
  target: EventTarget | null,
  fallbackSlideTitle: string,
): string {
  if (!(target instanceof Element)) {
    return normalizeExplainText(fallbackSlideTitle) || 'Current slide';
  }

  const chain: ElementSnapshot[] = [];
  let cursor: Element | null = target;
  let depth = 0;

  while (cursor && depth < 5) {
    const tag = cursor.tagName.toLowerCase();
    if (tag === 'main' || tag === 'body' || tag === 'html') break;
    chain.push({
      tagName: tag,
      alt: cursor.getAttribute('alt'),
      ariaLabel: cursor.getAttribute('aria-label'),
      title: cursor.getAttribute('title'),
      textContent: cursor.textContent,
    });
    cursor = cursor.parentElement;
    depth += 1;
  }

  return extractExplainContextFromSnapshot(chain, fallbackSlideTitle);
}
