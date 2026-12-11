import { describe, expect, it } from "vitest";
import { treatmentSuggestions } from "./treatments";

describe("physiotherapy treatment suggestions", () => {
  it("includes the clinic's requested common treatment options", () => {
    expect(treatmentSuggestions).toEqual(expect.arrayContaining([
      "IFT",
      "TENS",
      "Therapeutic Ultrasound",
      "Manual Exercises",
      "Strengthening Exercises",
      "Dry Needling",
      "Tecar Therapy",
      "Laser Therapy",
      "Balance & Coordination Exercises",
      "Range of Motion (ROM) Exercises"
    ]));
  });

  it("contains no duplicate suggestions", () => {
    expect(new Set(treatmentSuggestions).size).toBe(treatmentSuggestions.length);
  });
});
