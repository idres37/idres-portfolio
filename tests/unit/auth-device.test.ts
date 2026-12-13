import { describe, expect, it } from "vitest";
import { deviceScope, onRequestPostToken } from "../../functions/api/auth-device";
import type { Ctx } from "../../functions/_lib";

const ctx = (body: unknown, clientId = "Ov23test") =>
  ({
    request: new Request("https://x.test/api/auth/device/token", { method: "POST", body: JSON.stringify(body) }),
    env: { GITHUB_CLIENT_ID: clientId },
  }) as unknown as Ctx;

describe("device-flow login", () => {
  it("keeps only known GitHub scopes", () => {
    expect(deviceScope("public_repo,user")).toBe("public_repo user");
    expect(deviceScope("admin:org delete_repo")).toBe("public_repo");
    expect(deviceScope(null)).toBe("public_repo");
  });

  it("rejects a malformed device code without calling GitHub", async () => {
    const res = await onRequestPostToken(ctx({ device_code: "<script>" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });

  it("answers 503 when the OAuth app is not configured", async () => {
    const res = await onRequestPostToken(ctx({ device_code: "abcdefghijkl" }, ""));
    expect(res.status).toBe(503);
  });
});
