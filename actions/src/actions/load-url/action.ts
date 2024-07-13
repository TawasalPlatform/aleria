import { chromium } from "playwright-chromium";
import TurndownService from "turndown";
import { getDefinition } from "../../utils/getExample";

const turndownService = new TurndownService();
turndownService.remove("script");

const pattern = /^[\s\S]*<body[^\>]*>([\s\S]*)<\/body>[\s\S]*$/gim;

type Payload = {
  userId: string;
  params: { url: string };
};

export async function loadUrl(payload: Payload) {
  const { params } = payload;

  try {
    const browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(params.url);

    const title = await page.title();
    const description = await page.evaluate(
      () =>
        Array.from(document.getElementsByTagName("meta")).filter(
          ({ name }) => name === "description",
        )[0]?.content,
    );
    const bodyText = await page.evaluate(() => document.body.innerText);
    const content = bodyText;

    await browser.close();

    const matches = pattern.exec(content);
    const material = matches?.[1] || content;

    const markdown = turndownService.turndown(material);

    return { title, description, content: markdown };
  } catch (err) {
    console.debug("Error loading url: ", { err });

    return { error: "Error loading url" };
  }
}

const schema = {
  function_name: "load_url",
  params: {
    url: "full url",
  },
};

export const prompt = getDefinition("Load page content by url", schema);
