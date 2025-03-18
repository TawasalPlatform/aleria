import { report } from "@aleria/db";
import { createLogger } from "@aleria/ws/logger";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";
import { chromium, devices } from "playwright-chromium";
import TurndownService from "turndown";

const turndownService = new TurndownService();
turndownService.remove("script");
turndownService.remove("img");
turndownService.remove("style");

const logger = createLogger("browser");
const app = new Hono();

function cleanup(input: string): string {
  return input.replaceAll(/\n\s+/g, "\n").replaceAll(/\n+/g, "\n");
}

app.use(honoLogger());

app.use(
  "*",
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.get("/", (c) => {
  return c.text("browser ok");
});

app.notFound((c) => {
  return c.text("not found", 404);
});

app.onError(async (err, c) => {
  logger.error("global error", err);
  await report(`browser crashed: ${err}\npath: ${c.req.url}`);
  return c.text("internal error", 500);
});

app.post("/", async (c) => {
  try {
    const { url } = await c.req.json<{ url: string }>();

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

    await page.goto(decodeURIComponent(url));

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

    return c.json({ title, description, content: markdown }, 200);
  } catch (error) {
    console.error(error);
    return c.json(
      { message: `failed to execute load_url: ${JSON.stringify(error)}` },
      500,
    );
  }
});

serve(
  {
    port: 4446,
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
  },
);
