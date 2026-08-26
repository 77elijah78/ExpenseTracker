import { hashPassword, verifyPassword } from "@/utils/crypto";

describe("crypto", () => {
  it("hashes a password and verifies it", async () => {
    const password = "test1234";
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    expect(await verifyPassword(password, hash)).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("correct");
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("returns false for a null hash", async () => {
    expect(await verifyPassword("anything", null)).toBe(false);
  });
});
