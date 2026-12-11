import { describe, expect, it } from "vitest";
import { isIsoDate, isLocalDateTime } from "./validation";

describe("isIsoDate", () => {
  it.each(["2026-12-11", "2024-02-29"])("accepts valid date %s", (value) => {
    expect(isIsoDate(value)).toBe(true);
  });

  it.each(["2026-02-29", "2026-11-31", "11-05-2026", "2026-2-05", ""])(
    "rejects invalid date %s",
    (value) => expect(isIsoDate(value)).toBe(false)
  );
});

describe("isLocalDateTime", () => {
  it.each(["2026-12-11T00:00", "2026-12-11T23:59"])(
    "accepts valid local date/time %s",
    (value) => expect(isLocalDateTime(value)).toBe(true)
  );

  it.each([
    "2026-02-29T10:30",
    "2026-12-11T24:00",
    "2026-12-11T10:60",
    "2026-12-11 10:30",
    "2026-12-11T9:30"
  ])("rejects invalid local date/time %s", (value) => {
    expect(isLocalDateTime(value)).toBe(false);
  });
});
