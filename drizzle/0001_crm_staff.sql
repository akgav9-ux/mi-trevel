ALTER TABLE "users" ADD COLUMN "agency_id" integer, ADD COLUMN "role" text DEFAULT 'customer' NOT NULL, ADD COLUMN "is_active" boolean DEFAULT true NOT NULL;
--> statement-breakpoint
CREATE TABLE "agencies" ("id" serial PRIMARY KEY NOT NULL,"name" text NOT NULL,"owner_user_id" integer NOT NULL,"created_at" timestamp DEFAULT now() NOT NULL);
--> statement-breakpoint
CREATE TABLE "staff_invitations" ("id" serial PRIMARY KEY NOT NULL,"agency_id" integer NOT NULL,"email" text NOT NULL,"role" text NOT NULL,"token_hash" text NOT NULL UNIQUE,"invited_by" integer NOT NULL,"expires_at" timestamp NOT NULL,"accepted_at" timestamp,"created_at" timestamp DEFAULT now() NOT NULL);
--> statement-breakpoint
CREATE TABLE "audit_logs" ("id" serial PRIMARY KEY NOT NULL,"agency_id" integer NOT NULL,"actor_user_id" integer NOT NULL,"action" text NOT NULL,"target_user_id" integer,"details" text DEFAULT '' NOT NULL,"created_at" timestamp DEFAULT now() NOT NULL);
--> statement-breakpoint
CREATE INDEX "users_agency_id_idx" ON "users" USING btree ("agency_id");
--> statement-breakpoint
CREATE INDEX "staff_invitations_agency_id_idx" ON "staff_invitations" USING btree ("agency_id");
--> statement-breakpoint
CREATE INDEX "audit_logs_agency_id_idx" ON "audit_logs" USING btree ("agency_id");