import playwright from "playwright";
import TurndownService from "turndown";
import { getDefinition } from "./getExample";

const turndownService = new TurndownService();
turndownService.remove("script");

const pattern = /^[\s\S]*<body[^\>]*>([\s\S]*)<\/body>[\s\S]*$/gim;

export async function action({ url }: { url: string }) {
  const browser = await playwright.chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(url);

  const title = await page.title();
  const content = await page.content();
  await browser.close();

  const matches = pattern.exec(content);
  const material = matches?.[1] || content;

  try {
    const markdown = turndownService.turndown(material);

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
