"use server";

import { auth } from "@/auth";
import { db, logs } from "@aleria/drizzle";
import { headers } from "next/headers";
import os from "os";

export const insert = async (log: {
  domain: string;
  message: string;
  extra: object;
}) => {
  db.insert(logs)
    .values({
      ...log,
      extra: {
        ...log.extra,
        ...(await otherExtra()),
      },
      timestamp: new Date().toISOString(),
    })
    .execute();
  return { success: true };
};

async function otherExtra() {
  const u = (await auth())?.user;
  const h = headers();
  return {
    remote_ip: h.get("x-real-ip") ?? h.get("x-forwarded-for") ?? "",
    env: {
      service: "web",
      machine: os.hostname(),
    },
    user: { email: u?.email, id: u?.id },
  };
}
