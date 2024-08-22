import { invokableJobs } from "@aleria/jobs/src/invoke";
import "@aleria/jobs/src/jobs";
import "dotenv/config";
import { Hono } from "hono";

const generic = new Hono();

generic.post("/:jobName", async (c) => {
  const jobName = c.req.param("jobName") as keyof typeof invokableJobs;
  const job = invokableJobs[jobName] as {
    invoke: (key: any, payload?: any) => Promise<any>;
  };

  const { cacheKey, payload } = await c.req.json();

  const run = await (cacheKey
    ? job.invoke(cacheKey, payload)
    : job.invoke(payload));

  return c.json({ result: "ok", data: run });
});

export default generic;
