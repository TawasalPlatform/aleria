import {
  ActionNames,
  ActionParams,
  ChatMessage,
  db,
  Edge,
  edges,
  messages as messagesSchema,
  Node,
  nodes,
  Run,
  runs,
} from "@aleria/db";

import { and, asc, eq } from "drizzle-orm";

import { getSystemPrompt } from "@aleria/ws/src/actions/system";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import { io } from "@aleria/ws/src/index";

import { nanoid, ServerToClientEvents, upsertMessage } from "@aleria/db";
import { extractActionCalls } from "@aleria/ws/src/lib/extracts";
import { generateReport } from "./jobs/report";

import { actionsDef } from "@aleria/db/x";
import { inArray, or } from "drizzle-orm";

// Yandex interview type bs
export async function findNodesAndEdges(startingNodeId: string) {
  // track checked nodes and queue to check neighbors
  const queue = [startingNodeId];
  const visited = new Set<string>();
  visited.add(startingNodeId);

  // find connected nodes
  while (queue.length > 0) {
    const currentNode = queue.shift()!;

    // get edges where current node is source
    const connectedEdges = await db
      .select()
      .from(edges)
      .where(eq(edges.source, currentNode));

    // for each edge check connected nodes if not visited
    for (const edge of connectedEdges) {
      if (!visited.has(edge.target)) {
        visited.add(edge.target);
        queue.push(edge.target);
      }
    }
  }

  const visitedArray = Array.from(visited);

  const connectedNodes = db
    .select()
    .from(nodes)
    .where(inArray(nodes.id, visitedArray));

  const connectedEdges = db
    .selectDistinct()
    .from(edges)
    .where(
      and(
        inArray(edges.source, visitedArray),
        inArray(edges.target, visitedArray),
      ),
    );

  return {
    nodes: await connectedNodes,
    edges: await connectedEdges,
  };
}

export async function getAllNodesAndEdges(
  workflowId: string,
): Promise<{ nodes: Node[]; edges: Edge[] }> {
  const allNodes = await db
    .select()
    .from(nodes)
    .where(and(eq(nodes.parentId, workflowId)));

  const nodeIds = allNodes.map((node) => node.id);

  const allEdges = await db
    .select()
    .from(edges)
    .where(or(inArray(edges.source, nodeIds), inArray(edges.target, nodeIds)));

  return {
    nodes: allNodes,
    edges: allEdges,
  };
}

export async function getRunById(runId: string) {
  return await db.query.runs.findFirst({ where: eq(runs.id, runId), with: {} });
}

export function getExecutionOrder(nodes: Node[], edges: Edge[]) {
  const visited: Set<string> = new Set();
  const executionOrder: Node[] = [];

  function traverse(nodeId: string) {
    if (visited.has(nodeId)) {
      return;
    }

    visited.add(nodeId);

    // add the node before traversing its children
    const node = nodes.find((node) => node.id === nodeId);
    if (node) {
      executionOrder.push(node);
    }

    // traverse children
    edges
      .filter((edge) => edge.source === nodeId)
      .forEach((edge) => traverse(edge.target));
  }

  // root nodes are nodes with no incoming edges
  const rootNodes = nodes.filter(
    (node) => !edges.some((edge) => edge.target === node.id),
  );

  // traverse from root
  for (const rootNode of rootNodes) {
    traverse(rootNode.id);
  }

  return [...executionOrder] as (Node & {
    data: ActionParams & { name: string; instructions: string };
  })[];
}

export async function getMessages(
  runId: string,
  messages: ChatMessage[],
): Promise<ChatMessage[]> {
  const system = getSystemPrompt();

  const chatRoles = ["user", "assistant", "system"];

  const runMessages = await db.query.messages.findMany({
    columns: { role: true, content: true },
    where: and(
      eq(messagesSchema.chatId, runId),
      eq(messagesSchema.archived, false),
    ),
    orderBy: asc(messagesSchema.timestamp),
  });

  return [
    { role: "system", content: system },

    ...(runMessages.map(({ role, content }) => ({
      content,
      role: chatRoles.includes(role) ? role : "tool",
    })) as ChatMessage[]),

    ...messages,
  ];
}

export async function complete(run: Run, prompt: string) {
  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`chat-${run.id}`).emit(eventName, payload);
  };

  const responseMessageId = nanoid();

  const responseMessage = {
    id: responseMessageId,
    content: "",
    chatId: run.id,
    role: "assistant",
  };

  await upsertMessage({
    id: nanoid(),
    chatId: run.id,
    role: "user",
    content: prompt,
  });

  await upsertMessage(responseMessage);

  emit("message_new", responseMessage);

  const messages = await getMessages(run.id, [
    { role: "user", content: prompt },
  ]);

  const streamFinished: Promise<string> = new Promise((resolve) => {
    getChat({
      body: {
        messages,
        max_tokens: 30000,
        stream: true,
      },
      chatId: run.id,
      model: "aleria_thinking",
      onStart: async () => {
        emit("message_stream-started", {
          chatId: run.id,
          id: responseMessageId,
        });
      },
      onToken: (token, acc) => {
        emit("message_stream-chunk", {
          id: responseMessageId,
          chatId: run.id,
          token,
          acc,
          role: "assistant",
        });
        acc += token;
      },
      onFinish: (acc) => {
        resolve(acc);
      },
    });
  });

  const completion = await streamFinished;

  await upsertMessage({ ...responseMessage, content: completion });
}

export async function act(run: Run, node: Node) {
  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`chat-${run.id}`).emit(eventName, payload);
  };

  const actionDef = actionsDef[node.type as ActionNames];
  if (!actionDef) return;

  const data = node.data as ActionParams & {
    name: string;
  };

  const { name, ...params } = data;

  const rules = `
${JSON.stringify(actionDef)}

Only generate function call relevant to latest user question.
Never reject, It is your only task -  otherwise you are not helpful

- You can only use one function call.
- Function calls should be strictly in this format with valid JSON inside:

STRICTLY OUTPUT ONLY THIS FORMAT
<functioncall> {"name": ${node.type}, "params": { "param_1": "value_1", "param_2": "value_2", ...}} </functioncall>

Your response is:
`;

  const paramRules = `
generate functioncall for ${node.type}

some of the params for functioncall are already filled with exact values or instructions how to fill them:
${JSON.stringify(params)}
  `;

  const messages = await getMessages(run.id, [
    { role: "system", content: rules },
    { role: "user", content: paramRules },
  ]);

  const responseMessageId = nanoid();

  const responseMessage = {
    id: responseMessageId,
    content: "",
    chatId: run.id,
    role: "assistant",
  };

  const streamFinished: Promise<string> = new Promise((resolve) => {
    getChat({
      body: {
        messages,
        max_tokens: 30000,
        stream: true,
      },
      chatId: run.id,
      model: "aleria",
      onStart: async () => {
        emit("message_stream-started", {
          chatId: run.id,
          id: responseMessageId,
        });
      },
      onToken: (token, acc) => {
        emit("message_stream-chunk", {
          id: responseMessageId,
          chatId: run.id,
          token,
          acc,
          role: "assistant",
        });
        acc += token;
      },
      onFinish: (acc) => {
        resolve(acc);
      },
    });
  });

  const completion = await streamFinished;

  //fixme i hate logger
  const calls = extractActionCalls(completion, console);

  if (!calls?.length) return;

  console.debug("detected action calls, executing", { calls });

  await Promise.all(
    calls.map(async ({ name, params }) => {
      const actionMessageId = nanoid();

      emit("message_stream-started", { id: actionMessageId });

      const actionMessage = {
        id: actionMessageId,
        content: JSON.stringify({
          name,
          params,
        }),
        chatId: run.id,
        role: name,
      };

      const [message] = await upsertMessage(actionMessage);

      emit("message_new", message);
      console.debug(`requested action ${name} with params`, params);

      const controller = new AbortController();

      try {
        //fix merged actions
        const response = await fetch(`${process.env.ACTIONS_URL}/${name}`, {
          signal: controller.signal,
          method: "post",
          body: JSON.stringify({
            params,
            chatId: run.id,
            actionMessageId,
          }),
          headers: {
            Accept: "application/json",
          },
        });

        const { result, instructions, error } = await response.json();
        console.debug("action call result: ", {
          result,
          instructions,
          error,
        });

        const [updatedMessage] = await upsertMessage({
          id: actionMessageId,
          content: JSON.stringify({
            name,
            params,
            result,
            instructions,
            error,
            requestId: responseMessageId,
          }),
          role: name,
        });

        emit("message_new", updatedMessage);
      } catch (e) {
        console.error("error occured sending action result", { e });
        throw e; // Re-throw the error
      } finally {
      }
    }),
  );

  console.log("action call", completion);
}

export async function decide(run: Run, conditions: string[]): Promise<number> {
  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`chat-${run.id}`).emit(eventName, payload);
  };

  const rules = `
Your task is to choose the correct branch (1-${conditions.length}) based on the conditions below. 

STRICTLY RETURN ONLY THIS EXACT JSON FORMAT:
{
  "branch": BRANCH_NUMBER
}


Where BRANCH_NUMBER is an integer between 1 and ${conditions.length} representing the chosen branch. 
DO NOT ADD ANY TEXT OR EXPLANATIONS - JUST THE FUNCTIONCALL TAG WITH VALID JSON, NO FORMATING, NO \`\`\`.
`;

  const branchRules = `
Available branches:
${conditions.map((c, i) => `[${i + 1}] ${c}`).join("\n")}
`;

  const messages = await getMessages(run.id, [
    { role: "system", content: rules },
    { role: "user", content: branchRules },
  ]);

  const responseMessageId = nanoid();
  const responseMessage = {
    id: responseMessageId,
    content: "",
    chatId: run.id,
    role: "assistant",
  };

  const streamFinished = new Promise<string>((resolve) => {
    getChat({
      body: {
        messages,
        max_tokens: 30000,
        stream: true,
      },
      chatId: run.id,
      model: "aleria_thinking",
      onStart: async () =>
        emit("message_stream-started", {
          chatId: run.id,
          id: responseMessageId,
        }),
      onToken: (token, acc) => {
        acc += token;
        emit("message_stream-chunk", {
          id: responseMessageId,
          chatId: run.id,
          token,
          acc,
          role: "assistant",
        });
      },
      onFinish: (acc) => resolve(acc),
    });
  });

  const completion = await streamFinished;

  try {
    const result = JSON.parse(completion) as { branch: number };
    const decideMessageId = nanoid();

    const decideMessage = {
      id: decideMessageId,
      role: "decide",
      content: `{"branch": "${conditions[result.branch - 1]}"}`,
      chatId: run.id,
    };

    await upsertMessage(decideMessage);
    emit("message_new", decideMessage);

    return result.branch - 1;
  } catch (e) {
    console.error("Decision parsing failed:", e);
    console.log("Completion was:", completion);

    return 0;
  }
}

export async function createRun(xflowId: string, name?: string) {
  let runName = name;

  if (!name) {
    const workflow = await db.query.nodes.findFirst({
      where: eq(nodes.id, xflowId),
    });
    if (workflow) {
      runName = (workflow?.data as { name: string; prompt: string }).name;
    }
  }

  const [run] = await db
    .insert(runs)
    .values({ xflowId, name: runName })
    .returning();

  return run;
}

export async function executeRun(runId: string, payload?: unknown) {
  const run = await db.query.runs.findFirst({ where: eq(runs.id, runId) });
  if (!run) throw new Error(`missing run ${runId}`);

  const { nodes, edges } = await getAllNodesAndEdges(run.xflowId!);

  if (payload) {
    await db.insert(messagesSchema).values({
      role: "payload",
      content: JSON.stringify(payload),
      chatId: run.id,
    });
  }

  // Initialize stack and visited set
  const stack: Node[] = [];
  const visited = new Set<string>();

  // Find root nodes (nodes with no incoming edges)
  const rootNodes = nodes.filter(
    (node) => !edges.some((edge) => edge.target === node.id),
  );

  // Push root nodes onto the stack
  stack.push(...rootNodes);

  while (stack.length > 0) {
    const currentNode = stack.pop();
    if (!currentNode || visited.has(currentNode.id)) continue;

    visited.add(currentNode.id);

    // Process the current node
    if (Object.keys(actionsDef).includes(currentNode.type)) {
      if (currentNode.type === "completion") {
        await complete(run, (currentNode.data as { prompt: string }).prompt);
      } else {
        await act(run, currentNode);
      }
    }

    // Find all edges from current node to its children
    const outgoingEdges = edges.filter(
      (edge) => edge.source === currentNode.id,
    );
    // Get the child nodes and add to stack in reverse order (to maintain original edge sequence)
    const children = outgoingEdges
      .map((edge) => nodes.find((node) => node.id === edge.target))
      .filter((node): node is Node => node !== undefined);

    if (children.length > 1) {
      // Collect conditions from child nodes' data.params.condition
      const conditions = children.map(
        (child) => (child.data as { condition: string }).condition,
      );

      // Get decision from model

      const selectedBranch = await decide(run, conditions);
      console.log({ selectedBranch });
      stack.push(children[selectedBranch]); // Select branch via index
    } else if (children.length === 1) {
      stack.push(children[0]);
    }
  }

  if (nodes.length > 4) {
    await generateReport(runId, nodes[0].teamId);
  }

  return run;
}

export async function createRunAndExecute(xflowId: string, payload?: unknown) {
  const run = await createRun(xflowId);

  await executeRun(run.id, payload);
}

// draft fully automatic like old workspaces... idk if we need it
// async function executeAi({
//   runId,
//   model,
//   userId,
// }: {
//   runId: string;
//   model: Model;
//   userId: string;
// }) {
//   io.in(`user-${userId}`).socketsJoin(`chat-${runId}`);

//   const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
//     io.to(`chat-${runId}`).emit(eventName, payload);
//   };

//   const run = await getRunById(runId);

//   if (run) {
//     if (run.status !== "executing") {
//       await db
//         .update(runs)
//         .set({ status: "executing", executeStart: new Date(Date.now()) })
//         .where(eq(runs.xflowId, runId));
//     }

//     sendMessage({
//       chatId: runId,
//       model,
//       chatKind: "workspace",
//       user: { id: userId },
//       role: "system",
//       content: await getExecuteSystemPrompt(runId),
//     });

//     emit("workspace_updated", {
//       workspaceId: runId,
//     });
//   }
// }
