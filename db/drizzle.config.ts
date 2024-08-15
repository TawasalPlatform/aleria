import { defineConfig } from "drizzle-kit";

import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

export default defineConfig({
  schema: "./schema/*",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DB_URL!,
  },
});
