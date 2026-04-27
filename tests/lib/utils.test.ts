// tests/lib/utils.test.ts
// Unit tests for the cn() utility helper

import { cn } from "@/lib/utils";

describe("cn()", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("removes duplicate Tailwind classes (twMerge)", () => {
    // Later class wins when there is a Tailwind conflict
    expect(cn("px-2 px-4")).toBe("px-4");
  });

  it("handles conditional classes via clsx", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("handles arrays and objects", () => {
    expect(cn(["a", "b"], { c: true, d: false })).toBe("a b c");
  });

  it("returns empty string when no args", () => {
    expect(cn()).toBe("");
  });
});
