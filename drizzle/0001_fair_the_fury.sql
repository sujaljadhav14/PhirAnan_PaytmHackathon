CREATE TABLE "merchant_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"shop_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "merchant_sessions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "merchant_sessions" ADD CONSTRAINT "merchant_sessions_shop_id_shops_id_fk" FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "merchant_sessions_token_uq" ON "merchant_sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "merchant_sessions_shop_idx" ON "merchant_sessions" USING btree ("shop_id");