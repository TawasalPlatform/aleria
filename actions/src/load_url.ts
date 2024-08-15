import { createAction } from "@aleria/actions/src/utils/create";
import { chromium, devices } from "playwright-chromium";
import TurndownService from "turndown";

const turndownService = new TurndownService();
turndownService.remove("script");
turndownService.remove("img");
turndownService.remove("style");

function cleanup(input: string): string {
  return input.replaceAll(/\n\s+/g, "\n").replaceAll(/\n+/g, "\n");
}

export const load_url = createAction({
  name: "load_url",
  prompt: "Load page content by url",

  schema: {
    url: "full url",
  },

  action: async function (payload) {
    const { params, actionMessageId } = payload;

    try {
      const browser = await chromium.launch({
        executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      });

      const context = await browser.newContext({
        ...devices["Desktop Chrome"],
        locale: "us-US",
        timezoneId: "Asia/Dubai",
        geolocation: { longitude: 54.425095, latitude: 24.4292238 },
        permissions: ["geolocation"],
        colorScheme: "dark",
      });

      const page = await context.newPage();
      page.setExtraHTTPHeaders({
        "sec-ch-ua":
          '"Google Chrome";v="127", "Chromium";v="127", "Not.A/Brand";v="24"',
      });

      await page.goto(params.url);

      const title = await page.title();
      const description = await page.evaluate(
        () =>
          Array.from(document.getElementsByTagName("meta")).filter(
            ({ name }) => name === "description",
          )[0]?.content,
      );
      const content = (
        await page.evaluate(() => document.body.innerHTML)
      ).replaceAll("\n\n", "\n");

      await browser.close();

      const markdown = cleanup(turndownService.turndown(content));

      return { title, description, content: markdown };
    } catch (err) {
      console.debug("Error loading url: ", { err });

      return { error: "Error loading url" };
    } finally {
      const response = await fetch(
        `${process.env.JOBS_API_URL}/summarize-url`,
        {
          method: "POST",
          body: JSON.stringify({ messageId: actionMessageId }),
          headers: {
            Accept: "application/json",
          },
        },
      );
      console.debug("summarize load url result: ", response);
    }
  },
});
