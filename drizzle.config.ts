import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./packages/db-schema/src/index.ts",
  out: "./packages/db-schema/migrations",
  dbCredentials: {
    url:
      process.env.DATABASE_URL_DIRECT ??
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/kisan_sahayak",
  },
  strict: true,
  verbose: true,
});
