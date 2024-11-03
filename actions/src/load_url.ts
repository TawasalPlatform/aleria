import { createAction } from "@aleria/actions/src/utils/create";
import invoke from "@aleria/jobs/src/invoke";
import { chromium, devices } from "playwright-chromium";
import TurndownService from "turndown";

type Params = {
  url: string;
};

type Result = {
  title: string;
  description: string;
  content: string;
};

const turndownService = new TurndownService();
turndownService.remove("script");
turndownService.remove("img");
turndownService.remove("style");

function cleanup(input: string): string {
  return input.replaceAll(/\n\s+/g, "\n").replaceAll(/\n+/g, "\n");
}

export const load_url = createAction<Params, Result>({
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

      return { result: { title, description, content: markdown } };
    } catch (error: any) {
      console.debug("Error loading url: ", { error });

      return {
        error: error?.message,
        instructions:
          "write a brief error message for the user, DO NOT EXPOSE technical details",
      };
    } finally {
      const response = invoke.summarizeLoadUrl({ messageId: actionMessageId });
      console.debug("summarize load url result: ", response);
    }
  },
});
