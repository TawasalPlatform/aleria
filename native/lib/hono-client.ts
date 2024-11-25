import { authHeaders } from "@/lib/session";
import { type RoutesType } from "@aleria/ws/src/routes/index";
import { urls } from "./env";
const { hc } = require("hono/dist/client") as typeof import("hono/client");

export const api = () => {
  const apiURL = urls().api;

  console.log(`api url is ${apiURL}`);
  const client = hc<RoutesType>(`${apiURL}/`, {
    headers: authHeaders(),
  });

  return client;
};
