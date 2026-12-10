import { describe, expect, it } from "vitest";
import { clinic, navigation } from "./clinic";

describe("clinic configuration", () => {
  it("keeps the official clinic identity complete", () => {
    expect(clinic.name).toBe("Kartikey Physiotherapy & Rehabilitation Clinic");
    expect(clinic.registrationNumber).toBe("BPT/029");
    expect(clinic.mobile).toBe("9761230211");
    expect(clinic.address).toContain("Lalkuan");
  });

  it("defines unique navigation destinations", () => {
    const hrefs = navigation.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toContain("/patients");
  });
});
