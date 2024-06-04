import { db, logs } from "@aleria/db";
import os from "os";
import type { User } from "./types";

export const insert = async (
  log: {
    domain: string;
    message: string;
    extra: object;
  },
  user?: User,
) => {
  const values = {
    ...log,
    extra: {
      ...log.extra,
      ...otherExtra(user),
    },
    timestamp: new Date().toISOString(),
  };

  db.insert(logs).values(values).execute();

  return { success: true };
};

function otherExtra(user?: User) {
  return {
    env: {
      service: "web",
      machine: os.hostname(),
    },
    user,
  };
}
