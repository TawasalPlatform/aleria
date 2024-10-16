import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getSystemPrompt } from "@aleria/actions/src/system";
import { ChatMessage, generateCompletion } from "@aleria/db";
import { extractActionCalls } from "@aleria/ws/src/lib/extracts";
import { Hono } from "hono";
import { Logger, wsLogger } from "../logger";

const chat = new Hono();

chat.post("/", async (c) => {
  const ulogger = wsLogger({ email: "tester", id: "123123" }) as Logger;

  const { content } = await c.req.json<{
    content: string;
  }>();

  const messages: ChatMessage[] = [
    { role: "system", content: getSystemPrompt() },
    { role: "system", content: await getActionsSystemPrompt() },
    { role: "user", content },
  ];

  const completion = await generateCompletion({
    messages,
    model: "qwen2_5",
  });

  async function actionCalls(completion: string) {
    try {
      const calls = extractActionCalls(completion, ulogger);

      if (!calls?.length) {
        ulogger.debug("no actions requested, finishing");
        return c.json({ result: completion });
      }

      ulogger.debug("detected action calls, executing", { calls });

      await Promise.all(
        calls.map(async ({ name, params }) => {
          messages.push({
            content: JSON.stringify({
              params,
            }),
            role: "tool",
          });

          ulogger.debug(`requested action ${name} with params`, params);

          try {
            const result = await fetch(`${process.env.ACTIONS_URL}/${name}`, {
              method: "post",
              body: JSON.stringify({
                params,
                chatId: "plumbus",
                model: "qwen2_5",
              }),
              headers: {
                Accept: "application/json",
              },
            });

            const json = await result.json();
            ulogger.debug("action call result: ", { json });

            messages.push({
              content: JSON.stringify({
                params,
                result: json.data,
                // requestId: responseMessageId,
              }),
              role: "tool",
            });
          } catch (e) {
            ulogger.error("error occured sending action result", { e });
            throw e; // Re-throw the error
          }
        }),
      );

      ulogger.debug("executed actions", { calls });

      const completionAfterActions = await generateCompletion({
        messages,
        model: "qwen2_5",
      });

      if (completionAfterActions) {
        return await actionCalls(completionAfterActions);
      }
    } catch (error) {
      ulogger.error("error trying to extract action params", { error });
    }
  }

  if (completion) {
    return await actionCalls(completion);
  }
});

export default chat;
