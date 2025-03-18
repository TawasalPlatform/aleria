import { Update } from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";

const executeUpdate = (content: string, updates: Update[]): string => {
  let modified = content;

  for (const update of updates) {
    const flags = update.multiple ? "g" : "";
    try {
      console.log("before", content);

      modified = modified.replace(
        new RegExp(update.pattern, flags),
        update.replacement,
      );

      console.log("after", modified);
    } catch (error) {
      console.error(`Invalid regex pattern: ${update.pattern}`, error);
    }
  }

  return modified;
};

export const update = createAction<{ updates: Update[] }, string>({
  name: "update",
  prompt: "Modify markdown content using regex patterns and replacements",

  schema: {
    updates: [
      {
        pattern: "regex pattern to match",
        multiple: "boolean? (replace all matches)",
        replacement: "markdown content to insert",
      },
    ],
  },

  action: async ({ params, chatId }) => {
    return {
      result: "done",
      instructions: "say it is updated",
    };
  },
});
