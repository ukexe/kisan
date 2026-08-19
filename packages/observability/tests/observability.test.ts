import { sanitizeLogFields } from "../src";

describe("TEST-OBS recursive log redaction", () => {
  it("removes nested sensitive keys and credential-shaped strings", () => {
    const token = ["ghp", "abcdefghijklmnopqrstuvwx"].join("_");
    const fields = sanitizeLogFields({
      request: {
        Password: "not-for-logs",
        metadata: {
          connection: "postgresql://demo:secret@example.test/database",
          token,
        },
      },
    });
    expect(JSON.stringify(fields)).not.toContain("not-for-logs");
    expect(JSON.stringify(fields)).not.toContain("postgresql://");
    expect(JSON.stringify(fields)).not.toContain(token);
    expect(JSON.stringify(fields)).toContain("[REDACTED_DATABASE_URL]");
  });
});
