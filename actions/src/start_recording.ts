import { createAction } from "@aleria/actions/src/utils/create";

type Result = {
  ok?: boolean;
};

export const start_recording = createAction<void, Result>({
  name: "start_recording",
  prompt:
    "Use this function to start recording meeting. Do not use unless you are asked to",

  action: async function () {
    return { ok: true };
  },
});
