import { generateChart } from "@/src/actions/chart/action";
import { Hono } from "hono";

export const chart = new Hono();

chart.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await generateChart(actionParams);
  console.error("error generating chart: ", { result });

  return c.json({ result: "ok", data: result });
});
