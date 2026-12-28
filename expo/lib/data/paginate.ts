import type { Page } from "@/lib/api/contracts";

/** Cursor pagination over a list: the cursor is the id of the last item already delivered. */
export function paginate<T extends { id: string }>(items: T[], cursor: string | null, limit: number): Page<T> {
  const start = cursor ? items.findIndex((i) => i.id === cursor) + 1 : 0;
  const slice = items.slice(start, start + limit);
  const more = start + limit < items.length;
  return { items: slice, nextCursor: more && slice.length ? slice[slice.length - 1].id : null };
}
