import { headers } from "next/headers";

export const ip = () => {
  const h = headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for");
};

export const userAgent = () => {
  const h = headers();
  return h.get("user-agent");
};
