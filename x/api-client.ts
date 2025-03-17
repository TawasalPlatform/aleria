import { type RoutesType } from "@aleria/api/src/routes/index";

import { hc } from "hono/client";
import { cookies } from "next/headers";

const initApi = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value ?? null;

  const client = hc<RoutesType>(process.env.WS_API_URL!, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return client;
};

export default initApi;
