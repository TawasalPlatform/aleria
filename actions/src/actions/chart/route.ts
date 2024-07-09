import { generateChart } from "@/src/actions/chart/action";
import { Hono } from "hono";

export const chart = new Hono();

chart.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await generateChart(actionParams);
  } catch (err) {
    console.error("error generating chart: ", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});
