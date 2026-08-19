DROP INDEX "synthetic_pmk_fixture_version_unique";--> statement-breakpoint
CREATE INDEX "synthetic_pmk_fixture_version_idx" ON "synthetic_pmk_records" USING btree ("fixture_id","fixture_version");