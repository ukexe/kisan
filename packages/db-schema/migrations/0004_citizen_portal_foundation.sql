CREATE TABLE "synthetic_citizen_accounts" (
	"account_id" text PRIMARY KEY NOT NULL,
	"reviewer_run_id" text NOT NULL,
	"data_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"schema_version" text NOT NULL,
	"projection_version" integer DEFAULT 1 NOT NULL,
	"account_projection" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "synthetic_citizen_accounts_data_label_check" CHECK ("synthetic_citizen_accounts"."data_label" = 'SYNTHETIC'),
	CONSTRAINT "synthetic_citizen_accounts_id_check" CHECK ("synthetic_citizen_accounts"."account_id" LIKE 'SYNTH-CITIZEN-ACCOUNT-RUN-%'),
	CONSTRAINT "synthetic_citizen_accounts_run_check" CHECK ("synthetic_citizen_accounts"."reviewer_run_id" ~ '^[A-Z0-9]{12,16}$')
);
--> statement-breakpoint
CREATE TABLE "synthetic_service_requests" (
	"service_request_id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"reviewer_run_id" text NOT NULL,
	"data_label" text DEFAULT 'SYNTHETIC' NOT NULL,
	"schema_version" text NOT NULL,
	"projection_version" integer DEFAULT 1 NOT NULL,
	"request_type" text NOT NULL,
	"service_id" text NOT NULL,
	"status" text NOT NULL,
	"filing_status" text DEFAULT 'NOT_FILED_IN_PROTOTYPE' NOT NULL,
	"submission_channel" text DEFAULT 'SUBMITTED_TO_DEMO' NOT NULL,
	"idempotency_key" text NOT NULL,
	"request_projection" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "synthetic_service_requests_data_label_check" CHECK ("synthetic_service_requests"."data_label" = 'SYNTHETIC'),
	CONSTRAINT "synthetic_service_requests_id_check" CHECK ("synthetic_service_requests"."service_request_id" LIKE 'SYNTH-SERVICE-REQUEST-RUN-%'),
	CONSTRAINT "synthetic_service_requests_filing_check" CHECK ("synthetic_service_requests"."filing_status" = 'NOT_FILED_IN_PROTOTYPE'),
	CONSTRAINT "synthetic_service_requests_submission_check" CHECK ("synthetic_service_requests"."submission_channel" = 'SUBMITTED_TO_DEMO'),
	CONSTRAINT "synthetic_service_requests_run_check" CHECK ("synthetic_service_requests"."reviewer_run_id" ~ '^[A-Z0-9]{12,16}$')
);
--> statement-breakpoint
ALTER TABLE "synthetic_service_requests" ADD CONSTRAINT "synthetic_service_requests_account_id_synthetic_citizen_accounts_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."synthetic_citizen_accounts"("account_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "synthetic_citizen_accounts_run_unique" ON "synthetic_citizen_accounts" USING btree ("reviewer_run_id");--> statement-breakpoint
CREATE INDEX "synthetic_citizen_accounts_run_version_idx" ON "synthetic_citizen_accounts" USING btree ("reviewer_run_id","schema_version");--> statement-breakpoint
CREATE UNIQUE INDEX "synthetic_service_requests_run_idempotency_unique" ON "synthetic_service_requests" USING btree ("reviewer_run_id","idempotency_key");--> statement-breakpoint
CREATE INDEX "synthetic_service_requests_run_version_idx" ON "synthetic_service_requests" USING btree ("reviewer_run_id","schema_version");--> statement-breakpoint
CREATE INDEX "synthetic_service_requests_run_status_idx" ON "synthetic_service_requests" USING btree ("reviewer_run_id","status");--> statement-breakpoint
CREATE INDEX "synthetic_service_requests_account_idx" ON "synthetic_service_requests" USING btree ("account_id");