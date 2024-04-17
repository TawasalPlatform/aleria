import { insert } from "./actions";

type Level = "debug" | "info" | "error" | "log";
const log = (
  domain: string,
  level: Level,
  message: string,
  args: object = {},
) => {
  console[level](`[${level}] ${domain}: ${message}`, args);

  insert({
    message,
    domain,
    extra: { level, args },
  });
};

export const createLogger = (domain: string) => {
  return {
    debug: (message: string, extra: object = {}) => {
      log(domain, "debug", message, extra);
    },
    info: (message: string, extra: object = {}) => {
      log(domain, "info", message, extra);
    },
    error: (message: string, extra: object = {}) => {
      log(domain, "error", message, extra);
    },
    log: (message: string, extra: object = {}) => {
      log(domain, "log", message, extra);
    },
  };
};

const logger = createLogger("aleria-web");

export default logger;
