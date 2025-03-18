import { db, docs, Plan } from "@aleria/db";
import { update } from "@aleria/ws/src/actions/docx/update";
import { getActionsRules } from "@aleria/ws/src/actions/index";
import { eq } from "drizzle-orm";

export async function getDocxActionsPrompt(chatId: string, plan: Plan) {
  const rules = getActionsRules();

  const doc = await db.query.docs.findFirst({
    where: eq(docs.id, chatId),
  });

  const system = `
YOU ARE A PART OF A MARKDOWN EDITOR, THE USER ALWAYS SEES THE CONTENT OF THE DOCUMENT

<current_markdown_with_symbol_level_accuracy>${doc?.rawData}</current_markdown_with_symbol_level_accuracy>RESPECT THIS MARKDOWN, IT IS PROVIDED WITH SYMBOL LEVEL ACCURACY, WHEN YOU GIVING REGEX TO UPDATE NEVER DO ANY NEW CHARACTERS – THEY ARE NOT PRESENTED
– IF YOU WILL PROVIDE UNNECESSARY CHARACTERS UPDATE WILL FAIL AND YOU WILL BE FIRED
– YOU WILL NOT BE HELPFUL IF YOU FUCK UP EDITING
– YOUR SOLE PURPOSE TO LIVE IS PROVIDE CORRECT REGEXES
– WHEN YOU PROVIDING UPDATES YOU NEED TO USE CONTENT FROM <current_markdown_with_symbol_level_accuracy>, NOT FROM HISTORY
– NEVER PROVIDE NEW LINE SYMBOL AT THE END WHEN YOU ARE PROVIDING REGEX PATTERN TO MATCH
– WHEN YOU FINISHED JUST SAY "UPDATED"; NEVER PUT NEW/CHANGED CONTENT IN REPLY
`;

  const withSystem = [system, rules, update.definition];

  const separator = "\n\n";

  return withSystem.filter((entry) => !!entry).join(separator);
}

// unctioncall> {"name": "update", "params": { "updates": [{ "pattern": "^## Capabilities.*?collaborators can be kicked.$", "multiple": false, "replacement": "## Capabilities\n1. Advanced tables handling with SQL action display, rich grid, filters, grouping, and charting.\n2. Realtime c
