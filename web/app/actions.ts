"use server";

import { createClient } from "@/supabase/server";
import { Agent } from "@/types/common";
import { nanoid } from "ai";
import { revalidatePath } from "next/cache";
import { getExpSystemPrompt } from "@/components/Chat/prompts";

export async function createAgent(id: string) {
  const supabase = createClient();
  const userData = await supabase.auth.getUser();
  const user = userData?.data?.user?.id;
  const defaultActions = getExpSystemPrompt(
    [].map(({ doc_id }) => doc_id) || [],
  )

  try {
    await supabase.from("agents").insert({
      id: id,
      knowledge: [],
      instructions: "",
      history: [],
      name: "New Agent",
      description: "",
      user: user,
      actions_prompt: defaultActions,
    });

    revalidatePath("/");
  } catch (err) {
    console.log("error while creating agent: ", err);
    throw err;
  }
}

export async function getAgent(id: string) {
  const supabase = createClient();
  try {
    const { data } = await supabase
    .from("agents")
    .select()
    .eq("id", id)
    .neq("id", nanoid());

    return data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function getAgentsList(): Promise<{
  data: Agent[] | null;
  email: string | undefined;
}> {
  const supabase = createClient();
  const userData = await supabase.auth.getUser();
  const user = userData?.data?.user?.id;
  const email = userData?.data?.user?.email;

  try {
    const { data } = await supabase
    .from("agents")
    .select()
    .eq("user", user)
    .neq("id", nanoid())
    .order("created_at", { ascending: false });

    return { data, email };
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function updateAgent(id: string, agent: Agent) {
  const supabase = createClient();
  const { name, description, instructions, history, knowledge, actions_prompt } = agent;

  try {
    await supabase
    .from("agents")
    .upsert({
      id: id,
      name: name,
      description: description,
      instructions: instructions,
      history: history,
      knowledge: knowledge,
      actions_prompt: actions_prompt
    })
    .eq("id", id)
    .neq("id", nanoid());

    revalidatePath("/chat/" + id);
    revalidatePath("/");
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function deleteAgent(id: string) {
  const supabase = createClient();
  try {
    await supabase.from("agents").delete().eq("id", id);

    revalidatePath("/chat/" + id);
    revalidatePath("/");
  } catch (err) {
    console.log("error while deleting agent: ", err);
    throw err;
  }
}

export async function getLogs() {
  try {
    const supabase = createClient();
    const userData = await supabase.auth.getUser();
    const userID = userData?.data?.user?.id;

    const { data, error } = await supabase
    .from("logs")
    .select()
    .eq("user_id", userID)
    .order("id", { ascending: false })
    .neq("timestamp", nanoid())
    .limit(20);

    return data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function addCustomAction(action: string, agent: Agent) {
  const { id, actions_prompt } = agent || {};
  try {
    if (!actions_prompt.includes(action)) {
      await updateAgent(id, {
        ...agent,
        actions_prompt: actions_prompt + '\n' + action
      });
      revalidatePath(`/agents/${id}/edit`);
    }
    return;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

