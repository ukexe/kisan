export interface ReviewerSession {
  subject: "KS_REVIEWER";
  runId: string;
  expiresAt: number;
}

export interface ReviewerLoginResult {
  token: string;
  runId: string;
  expiresAt: string;
}

interface ReviewerCredentials {
  username: string;
  password: string;
  expectedUsername: string;
  expectedPassword: string;
  secret: string;
  now?: number;
}

const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function createReviewerLogin(
  credentials: ReviewerCredentials,
): Promise<ReviewerLoginResult | undefined> {
  const usernameMatches = await constantTimeEqual(
    credentials.expectedUsername,
    credentials.username,
  );
  const passwordMatches = await constantTimeEqual(
    credentials.expectedPassword,
    credentials.password,
  );
  if (!usernameMatches || !passwordMatches) {
    return undefined;
  }

  return createReviewerSession(credentials.secret, credentials.now);
}

export async function createReviewerSession(
  secret: string,
  now = Date.now(),
): Promise<ReviewerLoginResult> {
  const runId = createDemoRunId();
  const session: ReviewerSession = {
    subject: "KS_REVIEWER",
    runId,
    expiresAt: now + SESSION_TTL_MS,
  };
  return {
    token: await signReviewerSession(session, secret),
    runId,
    expiresAt: new Date(session.expiresAt).toISOString(),
  };
}

export async function verifyReviewerSession(
  token: string,
  secret: string,
  now = Date.now(),
): Promise<ReviewerSession | undefined> {
  const [payloadPart, signaturePart, extra] = token.split(".");
  if (!payloadPart || !signaturePart || extra) {
    return undefined;
  }
  const expected = await hmac(payloadPart, secret);
  if (!(await constantTimeEqual(expected, signaturePart))) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(
      decoder.decode(base64UrlDecode(payloadPart)),
    ) as Partial<ReviewerSession>;
    if (
      parsed.subject !== "KS_REVIEWER" ||
      typeof parsed.runId !== "string" ||
      !/^[A-Z0-9]{16}$/.test(parsed.runId) ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= now
    ) {
      return undefined;
    }
    return parsed as ReviewerSession;
  } catch {
    return undefined;
  }
}

export function bearerToken(value: string | undefined): string | undefined {
  const match = /^Bearer\s+([A-Za-z0-9._-]+)$/i.exec(value ?? "");
  return match?.[1];
}

export function resourceBelongsToRun(resourceId: string, runId: string): boolean {
  return resourceId.toUpperCase().includes(`RUN-${runId}`);
}

export function phoneHashBelongsToRun(phoneHash: string, runId: string): boolean {
  return phoneHash.toUpperCase().includes(`-${runId}-`);
}

async function signReviewerSession(session: ReviewerSession, secret: string): Promise<string> {
  const payload = base64UrlEncode(encoder.encode(JSON.stringify(session)));
  return `${payload}.${await hmac(payload, secret)}`;
}

async function hmac(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return base64UrlEncode(new Uint8Array(signature));
}

async function constantTimeEqual(expected: string, supplied: string): Promise<boolean> {
  const [expectedHash, suppliedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
    crypto.subtle.digest("SHA-256", encoder.encode(supplied)),
  ]);
  const left = new Uint8Array(expectedHash);
  const right = new Uint8Array(suppliedHash);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

function createDemoRunId(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
}

function base64UrlEncode(value: Uint8Array): string {
  let binary = "";
  for (const byte of value) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

function base64UrlDecode(value: string): Uint8Array {
  const padded = value
    .replaceAll("-", "+")
    .replaceAll("_", "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
