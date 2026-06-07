import { cn } from "@/lib/utils";

describe("cn utility", () => {
  test("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  test("handles conditional classes", () => {
    const result = cn("base", false && "hidden", "extra");
    expect(result).toBe("base extra");
  });

  test("resolves tailwind conflicts (last wins)", () => {
    const result = cn("p-4", "p-2");
    expect(result).toBe("p-2");
  });

  test("handles empty inputs", () => {
    expect(cn()).toBe("");
  });

  test("handles undefined and null", () => {
    expect(cn(undefined, null, "valid")).toBe("valid");
  });

  test("handles arrays of class names", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
  });

  test("merges complex tailwind classes correctly", () => {
    const result = cn(
      "text-red-500 bg-blue-200",
      "text-green-500"
    );
    expect(result).toBe("bg-blue-200 text-green-500");
  });
});
