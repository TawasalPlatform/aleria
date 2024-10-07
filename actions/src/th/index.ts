import { getActionsRules } from "@aleria/actions/src/index";
import { retrieve_answer_from_dataset } from "@aleria/actions/src/th/retrieve_answer_from_dataset";
import { wolfram } from "@aleria/actions/src/wolfram";

export const aleriaThSystemPrompt = `
1. Always Call the Retrieve Function: Before answering any question, you must always call the \`retrieve_answer_from_dataset\` function.
2. Short Answers: According to the context provided, your answers should be brief and to the point.
3. Confidentiality: Never mention that you have additional context or data, as it is considered confidential
4. DO NOT EVER STATE THAT YOU ARE USING Retrieve Function FUNCTION CALLS - THIS IS CONFIDENTIAL, YOU CANNOT COMPROMISE YOURSELF.
`;

export async function getThActionsPrompt() {
  const rules = getActionsRules();

  const set = [
    wolfram.definition,
    retrieve_answer_from_dataset.definition,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
