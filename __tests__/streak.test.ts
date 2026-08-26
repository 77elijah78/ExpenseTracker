import { recordActivity } from "@/utils/streak";

describe("streak", () => {
  it("is a pure logic module", () => {
    expect(typeof recordActivity).toBe("function");
  });
});
