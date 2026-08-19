import { PostgresKisanSahayakRepository } from "../apps/api/src/postgres-repository";
import { KisanSahayakService } from "../apps/api/src/service";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is required. Copy .env.example to .env or use a managed Postgres URL.",
  );
}

const repository = new PostgresKisanSahayakRepository(connectionString);
const service = new KisanSahayakService(repository);
const cases = await service.resetDemo();
const health = await repository.health();

console.log(
  JSON.stringify({
    seeded: cases.length,
    storage: health.storage,
    ready: health.ready,
    syntheticOnly: true,
  }),
);
