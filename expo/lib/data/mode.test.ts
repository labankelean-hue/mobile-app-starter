import { expect, test } from "bun:test";

import { hasServer } from "./mode";

test("sample content is used until a server address is set", () => {
  expect(hasServer(undefined)).toBe(false);
  expect(hasServer("  ")).toBe(false);
  expect(hasServer("https://api.example.ac.ke")).toBe(true);
});
