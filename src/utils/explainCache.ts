export interface ExplainCacheKeyInput {
  slideTitle: string;
  selectedText: string;
  question: string;
}

export function buildExplainCacheKey({
  slideTitle,
  selectedText,
  question,
}: ExplainCacheKeyInput): string {
  const norm = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase();
  return `${norm(slideTitle)}|${norm(selectedText)}|${norm(question)}`;
}

export class BoundedExplainCache {
  private readonly store = new Map<string, { value: string; expiresAt: number }>();

  constructor(
    private readonly maxEntries = 200,
    private readonly ttlMs = 30 * 60 * 1000,
    private readonly now: () => number = () => Date.now(),
  ) {}

  get(key: string): string | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= this.now()) {
      this.store.delete(key);
      return undefined;
    }
    // Refresh recency order for LRU eviction.
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key: string, value: string): void {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value: trimmed, expiresAt: this.now() + this.ttlMs });
  }

  get size(): number {
    return this.store.size;
  }
}
