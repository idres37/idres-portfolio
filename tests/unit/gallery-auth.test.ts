import { describe, expect, it } from "vitest";
import { GALLERY_ID, cookieName, hashPassword, isExpired, readCookie, sanitizeComment, signSession, toPublic, verifyPassword, verifySession } from "@/lib/gallery-auth";

const SECRET = "x".repeat(40);

describe("gallery passwords", () => {
  it("verifies the right password only", () => {
    const h = hashPassword("orange-sky-42");
    expect(verifyPassword("orange-sky-42", h)).toBe(true);
    expect(verifyPassword("orange-sky-43", h)).toBe(false);
    expect(verifyPassword("anything", "garbage")).toBe(false);
  });
  it("salts every hash", () => {
    expect(hashPassword("same")).not.toBe(hashPassword("same"));
  });
});

describe("gallery sessions", () => {
  it("accepts a fresh token for the same gallery only", () => {
    const tok = signSession("ali-wedding", SECRET);
    expect(verifySession(tok, "ali-wedding", SECRET)).toBe(true);
    expect(verifySession(tok, "other-gallery", SECRET)).toBe(false);
    expect(verifySession(tok, "ali-wedding", "y".repeat(40))).toBe(false);
    expect(verifySession(undefined, "ali-wedding", SECRET)).toBe(false);
  });
  it("rejects expired and tampered tokens", () => {
    const now = Date.now();
    const tok = signSession("ali-wedding", SECRET, 60, now);
    expect(verifySession(tok, "ali-wedding", SECRET, now + 61_000)).toBe(false);
    const [payload, sig] = tok.split(".");
    const forged = Buffer.from(JSON.stringify({ g: "ali-wedding", exp: 9_999_999_999 })).toString("base64url");
    expect(verifySession(`${forged}.${sig}`, "ali-wedding", SECRET, now)).toBe(false);
    expect(verifySession(`${payload}.`, "ali-wedding", SECRET, now)).toBe(false);
  });
  it("refuses short secrets", () => {
    expect(() => signSession("ali-wedding", "short")).toThrow();
  });
});

describe("gallery helpers", () => {
  it("validates ids", () => {
    expect(GALLERY_ID.test("ali-wedding-2026")).toBe(true);
    expect(GALLERY_ID.test("../etc")).toBe(false);
    expect(GALLERY_ID.test("AB")).toBe(false);
  });
  it("reads cookies", () => {
    expect(readCookie("a=1; gal_ali_wedding=tok; b=2", cookieName("ali-wedding"))).toBe("tok");
    expect(readCookie(null, "x")).toBeUndefined();
  });
  it("never exposes the password hash", () => {
    const pub = toPublic({ id: "ali-wedding", title: "T", client: "C", passwordHash: "secret", items: [] } as never);
    expect(JSON.stringify(pub)).not.toContain("secret");
  });
  it("expires by date", () => {
    expect(isExpired({ expires: "2000-01-01" })).toBe(true);
    expect(isExpired({ expires: undefined })).toBe(false);
  });
  it("sanitizes comments", () => {
    expect(sanitizeComment({ text: "  Photo 12 brighter please  ", name: "Ali" })).toMatchObject({ text: "Photo 12 brighter please", name: "Ali" });
    expect(sanitizeComment({ text: "x" })).toBeNull();
    expect(sanitizeComment({ text: "a".repeat(2000) })!.text).toHaveLength(1000);
    expect(sanitizeComment("nope")).toBeNull();
  });
});
