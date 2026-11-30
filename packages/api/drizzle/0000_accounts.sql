CREATE TABLE "email_links" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"purpose" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	CONSTRAINT "email_links_purpose" CHECK ("email_links"."purpose" in ('sign-in', 'sign-up'))
);
--> statement-breakpoint
CREATE TABLE "game_results" (
	"id" uuid PRIMARY KEY NOT NULL,
	"game_id" text NOT NULL,
	"variant" text DEFAULT '' NOT NULL,
	"source" text NOT NULL,
	"origin" text NOT NULL,
	"user_0" uuid,
	"user_1" uuid,
	"seat_1" text,
	"winner" smallint,
	"moves" integer NOT NULL,
	"finished_at" timestamp with time zone NOT NULL,
	CONSTRAINT "game_results_source" CHECK ("game_results"."source" in ('online', 'import')),
	CONSTRAINT "game_results_winner" CHECK ("game_results"."winner" is null or "game_results"."winner" in (0, 1))
);
--> statement-breakpoint
CREATE TABLE "passkeys" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"public_key" text NOT NULL,
	"counter" bigint NOT NULL,
	"transports" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"last_used_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"alias" text NOT NULL,
	"alias_key" text NOT NULL,
	"email" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "game_results" ADD CONSTRAINT "game_results_user_0_users_id_fk" FOREIGN KEY ("user_0") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_results" ADD CONSTRAINT "game_results_user_1_users_id_fk" FOREIGN KEY ("user_1") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "passkeys" ADD CONSTRAINT "passkeys_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "email_links_email" ON "email_links" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "game_results_origin" ON "game_results" USING btree ("source","origin");--> statement-breakpoint
CREATE INDEX "game_results_user_0" ON "game_results" USING btree ("user_0","finished_at");--> statement-breakpoint
CREATE INDEX "game_results_user_1" ON "game_results" USING btree ("user_1","finished_at");--> statement-breakpoint
CREATE INDEX "passkeys_user" ON "passkeys" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_alias_key" ON "users" USING btree ("alias_key");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email" ON "users" USING btree ("email");