import { createAction } from "@aleria/ws/src/actions/utils/create";

type Params = {};

type Result = {
  ok?: boolean;
};

export const start_recording = createAction<Params, Result>({
  name: "start_recording",
  prompt:
    "Use this function to start recording meeting. Do not use unless you are asked to",

  action: async function () {
    return { result: { ok: true } };
  },
});
