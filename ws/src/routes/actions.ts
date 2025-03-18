import actionList, { Action } from "@aleria/ws/src/actions";
import { Hono } from "hono";

export const actions = new Hono().post("/:action", async (c) => {
  const body = await c.req.json();
  const { action } = c.req.param();

  if (action in actionList) {
    try {
      const response = await actionList[action as Action].run(body);

      console.debug(`get /${action} response: `, response);

      return c.json(response);
    } catch (err) {
      console.error(`error performing ${action} request: `, { err });

      return c.json({ error: `error performing ${action} request`, err });
    }
  } else {
    console.error(`action ${action} does not exist`);

    return c.json({ error: `action ${action} doesn't exist` }, 400);
  }
});
