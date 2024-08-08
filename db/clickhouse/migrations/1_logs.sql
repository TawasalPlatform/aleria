SET allow_experimental_object_type = 1;

CREATE TABLE IF NOT EXISTS "logs" (
	"id" TEXT PRIMARY KEY,
	"timestamp" TIMESTAMP,
	"message" TEXT,
	"domain" TEXT,
	"extra" JSON
);