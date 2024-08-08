import { client as clickhouse } from "@aleria/actions/src/utils/clickhouse";
import { nanoid } from "nanoid";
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
  try {
    const values = {
      id: nanoid(),
      ...log,
      extra: {
        ...log.extra,
        ...otherExtra(user),
      },
      timestamp: Math.floor(Date.now() / 1000),
    };

    await clickhouse.insert({
      table: "logs",
      values: values,
      format: "JSON",
    });
  } catch (e) {
    console.error("[logger] Cannot insert log", log, e);
  }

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
