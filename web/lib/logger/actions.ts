"use server";

import { User } from "@aleria/db";
import { nanoid } from "nanoid";
import os from "os";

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
  } catch (e) {
    // console.error("[logger] Cannot insert log", log, e);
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
