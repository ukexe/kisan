import type {
  KisanSahayakCase,
  SmsSession,
  SyntheticCitizenAccount,
  SyntheticFixture,
  SyntheticServiceRequest,
} from "@ks/domain";

export interface StoredIdempotencyResult {
  requestHash: string;
  status: "IN_PROGRESS" | "COMPLETED";
  response?: unknown;
}

export interface IdempotencyReservation {
  state: "CLAIMED" | "IN_PROGRESS" | "COMPLETED" | "MISMATCH";
  response?: unknown;
}

export interface RepositoryHealth {
  storage: "IN_MEMORY" | "POSTGRESQL_HYPERDRIVE";
  ready: boolean;
  caseCount: number;
  sessionCount: number;
  detail: string;
}

export interface KisanSahayakRepository {
  reset(): Promise<void>;
  seedFixtures(fixtures: readonly SyntheticFixture[]): Promise<void>;
  listCases(): Promise<KisanSahayakCase[]>;
  getCase(caseId: string): Promise<KisanSahayakCase | undefined>;
  getCaseByAlias(caseAlias: string): Promise<KisanSahayakCase | undefined>;
  saveCase(caseState: KisanSahayakCase): Promise<void>;
  getCitizenAccount(reviewerRunId: string): Promise<SyntheticCitizenAccount | undefined>;
  saveCitizenAccount(account: SyntheticCitizenAccount): Promise<void>;
  listServiceRequests(reviewerRunId: string): Promise<SyntheticServiceRequest[]>;
  getServiceRequest(
    reviewerRunId: string,
    serviceRequestId: string,
  ): Promise<SyntheticServiceRequest | undefined>;
  saveServiceRequest(request: SyntheticServiceRequest): Promise<void>;
  getSmsSession(phoneHash: string): Promise<SmsSession | undefined>;
  getSmsSessionById(sessionId: string): Promise<SmsSession | undefined>;
  listSmsSessions(): Promise<SmsSession[]>;
  saveSmsSession(session: SmsSession): Promise<void>;
  reserveIdempotencyResult(
    key: string,
    operation: string,
    requestHash: string,
  ): Promise<IdempotencyReservation>;
  completeIdempotencyResult(key: string, requestHash: string, response: unknown): Promise<void>;
  releaseIdempotencyResult(key: string, requestHash: string): Promise<void>;
  health(): Promise<RepositoryHealth>;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export class InMemoryKisanSahayakRepository implements KisanSahayakRepository {
  private readonly cases = new Map<string, KisanSahayakCase>();
  private readonly citizenAccounts = new Map<string, SyntheticCitizenAccount>();
  private readonly serviceRequests = new Map<string, SyntheticServiceRequest>();
  private readonly sessions = new Map<string, SmsSession>();
  private readonly idempotency = new Map<string, StoredIdempotencyResult>();

  async reset(): Promise<void> {
    this.cases.clear();
    this.citizenAccounts.clear();
    this.serviceRequests.clear();
    this.sessions.clear();
    this.idempotency.clear();
  }

  async seedFixtures(_fixtures: readonly SyntheticFixture[]): Promise<void> {
    // Case creation is owned by the service so every seed gets an audit event.
  }

  async listCases(): Promise<KisanSahayakCase[]> {
    return [...this.cases.values()]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .map(clone);
  }

  async getCase(caseId: string): Promise<KisanSahayakCase | undefined> {
    const caseState = this.cases.get(caseId);
    return caseState ? clone(caseState) : undefined;
  }

  async getCaseByAlias(caseAlias: string): Promise<KisanSahayakCase | undefined> {
    const caseState = [...this.cases.values()].find(
      (candidate) => candidate.caseAlias === caseAlias,
    );
    return caseState ? clone(caseState) : undefined;
  }

  async saveCase(caseState: KisanSahayakCase): Promise<void> {
    this.cases.set(caseState.caseId, clone(caseState));
  }

  async getCitizenAccount(reviewerRunId: string): Promise<SyntheticCitizenAccount | undefined> {
    const account = this.citizenAccounts.get(reviewerRunId);
    return account ? clone(account) : undefined;
  }

  async saveCitizenAccount(account: SyntheticCitizenAccount): Promise<void> {
    this.citizenAccounts.set(account.reviewerRunId, clone(account));
  }

  async listServiceRequests(reviewerRunId: string): Promise<SyntheticServiceRequest[]> {
    return [...this.serviceRequests.values()]
      .filter((request) => request.reviewerRunId === reviewerRunId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .map(clone);
  }

  async getServiceRequest(
    reviewerRunId: string,
    serviceRequestId: string,
  ): Promise<SyntheticServiceRequest | undefined> {
    const request = this.serviceRequests.get(serviceRequestId);
    return request?.reviewerRunId === reviewerRunId ? clone(request) : undefined;
  }

  async saveServiceRequest(request: SyntheticServiceRequest): Promise<void> {
    this.serviceRequests.set(request.serviceRequestId, clone(request));
  }

  async getSmsSession(phoneHash: string): Promise<SmsSession | undefined> {
    const session = [...this.sessions.values()].find(
      (candidate) => candidate.phoneHash === phoneHash,
    );
    return session ? clone(session) : undefined;
  }

  async getSmsSessionById(sessionId: string): Promise<SmsSession | undefined> {
    const session = this.sessions.get(sessionId);
    return session ? clone(session) : undefined;
  }

  async listSmsSessions(): Promise<SmsSession[]> {
    return [...this.sessions.values()].map(clone);
  }

  async saveSmsSession(session: SmsSession): Promise<void> {
    this.sessions.set(session.smsSessionId, clone(session));
  }

  async reserveIdempotencyResult(
    key: string,
    _operation: string,
    requestHash: string,
  ): Promise<IdempotencyReservation> {
    const stored = this.idempotency.get(key);
    if (!stored) {
      this.idempotency.set(key, { requestHash, status: "IN_PROGRESS" });
      return { state: "CLAIMED" };
    }
    if (stored.requestHash !== requestHash) {
      return { state: "MISMATCH" };
    }
    return stored.status === "COMPLETED"
      ? { state: "COMPLETED", response: clone(stored.response) }
      : { state: "IN_PROGRESS" };
  }

  async completeIdempotencyResult(
    key: string,
    requestHash: string,
    response: unknown,
  ): Promise<void> {
    this.idempotency.set(key, {
      requestHash,
      status: "COMPLETED",
      response: clone(response),
    });
  }

  async releaseIdempotencyResult(key: string, requestHash: string): Promise<void> {
    const stored = this.idempotency.get(key);
    if (stored?.requestHash === requestHash && stored.status === "IN_PROGRESS") {
      this.idempotency.delete(key);
    }
  }

  async health(): Promise<RepositoryHealth> {
    return {
      storage: "IN_MEMORY",
      ready: true,
      caseCount: this.cases.size,
      sessionCount: this.sessions.size,
      detail: "Local deterministic repository. Hosted deployment uses PostgreSQL via Hyperdrive.",
    };
  }
}
