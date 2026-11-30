CREATE TABLE "site_content" (
	"id" integer PRIMARY KEY,
	"content" jsonb NOT NULL,
	"revision" integer NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL
);
