import {
  CitizenKnowledgeArticleSchema,
  CitizenResourceSchema,
  CitizenServiceDefinitionSchema,
  SyntheticCitizenAccountSchema,
  SyntheticGeographyCatalogSchema,
  SyntheticPointOfContactSchema,
} from "@ks/api-contract";
import { SERVICE_IDS } from "@ks/domain";
import {
  CITIZEN_KNOWLEDGE_ARTICLES,
  CITIZEN_RESOURCES,
  CITIZEN_SERVICE_CATALOG,
  createSyntheticCitizenAccount,
  SYNTHETIC_CONTACTS,
  SYNTHETIC_GEOGRAPHY,
} from "../src";

const RUN_ID = "CITIZENRUNABCDEF";

describe("TEST-CITIZEN-FIXTURES versioned static citizen data", () => {
  it("validates every static catalog and covers every service ID", () => {
    for (const service of CITIZEN_SERVICE_CATALOG) {
      expect(CitizenServiceDefinitionSchema.parse(service)).toEqual(service);
    }
    for (const article of CITIZEN_KNOWLEDGE_ARTICLES) {
      expect(CitizenKnowledgeArticleSchema.parse(article)).toEqual(article);
      expect(article.reviewedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.sources.every((source) => Boolean(source.sourceDate))).toBe(true);
    }
    for (const resource of CITIZEN_RESOURCES) {
      expect(CitizenResourceSchema.parse(resource)).toEqual(resource);
      expect(resource.sourceDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(CITIZEN_SERVICE_CATALOG.map((service) => service.serviceId).sort()).toEqual(
      [...SERVICE_IDS].sort(),
    );
  });

  it("builds a run-scoped account with six ₹2,000 installment records", () => {
    const account = createSyntheticCitizenAccount(RUN_ID, "hi-Latn");
    expect(SyntheticCitizenAccountSchema.parse(account)).toEqual(account);
    expect(account.accountId).toContain(`RUN-${RUN_ID}`);
    expect(account.dataLabel).toBe("SYNTHETIC");
    expect(account.installments).toHaveLength(6);
    expect(account.installments.every((installment) => installment.amountInr === 2000)).toBe(true);
    expect(
      account.installments
        .filter((installment) => installment.detail.transactionReference)
        .every((installment) => installment.detail.transactionReference?.startsWith("SYNTH-UTR-")),
    ).toBe(true);
    expect(
      account.installments
        .filter((installment) => installment.status !== "CREDITED_SYNTHETIC")
        .every((installment) => installment.detail.transactionReference === undefined),
    ).toBe(true);
  });

  it("contains only conspicuous synthetic profile and contact values", () => {
    const account = createSyntheticCitizenAccount(RUN_ID);
    expect(account.profile.identityToken).toMatch(/^SYNTH-IDENTITY-/);
    expect(account.profile.mobileToken).toMatch(/^DEMO-MOBILE-/);
    expect(account.profile.farmerAlias).toMatch(/^SYNTH-FARMER-/);
    expect(JSON.stringify(account)).not.toMatch(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/);

    expect(SyntheticGeographyCatalogSchema.parse(SYNTHETIC_GEOGRAPHY)).toEqual(SYNTHETIC_GEOGRAPHY);
    for (const state of SYNTHETIC_GEOGRAPHY.states) {
      expect(state.alias).toMatch(/^SYNTH-STATE-/);
      expect(state.districtCount).toBe(state.districts.length);
      for (const district of state.districts) {
        expect(district.alias).toMatch(/^SYNTH-DISTRICT-/);
        expect(district.subDistrictCount).toBe(district.subDistricts.length);
      }
    }
    for (const contact of SYNTHETIC_CONTACTS) {
      expect(SyntheticPointOfContactSchema.parse(contact)).toEqual(contact);
      expect(contact.contactToken).toMatch(/^SYNTH-CONTACT-/);
      expect(JSON.stringify(contact)).not.toMatch(/@|\+?\d{10,}/);
    }
  });
});
