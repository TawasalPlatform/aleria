import { createLogger } from "@aleria/ws/logger";
import type { User } from "@aleria/ws/logger/types";

export const actionsLogger = (user?: User) => createLogger("actions", user);
