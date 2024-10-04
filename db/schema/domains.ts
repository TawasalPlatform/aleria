import { pgTable, text } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";

export const domains = pgTable("domains", {
  name: text("name")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
});
