import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isPublicPath, safeCallbackUrl } from "./urls";

describe("safeCallbackUrl", () => {
  it("defaults to home", () => {
    assert.equal(safeCallbackUrl(null), "/");
    assert.equal(safeCallbackUrl(""), "/");
  });

  it("allows relative app paths", () => {
    assert.equal(safeCallbackUrl("/budget/abc"), "/budget/abc");
    assert.equal(safeCallbackUrl("/settings"), "/settings");
  });

  it("rejects open redirects", () => {
    assert.equal(safeCallbackUrl("https://evil.com"), "/");
    assert.equal(safeCallbackUrl("//evil.com"), "/");
    assert.equal(safeCallbackUrl("/\\evil.com"), "/");
    assert.equal(safeCallbackUrl("/login?next=https://evil.com"), "/");
  });
});

describe("isPublicPath", () => {
  it("allows exact public pages and share tokens", () => {
    assert.equal(isPublicPath("/login"), true);
    assert.equal(isPublicPath("/share/abc"), true);
    assert.equal(isPublicPath("/api/auth/session"), true);
  });

  it("does not treat prefix lookalikes as public", () => {
    assert.equal(isPublicPath("/login-extra"), false);
    assert.equal(isPublicPath("/demo-admin"), false);
    assert.equal(isPublicPath("/budget/abc"), false);
  });
});
