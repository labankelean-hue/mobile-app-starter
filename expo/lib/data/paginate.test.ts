import { expect, test } from "bun:test";

import { paginate } from "./paginate";

const items = ["a", "b", "c", "d", "e"].map((id) => ({ id }));

test("walks the list page by page without repeating or skipping", () => {
  const first = paginate(items, null, 2);
  expect(first.items.map((i) => i.id)).toEqual(["a", "b"]);
  const second = paginate(items, first.nextCursor, 2);
  expect(second.items.map((i) => i.id)).toEqual(["c", "d"]);
  const last = paginate(items, second.nextCursor, 2);
  expect(last.items.map((i) => i.id)).toEqual(["e"]);
  expect(last.nextCursor).toBeNull();
});

test("a removed post does not restart the feed from the top", () => {
  const first = paginate(items, null, 2);
  const without = items.filter((i) => i.id !== "c");
  expect(paginate(without, first.nextCursor, 2).items.map((i) => i.id)).toEqual(["d", "e"]);
});
