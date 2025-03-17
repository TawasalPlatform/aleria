import { headers } from "next/headers";

export const ip = async () => {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for");
};

export const userAgent = async () => {
  const h = await headers();
  return h.get("user-agent");
};
