import "@aleria/jobs/src/jobs";
import { sendOnboardingEmail } from "@aleria/jobs/src/send-onboarding-subscription-email";

import { Hono } from "hono";

const onboarding = new Hono();

onboarding.post("/send-email", async (c) => {
  const { email, source, me, isResent } = await c.req.json();

  const jobRun = await sendOnboardingEmail.invoke({
    email,
    source,
    me,
    isResent,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default onboarding;
