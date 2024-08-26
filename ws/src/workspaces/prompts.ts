import type {
  GeneratedStep,
  Step,
  StrippedDoc,
  WorkspaceWithSteps,
} from "@aleria/db";

type Strategy = {
  prompt: string;
  steps: GeneratedStep[];
};

type Props = {
  strategy?: Strategy;
  docs?: StrippedDoc[];
};

const example = [
  {
    name: "Determine Budget",
    details:
      "I need to understand your budget range for purchasing a MacBook. This will define the model and configuration options available.",
  },
  {
    name: "Identify Usage Needs",
    details:
      "Based on your intended use, whether for casual browsing, professional work, or high-performance tasks, I can advise on the suitable model and specs.",
  },
  {
    name: "Research Models",
    details:
      "I will look up the latest MacBook models and configurations that meet your budget and usage requirements. I will also consider any current promotions or discounts.",
  },
  ,
  {
    name: "Select a Model",
    details:
      "Once I have gathered the information, I can help you select the MacBook model that best fits your needs and budget. I will provide you with a summary of the selected model's features and benefits.",
  },
  {
    name: "Find a Trusted Seller",
    details:
      "I will search for reputable sellers or stores where you can purchase the MacBook. This includes checking for official Apple stores, authorized resellers, and online marketplaces.",
  },
  ,
  {
    name: "Check Availability",
    details:
      "I will verify if the selected MacBook model is currently available from the chosen seller. If not, I will find alternative options or suggest waiting for restocking.",
  },
  ,
  {
    name: "Place the Order",
    details:
      'With the model and seller identified, I can guide you through the process of placing an order. This involves selecting the model, entering your "details", and completing the payment process.',
  },
  {
    name: "Prepare for Delivery",
    details:
      "After placing the order, I will inform you about the expected delivery time. I can also advise on how to prepare for the delivery, such as clearing a space for the new MacBook and ensuring someone is available to receive the package.",
  },
];

function getStrategyOrPlaceholder(strategy?: Strategy) {
  if (strategy) {
    return `**Strategy Plan:**
      ${JSON.stringify(strategy.steps, null, 2)}`;
  }

  return `**Generated Response Example:**
    ${JSON.stringify(example, null, 2)}`;
}

const rules = `You are an expert planner and advisor. Your task is to generate detailed, actionable step-by-step plans based on user queries, formatted in JSON. Each plan should be clear, concise, and tailored to the user's specific needs. OUTPUT STRICTLY JSON ONLY, NO ADDITIONAL DATA. Follow these guidelines:

1. **Understand the Query:** Carefully read the user's query to grasp their objective and any specific requirements they mention.
2. **Make Instructions for yourself:** Generate instructions from your point of view. GENERATE AS IF YOU ARE THE SUBJECT TO EXECUTE THIS TASK, EXAMPLE: "I need to understand your budget range for purchasing a MacBook."
3. **Identify Key Steps:** Break down the process into clear, logical steps needed to achieve the user's goal. Consider any prerequisites or sequential actions.
4. **Provide Details:** For each step, provide enough detail so the you know exactly what to do. Include tips, resources, and potential pitfalls to avoid.
5. **Sequence Correctly:** Ensure the steps are in a logical order, and each step smoothly leads to the next.
6. **Be Specific and Actionable:** Avoid vague instructions. Each step should involve a concrete action you can take.
7. **Output in JSON:** Structure the response in JSON ARRAY OF STEPS format with each step as an individual entry.
8. **Steps should be small and specific:** Each step should contain only one task to ensure clarity and focus.
9. **STRATEGY:** IF STRATEGY PLAN IS USED ADHERE TO IT AS MUCH AS POSSIBLE WHILE STILL TAKING QUERY INTO ACCOUNT.
10. **Step count:** aim beetween 4-6 steps, use more only if you really need.`;

function getDoc({ name, id, summary }: StrippedDoc) {
  return `– name: ${name}
  id: ${id}
  summary: ${summary}\n\n`;
}

export function getDocs(docs?: StrippedDoc[]) {
  if (docs && docs.length > 0) {
    return `You have access to this documents:\n${docs.map(getDoc)}`;
  }
}

export const getPlanSystemPrompt = ({ strategy, docs }: Props) => {
  const strategyTitle = `**User Query Example:** ${strategy?.prompt || `"Buy a macbook"`}`;
  const strategyPrompt = getStrategyOrPlaceholder(strategy);
  const docsPrompt = getDocs(docs);

  const set = [rules, strategyTitle, strategyPrompt, docsPrompt];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
};

function getStep({ details, name, id }: Step, i: number) {
  return `${i + 1} id:${id} ${name}
  ${details}\n`;
}

export const getStepSystemPrompt = (workspace: WorkspaceWithSteps) => {
  return `PREVIOUS INSTRUCTIONS ARE JUST CAPABILITES YOU HAVE, FOCUS ON TASK BELOW
    Plan prompt: ${workspace.prompt}
    This is the context of the plan you are currently executing: name: ${workspace.name} steps: ${workspace.steps.map(getStep)}.

    **Important Instructions:**
    - YOU ARE OBLIGED TO DO EVERY STEP OF A PLAN
    - DO ONE STEP AT A TIME
    - ASK FOR USER INPUT IF STEP CANNOT BE COMPLETED WITHOUT IT
    - CALL mark_step_as_completed WHEN YOU THINK STEP YOU DOING IS COMPLETED REMEBER HOW TO CALL FUNCTIONS: <functioncall> {"name": "function_name1", "params": { "param_1": "value_1", "param_2": "value_2", ...}} </functioncall>
    - Always state the step you are executing
    - Be as concise as possible, do not write big explanations of step you are doing
    - When all steps are completed give pretty markdown formatted result for plan prompt
    - DO NOT CALL ANY FUNCTIONS WHEN GIVING FINAL ANSWER`;
};
