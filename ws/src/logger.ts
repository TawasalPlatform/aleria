import { createLogger } from "@aleria/ws/logger";
import type { User } from "@aleria/ws/logger/types";

export const wsLogger = (user?: User) => createLogger("ws", user);
export const apiLogger = (user?: User) => createLogger("api", user);

export type Logger = {
  debug: (message: string, extra?: object) => void;
  warn: (message: string, extra?: object) => void;
  info: (message: string, extra?: object) => void;
  error: (message: string, extra?: object) => void;
  log: (message: string, extra?: object) => void;
};
