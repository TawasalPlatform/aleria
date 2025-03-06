import "@aleria/jobs/src/jobs";
import { completeWorkflow } from "../complete-workflow";

import { Hono } from "hono";

const complete_workflow = new Hono();

complete_workflow.post("/", async (c) => {
  const { chatId, userId } = await c.req.json();

  const jobRun = await completeWorkflow.invoke({
    chatId,
    userId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default complete_workflow;
