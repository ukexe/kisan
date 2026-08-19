DROP INDEX "case_tasks_semantic_unique";--> statement-breakpoint
DROP INDEX "query_packet_evidence_version_unique";--> statement-breakpoint
ALTER TABLE "case_tasks" ADD COLUMN "rule_version" text DEFAULT 'ks-rules-2026-08-18.v1' NOT NULL;--> statement-breakpoint
ALTER TABLE "query_packets" ADD COLUMN "packet_template_version" text DEFAULT 'v1' NOT NULL;--> statement-breakpoint
ALTER TABLE "query_packets" ADD COLUMN "rule_version" text DEFAULT 'ks-rules-2026-08-18.v1' NOT NULL;--> statement-breakpoint
ALTER TABLE "query_packets" ADD COLUMN "idempotency_key" text;--> statement-breakpoint
UPDATE "query_packets" SET "idempotency_key" = "case_id" || ':' || "evidence_hash" || ':v1:ks-rules-2026-08-18.v1' WHERE "idempotency_key" IS NULL;--> statement-breakpoint
ALTER TABLE "query_packets" ALTER COLUMN "idempotency_key" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "case_tasks" ADD CONSTRAINT "case_tasks_rule_version_rule_versions_rule_version_fk" FOREIGN KEY ("rule_version") REFERENCES "public"."rule_versions"("rule_version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "query_packets" ADD CONSTRAINT "query_packets_rule_version_rule_versions_rule_version_fk" FOREIGN KEY ("rule_version") REFERENCES "public"."rule_versions"("rule_version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_tasks" ALTER COLUMN "rule_version" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "query_packets" ALTER COLUMN "rule_version" DROP DEFAULT;--> statement-breakpoint
CREATE UNIQUE INDEX "case_tasks_semantic_unique" ON "case_tasks" USING btree ("case_id","failure_id","actor_id","task_type","rule_version") WHERE "case_tasks"."status" IN ('OPEN', 'IN_PROGRESS', 'MARKED_DONE_BY_USER', 'WAITING_OFFICIAL_PROCESSING');--> statement-breakpoint
CREATE UNIQUE INDEX "query_packet_evidence_version_unique" ON "query_packets" USING btree ("case_id","evidence_hash","packet_template_version","rule_version");--> statement-breakpoint
ALTER TABLE "query_packets" ADD CONSTRAINT "query_packets_idempotency_key_unique" UNIQUE("idempotency_key");