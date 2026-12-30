import { expect, test } from "vitest";
import { metadata } from "../app/layout";

test("sets the browser tab title", () => {
  expect(metadata.title).toBe("File History");
});
