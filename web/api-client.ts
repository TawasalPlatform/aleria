import { type RoutesType } from "@aleria/ws/src/routes/index";

import { hc } from "hono/client";
import { cookies } from "next/headers";

export const api = () => {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value ?? null;

  const client = hc<RoutesType>(process.env.WS_API_URL!, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return client;
};

export const etisalatApi = () => {
  const client = hc<RoutesType>(process.env.WS_API_URL!, {
    headers: { Authorization: `${process.env.ETISALAT_API_KEY}` },
  });

  return client;
};
