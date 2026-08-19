import { createMockPMKisanAdapter } from "../src";

const context = {
  adapterLabel: "MOCKED" as const,
  operation: "test",
  caseId: "SYNTH-CASE-001",
  idempotencyKey: "test:adapter:operation",
  requestPayloadHash: "sha256:test",
  consentScope: "SYNTHETIC_DEMO_ONLY" as const,
};

describe("TEST-ADAPTER mock-only boundaries", () => {
  it("loads synthetic status without network access", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const adapters = createMockPMKisanAdapter();
    const result = await adapters.status.getBeneficiary("SYNTH-PMK-001", context);
    expect(result.adapterLabel).toBe("MOCKED");
    expect(result.result.recordLabel).toBe("SYNTHETIC");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("accepts only registered payment transitions", async () => {
    const adapters = createMockPMKisanAdapter();
    const transition = await adapters.payment.transitionState(
      "PMK_LIFECYCLE_FTO_PENDING",
      "FTO_SIGNED",
      context,
    );
    expect(transition.result.toState).toBe("PMK_LIFECYCLE_FTO_SIGNED_BY_STATE");
    await expect(
      adapters.payment.transitionState(
        "PMK_LIFECYCLE_FTO_PENDING",
        "BANK_RESPONSE_SUCCESS",
        context,
      ),
    ).rejects.toMatchObject({ code: "KS_ERR_INVALID_TRANSITION" });
  });

  it("does not expose an executable authorized adapter", () => {
    const adapters = createMockPMKisanAdapter();
    expect(Object.values(adapters).every((adapter) => adapter.adapterLabel === "MOCKED")).toBe(
      true,
    );
  });
});
