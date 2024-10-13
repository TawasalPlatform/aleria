import { createAction } from "@aleria/actions/src/utils/create";

type Params = {};

type Result = {
  datetime: string;
};

export const get_current_precise_time = createAction<Params, Result>({
  name: "get_current_precise_time",
  prompt: `get current precise time with timezone. use separately from other actions. never use with multiple function calls at once.`,

  action: async function (payload) {
    return {
      datetime: new Intl.DateTimeFormat("en-GB", {
        dateStyle: "full",
        timeStyle: "long",
      }).format(Date.now()),
    };
  },
});
