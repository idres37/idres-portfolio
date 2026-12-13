import { describe, expect, it } from "vitest";
import { encodeForm, isValidContact, validateContact, type ContactValues } from "@/lib/contact";

const valid: ContactValues = { name: "Ahmed", contact: "+218 91 234 5678", type: "reels", budget: "", date: "", details: "Ten reels for my restaurant in Benghazi." };

describe("validateContact", () => {
  it("accepts a complete form", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("flags required fields", () => {
    expect(validateContact({ name: " ", contact: "", type: "", budget: "", date: "", details: "" })).toEqual({
      name: "required",
      contact: "required",
      type: "required",
      details: "required",
    });
  });

  it("rejects an invalid contact and too-short details", () => {
    const e = validateContact({ ...valid, contact: "abc", details: "hi" });
    expect(e.contact).toBe("invalidContact");
    expect(e.details).toBe("tooShort");
  });

  it("budget and date are optional", () => {
    expect(validateContact({ ...valid, budget: "", date: "" })).toEqual({});
  });
});

describe("isValidContact", () => {
  it.each(["name@example.com", "+218 91 234 5678", "0912345678", "(091) 234-5678", "+971 50 123 4567"])("accepts %s", (v) => {
    expect(isValidContact(v)).toBe(true);
  });
  it.each(["", "abc", "12345", "name@", "@x.com", "++--"])("rejects %s", (v) => {
    expect(isValidContact(v)).toBe(false);
  });
});

describe("encodeForm", () => {
  it("url-encodes keys and values (Arabic included)", () => {
    expect(encodeForm({ "form-name": "contact", name: "إدريس & co" })).toBe(
      "form-name=contact&name=%D8%A5%D8%AF%D8%B1%D9%8A%D8%B3%20%26%20co",
    );
  });
});
