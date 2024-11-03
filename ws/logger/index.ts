// import { insert } from "./actions";
// ep: i deleted this shit because im tired of this fuckery
import type { Level, User } from "./types";

const log = (
  domain: string,
  level: Level,
  message: string,
  args: object = {},
  user?: User,
) => {
  console[level](`[${domain}] [${level}]: ${message}`, args);

  // insert(
  //   {
  //     message,
  //     domain,
  //     extra: { level, args },
  //   },
  //   user,
  // );
};

export const createLogger = (domain: string, user?: User) => {
  return {
    debug: (message: string, extra: object = {}) => {
      log(domain, "debug", message, extra, user);
    },
    warn: (message: string, extra: object = {}) => {
      log(domain, "warn", message, extra, user);
    },
    info: (message: string, extra: object = {}) => {
      log(domain, "info", message, extra, user);
    },
    error: (message: string, extra: object = {}) => {
      log(domain, "error", message, extra, user);
    },
    log: (message: string, extra: object = {}) => {
      log(domain, "log", message, extra, user);
    },
  };
};
