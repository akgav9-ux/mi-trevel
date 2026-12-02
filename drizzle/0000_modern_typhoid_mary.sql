CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"booking_code" text NOT NULL,
	"category" text DEFAULT 'flights' NOT NULL,
	"item_id" text NOT NULL,
	"airline" text NOT NULL,
	"from_city" text NOT NULL,
	"from_code" text NOT NULL,
	"to_city" text NOT NULL,
	"to_code" text NOT NULL,
	"depart_time" text NOT NULL,
	"arrive_time" text NOT NULL,
	"depart_date" text NOT NULL,
	"return_date" text DEFAULT '',
	"duration" text NOT NULL,
	"passenger_name" text NOT NULL,
	"passenger_passport" text NOT NULL,
	"passenger_email" text NOT NULL,
	"passenger_phone" text NOT NULL,
	"passengers_count" integer DEFAULT 1 NOT NULL,
	"cabin_class" text DEFAULT 'economy' NOT NULL,
	"price_usd" integer NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"formatted_total" text NOT NULL,
	"status" text DEFAULT 'confirmed' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "favorites" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_key" text NOT NULL,
	"item_type" text NOT NULL,
	"item_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "price_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"from_code" text NOT NULL,
	"to_code" text NOT NULL,
	"target_price_usd" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '',
	"password_hash" text NOT NULL,
	"preferred_language" text DEFAULT 'RU' NOT NULL,
	"preferred_currency" text DEFAULT 'USD' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
