import { sendEvent } from "@aleria/jobs/src/lib/event";
import { chromium } from "playwright-chromium";
import TurndownService from "turndown";
import { getDefinition } from "../../utils/getExample";

const turndownService = new TurndownService();
turndownService.remove("script");

const pattern = /^[\s\S]*<body[^\>]*>([\s\S]*)<\/body>[\s\S]*$/gim;

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params: { url: string };
  requestId: string;
  agentId?: string | null;
};

export async function loadUrl(payload: Payload) {
  const { params, agentId, userId, actionMessageId, model, name, requestId } =
    payload;

  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(params.url);

  const title = await page.title();
  const content = await page.content();
  await browser.close();

  const matches = pattern.exec(content);
  const material = matches?.[1] || content;

  try {
    const markdown = turndownService.turndown(material);

    //FIXME just respond with action result in route and consume it in ws/src/socket/messages/send.ts:178
    await sendEvent(
      {
        event: "action_fulfilled",
        user_id: userId,
        payload: {
          agentId,
          result: { title, content: markdown },
          model,
          name,
          actionMessageId,
          params,
          requestId,
          user_id: userId,
        },
      },
      "user",
    );

    return { title, content: markdown };
  } catch (e) {
    return { error: true, message: String(e) };
  }
}

const schema = {
  function_name: "load_url",
  params: {
    url: "full url",
  },
};

export const prompt = getDefinition("Load page content by url", schema);
