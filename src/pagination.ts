/** Cursor pagination envelope used by most Holded v2 list endpoints. */
export interface ListResponse<T> {
  items: T[];
  cursor?: string | null;
  has_more?: boolean;
}

export type Page<T> = ListResponse<T> | T[];

export interface PaginateOptions {
  /** Maximum number of pages to fetch. Defaults to no limit. */
  maxPages?: number;
}

/** Normalise a list response (envelope or bare array) into a page. */
export function normalizePage<T>(page: Page<T>): { items: T[]; cursor: string | null; hasMore: boolean } {
  if (Array.isArray(page)) return { items: page, cursor: null, hasMore: false };
  const hasMore = page.has_more ?? (typeof page.cursor === "string" && page.cursor.length > 0);
  return { items: page.items ?? [], cursor: page.cursor ?? null, hasMore };
}

/** Lazily iterate every item across all pages. `fetchPage` receives the cursor (null on first page). */
export async function* paginate<T>(
  fetchPage: (cursor: string | null) => Promise<Page<T>>,
  options: PaginateOptions = {},
): AsyncGenerator<T> {
  let cursor: string | null = null;
  let pages = 0;
  do {
    const page: ReturnType<typeof normalizePage<T>> = normalizePage(await fetchPage(cursor));
    pages += 1;
    yield* page.items;
    if (options.maxPages !== undefined && pages >= options.maxPages) return;
    cursor = page.hasMore ? page.cursor : null;
  } while (cursor !== null && cursor !== undefined && cursor.length > 0);
}

/** Collect all pages into one array. */
export async function collectAll<T>(
  fetchPage: (cursor: string | null) => Promise<Page<T>>,
  options: PaginateOptions = {},
): Promise<T[]> {
  const out: T[] = [];
  for await (const item of paginate(fetchPage, options)) out.push(item);
  return out;
}
