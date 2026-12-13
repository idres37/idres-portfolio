import { describe, expect, it } from "vitest";
import {
  GALLERY_ID,
  cookieName,
  hashPassword,
  isExpired,
  readCookie,
  safeEqual,
  sanitizeComment,
  signSession,
  toPublic,
  verifyPassword,
  verifySession,
} from "@/lib/gallery-auth";

const SECRET = "x".repeat(40);

describe("gallery passwords", () => {
  it("verifies the right password only", async () => {
    const h = await hashPassword("ali-wedding", "orange-sky-42", SECRET);
    expect(await verifyPassword("ali-wedding", "orange-sky-42", h, SECRET)).toBe(true);
    expect(await verifyPassword("ali-wedding", "orange-sky-43", h, SECRET)).toBe(false);
    expect(await verifyPassword("ali-wedding", "anything", "garbage", SECRET)).toBe(false);
  });
  it("binds the hash to the gallery and to the server secret", async () => {
    const h = await hashPassword("ali-wedding", "same-password", SECRET);
    expect(await verifyPassword("other-gallery", "same-password", h, SECRET)).toBe(false);
    expect(await verifyPassword("ali-wedding", "same-password", h, "y".repeat(40))).toBe(false);
  });
  it("normalizes Arabic/Unicode passwords", async () => {
    const h = await hashPassword("ali-wedding", "كلمة-سر-٢٠٢٧", SECRET);
    expect(await verifyPassword("ali-wedding", "كلمة-سر-٢٠٢٧", h, SECRET)).toBe(true);
  });
  it("refuses short secrets", async () => {
    await expect(hashPassword("ali-wedding", "pw", "short")).rejects.toThrow();
  });
});

describe("gallery sessions", () => {
  it("accepts a fresh token for the same gallery only", async () => {
    const tok = await signSession("ali-wedding", SECRET);
    expect(await verifySession(tok, "ali-wedding", SECRET)).toBe(true);
    expect(await verifySession(tok, "other-gallery", SECRET)).toBe(false);
    expect(await verifySession(tok, "ali-wedding", "y".repeat(40))).toBe(false);
    expect(await verifySession(undefined, "ali-wedding", SECRET)).toBe(false);
  });
  it("rejects expired and tampered tokens", async () => {
    const now = Date.now();
    const tok = await signSession("ali-wedding", SECRET, 60, now);
    expect(await verifySession(tok, "ali-wedding", SECRET, now + 61_000)).toBe(false);
    const [payload, sig] = tok.split(".");
    const forged = Buffer.from(JSON.stringify({ g: "ali-wedding", exp: 9_999_999_999 })).toString("base64url");
    expect(await verifySession(`${forged}.${sig}`, "ali-wedding", SECRET, now)).toBe(false);
    expect(await verifySession(`${payload}.`, "ali-wedding", SECRET, now)).toBe(false);
    expect(await verifySession("not-a-token", "ali-wedding", SECRET, now)).toBe(false);
  });
  it("refuses short secrets", async () => {
    await expect(signSession("ali-wedding", "short")).rejects.toThrow();
  });
});

describe("gallery helpers", () => {
  it("compares strings in constant time without length leaks", async () => {
    expect(await safeEqual("abc", "abc")).toBe(true);
    expect(await safeEqual("abc", "abd")).toBe(false);
    expect(await safeEqual("abc", "abcd")).toBe(false);
  });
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
