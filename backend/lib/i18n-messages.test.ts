import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function flatten(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flatten(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
      flatten(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

describe("locale message catalogs", () => {
  const root = process.cwd();
  const en = JSON.parse(readFileSync(join(root, "messages/en.json"), "utf8"));
  const hi = JSON.parse(readFileSync(join(root, "messages/hi.json"), "utf8"));
  const ar = JSON.parse(readFileSync(join(root, "messages/ar.json"), "utf8"));

  it("keeps Hindi and Arabic keys aligned with English", () => {
    expect(flatten(hi).sort()).toEqual(flatten(en).sort());
    expect(flatten(ar).sort()).toEqual(flatten(en).sort());
  });
});
