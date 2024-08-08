import type { User } from "@aleria/db";
import "hono";

declare module "hono" {
  interface ContextVariableMap {
    user: User;
  }
}
