import invoke from "@aleria/jobs/src/invoke";
import { createAction } from "@aleria/ws/src/actions/utils/create";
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

export const load_url = createAction<Params, Result>({
  name: "load_url",
  prompt: "Load page content by url",

  schema: {
    url: "full url",
  },

  action: async function (payload) {
    const { params, actionMessageId } = payload;

    try {
      const result = await fetch(`${process.env.ACTIONS_URL}`, {
        method: "POST",
        body: JSON.stringify({ url: params.url }),
      });

      const json = (await result.json()) as {
        title: string;
        description: string;
        content: string;
      };

      return { result: { ...json } };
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
