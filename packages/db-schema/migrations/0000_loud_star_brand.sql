CREATE TABLE "ai_explanations" (
	"ai_explanation_id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"prompt_type" text NOT NULL,
	"input_hash" text NOT NULL,
	"output_redacted" jsonb NOT NULL,
	"model_label" text,
	"cited_claim_refs" text[] NOT NULL,
	"confidence" text NOT NULL,
	"review_required" boolean NOT NULL,
	"latency_ms" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "api_idempotency_keys" (
	"idempotency_key" text PRIMARY KEY NOT NULL,
	"operation" text NOT NULL,
	"case_id" text,
	"request_hash" text NOT NULL,
	"response_hash" text,
	"response_payload" jsonb,
	"status" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "case_failures" (
	"case_failure_id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"failure_id" text NOT NULL,
	"status" text NOT NULL,
	"confidence" text NOT NULL,
	"source_snapshot_id" text,
	"rule_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "case_tasks" (
	"task_id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"failure_id" text NOT NULL,
	"actor_id" text NOT NULL,
	"task_type" text NOT NULL,
	"title" text NOT NULL,
	"instruction" text NOT NULL,
	"why" text NOT NULL,
	"what_to_carry" text[] NOT NULL,
	"what_to_ask" text NOT NULL,
	"expected_next" text NOT NULL,
	"evidence_basis" text NOT NULL,
	"claim_refs" text[] NOT NULL,
	"not_allowed_copy" text NOT NULL,
	"status" text NOT NULL,
	"task_revision" integer DEFAULT 1 NOT NULL,
	"idempotency_key" text NOT NULL,
	"user_marked_at" timestamp with time zone,
	"adapter_applied_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "case_tasks_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "evidence_items" (
	"evidence_id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"data_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"evidence_type" text NOT NULL,
	"title" text NOT NULL,
	"file_name" text NOT NULL,
	"storage_uri" text,
	"content_hash" text NOT NULL,
	"redaction_status" text NOT NULL,
	"extraction_mode" text NOT NULL,
	"ai_readability_score" numeric,
	"extracted_fields" jsonb NOT NULL,
	"summary_redacted" text NOT NULL,
	"useful_for_failure_ids" text[] NOT NULL,
	"usefulness" text NOT NULL,
	"watermark" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "evidence_data_label_check" CHECK ("evidence_items"."data_label" = 'SYNTHETIC'),
	CONSTRAINT "evidence_not_blocked_check" CHECK ("evidence_items"."redaction_status" <> 'BLOCKED')
);
--> statement-breakpoint
CREATE TABLE "failure_catalog" (
	"failure_id" text PRIMARY KEY NOT NULL,
	"failure_name" text NOT NULL,
	"default_actor_id" text NOT NULL,
	"evidence_confidence" text NOT NULL,
	"canonical_source_file" text NOT NULL,
	"claim_refs" text[] NOT NULL,
	"allowed_for_deterministic_rule" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kisan_sahayak_cases" (
	"case_id" text PRIMARY KEY NOT NULL,
	"case_alias" text NOT NULL,
	"data_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"fixture_id" text NOT NULL,
	"current_case_state" text NOT NULL,
	"linked_pmk_record_id" text NOT NULL,
	"language_code" text NOT NULL,
	"disclosure_version" text NOT NULL,
	"disclosure_accepted_at" timestamp with time zone NOT NULL,
	"active_failure_ids" text[] NOT NULL,
	"resolved_failure_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"unresolved_issue_ids" text[] NOT NULL,
	"current_rule_version" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone,
	CONSTRAINT "kisan_sahayak_cases_case_alias_unique" UNIQUE("case_alias"),
	CONSTRAINT "ks_cases_data_label_check" CHECK ("kisan_sahayak_cases"."data_label" = 'SYNTHETIC')
);
--> statement-breakpoint
CREATE TABLE "mock_adapter_calls" (
	"adapter_call_id" text PRIMARY KEY NOT NULL,
	"case_id" text,
	"adapter_id" text NOT NULL,
	"adapter_label" text NOT NULL,
	"operation" text NOT NULL,
	"request_hash" text NOT NULL,
	"response_hash" text,
	"idempotency_key" text NOT NULL,
	"result_status" text NOT NULL,
	"error_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mock_adapter_calls_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "adapter_calls_label_check" CHECK ("mock_adapter_calls"."adapter_label" IN ('MOCKED', 'FUTURE_AUTHORIZED_PLACEHOLDER'))
);
--> statement-breakpoint
CREATE TABLE "pmk_installments" (
	"installment_id" text PRIMARY KEY NOT NULL,
	"pmk_record_id" text NOT NULL,
	"installment_period" text NOT NULL,
	"benefit_year" integer NOT NULL,
	"amount_inr" integer DEFAULT 2000 NOT NULL,
	"payment_status" text NOT NULL,
	"fto_status" text NOT NULL,
	"sanction_status" text NOT NULL,
	"mock_bank_return_reason" text,
	"credited_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pmk_installments_amount_check" CHECK ("pmk_installments"."amount_inr" = 2000)
);
--> statement-breakpoint
CREATE TABLE "pmk_status_snapshots" (
	"snapshot_id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"pmk_record_id" text NOT NULL,
	"snapshot_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"status_hash" text NOT NULL,
	"normalized_payload" jsonb NOT NULL,
	"redaction_status" text NOT NULL,
	"source_adapter_id" text NOT NULL,
	"captured_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pmk_snapshot_label_check" CHECK ("pmk_status_snapshots"."snapshot_label" = 'SYNTHETIC')
);
--> statement-breakpoint
CREATE TABLE "query_packets" (
	"packet_id" text NOT NULL,
	"case_id" text NOT NULL,
	"packet_label" text NOT NULL,
	"packet_version" integer DEFAULT 1 NOT NULL,
	"failure_ids" text[] NOT NULL,
	"evidence_hash" text NOT NULL,
	"packet_payload" jsonb NOT NULL,
	"requires_user_review" boolean DEFAULT true NOT NULL,
	"filed_status" text DEFAULT 'NOT_FILED_IN_PROTOTYPE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "query_packets_packet_id_packet_version_pk" PRIMARY KEY("packet_id","packet_version"),
	CONSTRAINT "query_packet_never_filed_check" CHECK ("query_packets"."filed_status" = 'NOT_FILED_IN_PROTOTYPE'),
	CONSTRAINT "query_packet_label_check" CHECK ("query_packets"."packet_label" LIKE '%SYNTHETIC%NOT FILED%')
);
--> statement-breakpoint
CREATE TABLE "rule_evaluations" (
	"rule_evaluation_id" text PRIMARY KEY NOT NULL,
	"case_id" text NOT NULL,
	"rule_version" text NOT NULL,
	"rule_id" text NOT NULL,
	"status_hash" text NOT NULL,
	"emitted_failure_ids" text[] NOT NULL,
	"emitted_event_types" text[] NOT NULL,
	"confidence" text NOT NULL,
	"claim_refs" text[] NOT NULL,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rule_evaluations_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "rule_versions" (
	"rule_version" text PRIMARY KEY NOT NULL,
	"source_freeze" text NOT NULL,
	"based_on_files" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sms_contacts" (
	"phone_hash" text PRIMARY KEY NOT NULL,
	"contact_label" text DEFAULT 'SYNTHETIC_SMS_CONTACT' NOT NULL,
	"language_code" text NOT NULL,
	"opt_in_status" text NOT NULL,
	"opt_in_source" text,
	"opt_in_at" timestamp with time zone,
	"opt_out_at" timestamp with time zone,
	"suppression_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sms_contact_label_check" CHECK ("sms_contacts"."contact_label" = 'SYNTHETIC_SMS_CONTACT')
);
--> statement-breakpoint
CREATE TABLE "sms_messages" (
	"sms_message_id" text PRIMARY KEY NOT NULL,
	"sms_session_id" text NOT NULL,
	"provider" text NOT NULL,
	"provider_message_id" text NOT NULL,
	"direction" text NOT NULL,
	"template_id" text,
	"rendered_body_hash" text NOT NULL,
	"segment_count" integer NOT NULL,
	"delivery_state" text NOT NULL,
	"parsed_intent" text,
	"safety_result" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sms_outbound_template_check" CHECK ("sms_messages"."direction" <> 'OUTBOUND' OR "sms_messages"."template_id" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "sms_sessions" (
	"sms_session_id" text PRIMARY KEY NOT NULL,
	"phone_hash" text NOT NULL,
	"case_id" text,
	"case_alias" text,
	"current_sms_state" text NOT NULL,
	"language_code" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"last_inbound_at" timestamp with time zone,
	"last_outbound_at" timestamp with time zone,
	"unknown_command_count" integer DEFAULT 0 NOT NULL,
	"rate_limit_bucket" text NOT NULL,
	"pending_task_id" text,
	"processed_provider_message_ids" text[] DEFAULT '{}'::text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sms_webhook_events" (
	"sms_webhook_event_id" text PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"provider_event_id" text NOT NULL,
	"provider_message_id" text,
	"event_type" text NOT NULL,
	"raw_payload_hash" text NOT NULL,
	"idempotency_status" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "source_claim_refs" (
	"claim_ref" text PRIMARY KEY NOT NULL,
	"claim_class" text NOT NULL,
	"confidence" text NOT NULL,
	"source_file" text NOT NULL,
	"implementation_consequence" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "synthetic_personas" (
	"persona_id" text PRIMARY KEY NOT NULL,
	"data_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"display_role" text NOT NULL,
	"language_code" text NOT NULL,
	"access_constraint" text,
	"synthetic_location_scope" text,
	"scenario_goal" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "synthetic_personas_data_label_check" CHECK ("synthetic_personas"."data_label" = 'SYNTHETIC')
);
--> statement-breakpoint
CREATE TABLE "synthetic_pmk_records" (
	"pmk_record_id" text PRIMARY KEY NOT NULL,
	"data_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"fixture_id" text NOT NULL,
	"fixture_version" text NOT NULL,
	"current_pmk_state" text NOT NULL,
	"state_code" text,
	"state_pilot" text,
	"pilot_warning" text,
	"registration_status" text NOT NULL,
	"state_verification_status" text NOT NULL,
	"land_seeding_status" text NOT NULL,
	"e_kyc_status" text NOT NULL,
	"aadhaar_bank_status" text NOT NULL,
	"physical_verification_status" text NOT NULL,
	"payment_status" text NOT NULL,
	"bank_account_status" text,
	"aadhaar_status" text,
	"exclusion_status" text,
	"user_visible_credit" text,
	"synthetic_persona_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "synthetic_pmk_data_label_check" CHECK ("synthetic_pmk_records"."data_label" = 'SYNTHETIC'),
	CONSTRAINT "synthetic_pmk_pilot_warning_check" CHECK ("synthetic_pmk_records"."state_pilot" IS DISTINCT FROM 'MH' OR "synthetic_pmk_records"."pilot_warning" = 'Maharashtra pilot only - do not generalize nationally.')
);
--> statement-breakpoint
CREATE TABLE "task_status_history" (
	"task_history_id" text PRIMARY KEY NOT NULL,
	"task_id" text NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"event_id" text NOT NULL,
	"changed_by_actor_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workflow_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"case_id" text,
	"event_type" text NOT NULL,
	"state_machine" text NOT NULL,
	"from_state" text,
	"to_state" text,
	"actor_id" text NOT NULL,
	"summary" text NOT NULL,
	"payload_hash" text NOT NULL,
	"payload_redacted" jsonb,
	"redaction_status" text NOT NULL,
	"evidence_refs" text[] NOT NULL,
	"confidence" text NOT NULL,
	"rule_version" text,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workflow_events_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
ALTER TABLE "ai_explanations" ADD CONSTRAINT "ai_explanations_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_idempotency_keys" ADD CONSTRAINT "api_idempotency_keys_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_failures" ADD CONSTRAINT "case_failures_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_failures" ADD CONSTRAINT "case_failures_failure_id_failure_catalog_failure_id_fk" FOREIGN KEY ("failure_id") REFERENCES "public"."failure_catalog"("failure_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_failures" ADD CONSTRAINT "case_failures_source_snapshot_id_pmk_status_snapshots_snapshot_id_fk" FOREIGN KEY ("source_snapshot_id") REFERENCES "public"."pmk_status_snapshots"("snapshot_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_tasks" ADD CONSTRAINT "case_tasks_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_tasks" ADD CONSTRAINT "case_tasks_failure_id_failure_catalog_failure_id_fk" FOREIGN KEY ("failure_id") REFERENCES "public"."failure_catalog"("failure_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_items" ADD CONSTRAINT "evidence_items_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kisan_sahayak_cases" ADD CONSTRAINT "kisan_sahayak_cases_linked_pmk_record_id_synthetic_pmk_records_pmk_record_id_fk" FOREIGN KEY ("linked_pmk_record_id") REFERENCES "public"."synthetic_pmk_records"("pmk_record_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kisan_sahayak_cases" ADD CONSTRAINT "kisan_sahayak_cases_current_rule_version_rule_versions_rule_version_fk" FOREIGN KEY ("current_rule_version") REFERENCES "public"."rule_versions"("rule_version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_adapter_calls" ADD CONSTRAINT "mock_adapter_calls_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pmk_installments" ADD CONSTRAINT "pmk_installments_pmk_record_id_synthetic_pmk_records_pmk_record_id_fk" FOREIGN KEY ("pmk_record_id") REFERENCES "public"."synthetic_pmk_records"("pmk_record_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pmk_status_snapshots" ADD CONSTRAINT "pmk_status_snapshots_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pmk_status_snapshots" ADD CONSTRAINT "pmk_status_snapshots_pmk_record_id_synthetic_pmk_records_pmk_record_id_fk" FOREIGN KEY ("pmk_record_id") REFERENCES "public"."synthetic_pmk_records"("pmk_record_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "query_packets" ADD CONSTRAINT "query_packets_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_evaluations" ADD CONSTRAINT "rule_evaluations_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_evaluations" ADD CONSTRAINT "rule_evaluations_rule_version_rule_versions_rule_version_fk" FOREIGN KEY ("rule_version") REFERENCES "public"."rule_versions"("rule_version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sms_messages" ADD CONSTRAINT "sms_messages_sms_session_id_sms_sessions_sms_session_id_fk" FOREIGN KEY ("sms_session_id") REFERENCES "public"."sms_sessions"("sms_session_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sms_sessions" ADD CONSTRAINT "sms_sessions_phone_hash_sms_contacts_phone_hash_fk" FOREIGN KEY ("phone_hash") REFERENCES "public"."sms_contacts"("phone_hash") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sms_sessions" ADD CONSTRAINT "sms_sessions_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "synthetic_pmk_records" ADD CONSTRAINT "synthetic_pmk_records_synthetic_persona_id_synthetic_personas_persona_id_fk" FOREIGN KEY ("synthetic_persona_id") REFERENCES "public"."synthetic_personas"("persona_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_status_history" ADD CONSTRAINT "task_status_history_task_id_case_tasks_task_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."case_tasks"("task_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_status_history" ADD CONSTRAINT "task_status_history_event_id_workflow_events_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."workflow_events"("event_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_events" ADD CONSTRAINT "workflow_events_case_id_kisan_sahayak_cases_case_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."kisan_sahayak_cases"("case_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_events" ADD CONSTRAINT "workflow_events_rule_version_rule_versions_rule_version_fk" FOREIGN KEY ("rule_version") REFERENCES "public"."rule_versions"("rule_version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_explanations_case_time_idx" ON "ai_explanations" USING btree ("case_id","created_at");--> statement-breakpoint
CREATE INDEX "ai_explanations_claims_idx" ON "ai_explanations" USING gin ("cited_claim_refs");--> statement-breakpoint
CREATE INDEX "api_idempotency_case_operation_idx" ON "api_idempotency_keys" USING btree ("case_id","operation");--> statement-breakpoint
CREATE INDEX "api_idempotency_expiry_idx" ON "api_idempotency_keys" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "case_failures_active_unique" ON "case_failures" USING btree ("case_id","failure_id") WHERE "case_failures"."status" = 'ACTIVE';--> statement-breakpoint
CREATE INDEX "case_failures_status_idx" ON "case_failures" USING btree ("failure_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "case_tasks_semantic_unique" ON "case_tasks" USING btree ("case_id","failure_id","actor_id","task_type","task_revision");--> statement-breakpoint
CREATE INDEX "case_tasks_case_status_idx" ON "case_tasks" USING btree ("case_id","status");--> statement-breakpoint
CREATE INDEX "case_tasks_actor_status_idx" ON "case_tasks" USING btree ("actor_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "evidence_case_hash_unique" ON "evidence_items" USING btree ("case_id","content_hash");--> statement-breakpoint
CREATE INDEX "evidence_case_type_idx" ON "evidence_items" USING btree ("case_id","evidence_type");--> statement-breakpoint
CREATE INDEX "ks_cases_state_updated_idx" ON "kisan_sahayak_cases" USING btree ("current_case_state","updated_at");--> statement-breakpoint
CREATE INDEX "ks_cases_active_failures_idx" ON "kisan_sahayak_cases" USING gin ("active_failure_ids");--> statement-breakpoint
CREATE INDEX "adapter_calls_adapter_time_idx" ON "mock_adapter_calls" USING btree ("adapter_id","created_at");--> statement-breakpoint
CREATE INDEX "adapter_calls_result_time_idx" ON "mock_adapter_calls" USING btree ("result_status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "pmk_installment_period_unique" ON "pmk_installments" USING btree ("pmk_record_id","benefit_year","installment_period");--> statement-breakpoint
CREATE UNIQUE INDEX "pmk_snapshot_case_hash_unique" ON "pmk_status_snapshots" USING btree ("case_id","status_hash");--> statement-breakpoint
CREATE INDEX "pmk_snapshot_record_time_idx" ON "pmk_status_snapshots" USING btree ("pmk_record_id","captured_at");--> statement-breakpoint
CREATE UNIQUE INDEX "query_packet_case_version_unique" ON "query_packets" USING btree ("case_id","packet_version");--> statement-breakpoint
CREATE UNIQUE INDEX "query_packet_evidence_version_unique" ON "query_packets" USING btree ("case_id","evidence_hash","packet_version");--> statement-breakpoint
CREATE INDEX "rule_evaluations_case_version_idx" ON "rule_evaluations" USING btree ("case_id","rule_version");--> statement-breakpoint
CREATE INDEX "rule_evaluations_failures_idx" ON "rule_evaluations" USING gin ("emitted_failure_ids");--> statement-breakpoint
CREATE UNIQUE INDEX "rule_versions_one_active" ON "rule_versions" USING btree ("is_active") WHERE "rule_versions"."is_active" = true;--> statement-breakpoint
CREATE INDEX "sms_contacts_opt_in_idx" ON "sms_contacts" USING btree ("opt_in_status");--> statement-breakpoint
CREATE UNIQUE INDEX "sms_message_provider_unique" ON "sms_messages" USING btree ("provider","provider_message_id","direction");--> statement-breakpoint
CREATE INDEX "sms_messages_session_time_idx" ON "sms_messages" USING btree ("sms_session_id","created_at");--> statement-breakpoint
CREATE INDEX "sms_messages_delivery_time_idx" ON "sms_messages" USING btree ("delivery_state","updated_at");--> statement-breakpoint
CREATE INDEX "sms_sessions_contact_state_idx" ON "sms_sessions" USING btree ("phone_hash","current_sms_state");--> statement-breakpoint
CREATE INDEX "sms_sessions_expiry_idx" ON "sms_sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sms_webhook_provider_event_unique" ON "sms_webhook_events" USING btree ("provider","provider_event_id");--> statement-breakpoint
CREATE INDEX "sms_webhook_message_time_idx" ON "sms_webhook_events" USING btree ("provider_message_id","received_at");--> statement-breakpoint
CREATE INDEX "source_claim_confidence_idx" ON "source_claim_refs" USING btree ("confidence","claim_class");--> statement-breakpoint
CREATE INDEX "synthetic_personas_language_idx" ON "synthetic_personas" USING btree ("language_code");--> statement-breakpoint
CREATE UNIQUE INDEX "synthetic_pmk_fixture_version_unique" ON "synthetic_pmk_records" USING btree ("fixture_id","fixture_version");--> statement-breakpoint
CREATE INDEX "synthetic_pmk_state_idx" ON "synthetic_pmk_records" USING btree ("current_pmk_state");--> statement-breakpoint
CREATE INDEX "task_history_task_time_idx" ON "task_status_history" USING btree ("task_id","created_at");--> statement-breakpoint
CREATE INDEX "workflow_events_case_time_idx" ON "workflow_events" USING btree ("case_id","created_at");--> statement-breakpoint
CREATE INDEX "workflow_events_type_time_idx" ON "workflow_events" USING btree ("event_type","created_at");--> statement-breakpoint
CREATE INDEX "workflow_events_machine_time_idx" ON "workflow_events" USING btree ("state_machine","created_at");--> statement-breakpoint
CREATE INDEX "workflow_events_evidence_idx" ON "workflow_events" USING gin ("evidence_refs");