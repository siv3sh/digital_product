import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { firstZodError, signupSchema, vendorSchema } from "./validations";

describe("signupSchema", () => {
  it("rejects short passwords", () => {
    const parsed = signupSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "short",
    });
    assert.equal(parsed.success, false);
    if (!parsed.success) {
      assert.equal(firstZodError(parsed.error), "Password must be at least 8 characters");
    }
  });

  it("rejects overly long passwords", () => {
    const parsed = signupSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "x".repeat(73),
    });
    assert.equal(parsed.success, false);
  });

  it("accepts a valid signup", () => {
    const parsed = signupSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "longenough",
    });
    assert.equal(parsed.success, true);
  });
});

describe("vendorSchema", () => {
  it("requires a name and category", () => {
    const parsed = vendorSchema.safeParse({
      categoryId: "",
      name: "",
    });
    assert.equal(parsed.success, false);
  });

  it("defaults quoted amounts and status", () => {
    const parsed = vendorSchema.safeParse({
      categoryId: "cat1",
      name: "Rosewood Manor",
    });
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.quotedAmount, 0);
      assert.equal(parsed.data.status, "quoted");
    }
  });

  it("rejects a deposit larger than the quote", () => {
    const parsed = vendorSchema.safeParse({
      categoryId: "cat1",
      name: "Rosewood Manor",
      quotedAmount: 100,
      depositPaid: 150,
    });
    assert.equal(parsed.success, false);
  });

  it("rounds fractional money", () => {
    const parsed = vendorSchema.safeParse({
      categoryId: "cat1",
      name: "Rosewood Manor",
      quotedAmount: 100.4,
      depositPaid: 20.6,
    });
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.quotedAmount, 100);
      assert.equal(parsed.data.depositPaid, 21);
    }
  });
});
