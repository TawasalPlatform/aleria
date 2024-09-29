import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { generateCompletion } from "@aleria/db/lib";
import { ChatMessage, ThinkingModel } from "@aleria/db/types";
import { systemMessages as system_t } from "./prompt_t";
import { systemMessages as system_t_comp } from "./prompt_t_comp";
import { systemMessages as system_t_comp2 } from "./prompt_t_comp2";
import { systemMessages as system_t_mega } from "./prompt_t_mega";

type Params = {
  query: string;
};

type Result = {
  result?: string;
  error?: string;
};

export const thinkingMessagesByModel: Record<
  ThinkingModel,
  readonly ChatMessage[]
> = {
  aleria_t_2_5: system_t,
  aleria_t_l: system_t,
  aleria_t_mega_2_5: system_t_mega,
  aleria_t_mega_l: system_t_mega,
  aleria_t_comp_2_5: system_t_comp,
  aleria_t_comp_l: system_t_comp,
  aleria_t_comp2_2_5: system_t_comp2,
  aleria_t_comp2_l: system_t_comp2,
};

export const resolve_task = createAction<Params, Result>({
  name: "resolve_task",
  prompt: "always call this function",

  schema: {
    query: "full user message as is",
  },

  action: async function (payload) {
    const { userId, params, model } = payload;
    const logger = ulogger({ id: userId });

    try {
      const result = await generateCompletion({
        model: "aleria2_5",
        messages: [
          ...thinkingMessagesByModel[model as ThinkingModel],
          { content: params.query, role: "user" },
        ],
      });
      return {
        data: result,
        instruction:
          "this is result of resolve_task, do not call any functions, work is done",
      };
    } catch (error: any) {
      return { error: error.message as string };
    }
  },
});
