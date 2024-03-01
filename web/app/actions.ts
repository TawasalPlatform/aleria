"use server";

import { Agent, Knowledge } from "@/types/common";
import { nanoid } from "ai";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { createClient } from "@supabase/supabase-js";

const supabaseLink = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseLink, supabaseAnon);

export async function createAgent(
  id: string,
) {
  const sb = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };

  const userData = await sb().auth.getUser();
  const user = userData?.data?.user?.id;

  try {
    await supabase.from("agents").insert({
      id: id,
      knowledge: [],
      instructions: "",
      history: [],
      name: "New Agent",
      description: "",
      user: user,
    });

    revalidatePath("/");
  } catch (err) {
    console.log("error while creating agent: ", err);
    throw err;
  }
}

export async function getAgent(id: string) {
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
  const sb = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };

  const userData = await sb().auth.getUser();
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
  const { name, description, instructions, history, knowledge } = agent;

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
  try {
    await supabase.from("agents").delete().eq("id", id);

    revalidatePath("/chat/" + id);
    revalidatePath("/");
  } catch (err) {
    console.log("error while deleting agent: ", err);
    throw err;
  }
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };

  try {
    const { data, error } = await supabase().auth.signInWithPassword({
      email: email,
      password: password,
    });

    return { data, error };
  } catch (err) {
    console.log("error while authorization", err);
    throw err;
  }
}

export async function signUpUser(email: string, password: string) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };

  try {
    const { data, error } = await supabase().auth.signUp({
      email: email,
      password: password,
    });

    return { data, error };
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function signOutUser() {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };

  try {
    await supabase().auth.signOut();
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function getLogs() {
  try {
    const sb = () => {
      cookies().getAll();
      return createServerActionClient({ cookies });
    };

    const userData = await sb().auth.getUser();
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
