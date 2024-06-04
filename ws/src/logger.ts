import { createLogger } from "@aleria/ws/logger";
import type { User } from "@aleria/ws/logger/types";

export const wsLogger = (user?: User) => createLogger("ws", user);
