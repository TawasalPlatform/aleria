import { createLogger } from "@aleria/ws/logger";
import type { User } from "@aleria/ws/logger/types";

export const wsLogger = (user?: User) => createLogger("ws", user);
export const apiLogger = (user?: User) => createLogger("api", user);

export type Logger = {
  debug: (message: string, extra?: object) => string;
  warn: (message: string, extra?: object) => string;
  info: (message: string, extra?: object) => string;
  error: (message: string, extra?: object) => string;
  log: (message: string, extra?: object) => string;
};
