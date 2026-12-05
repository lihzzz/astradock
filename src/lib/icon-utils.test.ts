import { describe, expect, it } from "vitest";
import { loadLucideIconCatalog, resolveLucideIcon } from "./icon-utils";

describe("icon-utils", () => {
  it("resolves built-in PascalCase and kebab-case names synchronously", () => {
    expect(resolveLucideIcon("Rocket")).toBeDefined();
    expect(resolveLucideIcon("pen-tool")).toBeDefined();
    expect(resolveLucideIcon("home")).toBeDefined();
    expect(resolveLucideIcon("constructor")).toBeUndefined();
    expect(resolveLucideIcon("")).toBeUndefined();
  });

  it("loads the full Lucide catalog lazily for uncommon persisted icons", async () => {
    const catalog = await loadLucideIconCatalog();
    expect(Object.keys(catalog).length).toBeGreaterThan(500);
    expect(resolveLucideIcon("Telescope")).toBeDefined();
    expect(resolveLucideIcon("alarm-clock")).toBeDefined();
    expect(resolveLucideIcon("not-a-real-lucide-icon")).toBeUndefined();
  });
});
