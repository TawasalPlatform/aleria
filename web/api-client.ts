import { type RoutesType } from "@aleria/ws/src/routes/index";

import { hc } from "hono/client";

export const api = hc<RoutesType>(process.env.WS_API_URL!);
