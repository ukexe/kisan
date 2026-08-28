import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { SYNTHETIC_FIXTURES } from "../packages/synthetic-fixtures/src/index";

const root = process.cwd();
const failures: string[] = [];

const wrangler = await readFile(join(root, "wrangler.jsonc"), "utf8");
for (const required of [
  '"KS_MODE": "prototype"',
  '"KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS": "false"',
  '"KS_ALLOW_REAL_PII": "false"',
  '"KS_SMS_MODE": "simulator"',
  '"KS_PACKET_FILING_ENABLED": "false"',
  '"SMS_PROVIDER": "mock"',
  '"SMS_LIVE_ENABLED": "false"',
]) {
  if (!wrangler.includes(required)) {
    failures.push(`Missing safe Wrangler setting: ${required}`);
  }
}

const httpsmsDemoWrangler = await readFile(join(root, "wrangler.httpsms-demo.jsonc"), "utf8");
for (const required of [
  '"KS_MODE": "prototype"',
  '"KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS": "false"',
  '"KS_ALLOW_REAL_PII": "false"',
  '"KS_SMS_MODE": "simulator"',
  '"KS_PACKET_FILING_ENABLED": "false"',
  '"SMS_PROVIDER": "httpsms"',
  '"SMS_LIVE_ENABLED": "true"',
  '"SMS_LIVE_AI_ENABLED": "false"',
]) {
  if (!httpsmsDemoWrangler.includes(required)) {
    failures.push(`Missing bounded httpSMS demo setting: ${required}`);
  }
}

const sourceFiles = [
  ...(await collect(join(root, "apps"))),
  ...(await collect(join(root, "packages"))),
  ...(await collect(join(root, "scripts"))),
].filter((path) => !path.endsWith("release-gate.ts"));

const governmentUrl = /https?:\/\/[^\s"'`]*(?:pmkisan|uidai|pfms|npci|cpgrams|(?:^|\.)gov\.in)/i;
const readOnlyOfficialSourceFiles = new Set([
  "apps/web/src/components/PortalShared.tsx",
  "apps/web/src/lib/citizenApi.ts",
  "apps/web/src/lib/portalCatalog.ts",
  "apps/web/src/pages/HelpResourcePages.tsx",
  "packages/synthetic-fixtures/src/citizen.ts",
]);
const liveGovernmentCall =
  /(?:fetch\s*\(|axios(?:\.[a-z]+)?\s*\()\s*["'`]https?:\/\/[^"'`]*(?:pmkisan|uidai|pfms|npci|cpgrams|gov\.in)/i;
const governmentFormAction =
  /(?:action|formAction)\s*=\s*["'`]https?:\/\/[^"'`]*(?:pmkisan|uidai|pfms|npci|cpgrams|gov\.in)/i;
const secret =
  /\b(?:sk|npg|ghp|xox[baprs])_[A-Za-z0-9_-]{12,}\b|github_pat_[A-Za-z0-9_]{20,}|\bAKIA[0-9A-Z]{16}\b/;
for (const path of sourceFiles) {
  const text = await readFile(path, "utf8");
  const name = relative(root, path);
  const normalizedName = name.replaceAll("\\", "/");
  if (governmentUrl.test(text) && !readOnlyOfficialSourceFiles.has(normalizedName)) {
    failures.push(`Active source contains a live government URL: ${name}`);
  }
  if (liveGovernmentCall.test(text) || governmentFormAction.test(text)) {
    failures.push(`Active source attempts a live government request or submission: ${name}`);
  }
  if (secret.test(text)) {
    failures.push(`Active source contains a credential-like value: ${name}`);
  }
}

const schema = await readFile(join(root, "packages", "db-schema", "src", "index.ts"), "utf8");
for (const prohibitedColumn of [
  "aadhaar_number",
  "pan_number",
  "bank_account_number",
  "real_phone_number",
  "otp_value",
  "password",
  "pmkisan_registration_number",
  "beneficiary_id",
  "payment_reference_number",
  "land_survey_number",
  "grievance_number",
]) {
  if (schema.includes(prohibitedColumn)) {
    failures.push(`Database schema contains prohibited column: ${prohibitedColumn}`);
  }
}

if (SYNTHETIC_FIXTURES.length !== 6) {
  failures.push("Exactly six canonical synthetic fixtures are required.");
}
for (const fixture of SYNTHETIC_FIXTURES) {
  if (fixture.recordLabel !== "SYNTHETIC") {
    failures.push(`${fixture.fixtureId} is missing the SYNTHETIC label.`);
  }
  if (fixture.stateScope?.statePilot === "MH" && !fixture.stateScope.pilotWarning) {
    failures.push(`${fixture.fixtureId} is missing the Maharashtra pilot warning.`);
  }
}

if (failures.length > 0) {
  console.error(JSON.stringify({ releaseGate: "FAILED", failures }, null, 2));
  process.exit(1);
}

console.log(
  JSON.stringify({
    releaseGate: "PASSED",
    fixtures: SYNTHETIC_FIXTURES.length,
    liveGovernmentAdapters: false,
    realPii: false,
    packetFiling: false,
  }),
);

async function collect(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths: string[] = [];
  for (const entry of entries) {
    if (
      entry.name === "node_modules" ||
      entry.name === "dist" ||
      entry.name === "coverage" ||
      entry.name.startsWith(".")
    ) {
      continue;
    }
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      paths.push(...(await collect(path)));
    } else if ([".ts", ".tsx", ".js", ".json", ".jsonc", ".yaml", ".yml"].includes(extname(path))) {
      paths.push(path);
    }
  }
  return paths;
}
