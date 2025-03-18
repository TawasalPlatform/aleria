import { createLogger } from "@aleria/ws/logger";
import type { User } from "@aleria/ws/logger/types";

export const logger = createLogger("actions");
export const ulogger = (user?: User) => createLogger("actions", user);
