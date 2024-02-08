"use server";

import { Agent, Knowledge, Slide } from "@/types/common";
import { kv } from "@vercel/kv";
import { Message as AiMessage, nanoid } from "ai";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClientComponentClient, createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { createClient } from '@supabase/supabase-js'
import { ContentNode } from "@/components/Editor/types";
import { generatedMock } from "@/app/editor/page";

type Message = AiMessage & {
  source?: string | null;
};

export async function create(
  id: string,
  formData: FormData,
  knowledge: Knowledge[],
) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await supabase().auth.getUser();
  const user = userData?.data?.user?.id;

  const name = formData.get("name");
  const description = formData.get("descriptions");
  const instructions = formData.get("instructions");

  const values = {
    id,
    name,
    description,
    instructions,
    knowledge,
    history: [],
  };

  try {
    await kv.set(`${user}:${values.id}`, values);
    await kv.lpush(`${user}:agents`, { id: values.id, name: values.name });
    revalidatePath("/");
    console.log("CREATED AGENT", values);
  } catch (err) {
    console.log("error while setting agent data");
    throw err;
  }
}

export async function get(id: string) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await supabase().auth.getUser();
  const user = userData?.data?.user?.id;
  try {
    return await kv.get<Agent>(`${user}:${id}`);
  } catch (err) {
    console.log("error while getting agent data");
    throw err;
  }
}

export async function getAgentList() {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await supabase().auth.getUser();
  const user = userData?.data?.user?.id;
  try {
    return await kv.lrange<{ name: string; id: string }>(
      `${user}:agents`,
      0,
      100,
    );
  } catch (err) {
    console.log("error while getting agent list");
    throw err;
  }
}

export async function pushAgentHistory(id: string, message: Message) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await supabase().auth.getUser();
  const user = userData?.data?.user?.id;
  try {
    await kv.rpush(`${user}:${id}`, message);
    revalidatePath("/chat/" + id);
    revalidatePath("/");
  } catch (err) {
    console.log("error while fetching history");
    throw err;
  }
}

export async function setAgent(id: string, agent: Agent) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await supabase().auth.getUser();
  const user = userData?.data?.user?.id;
  console.log("setAgentuser", user);
  try {
    await kv.set(`${user}:${id}`, agent);
    revalidatePath("/chat/" + id);
    revalidatePath("/");
  } catch (err) {
    console.log("error while setting agent data");
    throw err;
  }
}

export async function del(id: string) {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await supabase().auth.getUser();
  const user = userData?.data?.user?.id;
  try {
    await kv.del(`${user}:${id}`);
    const agents = await kv.lrange<{ name: string; id: string }>(
      `${user}:agents`,
      0,
      -1,
    );
    const agentToDelete = agents.find((agent) => agent.id === id);

    if (agentToDelete) {
      await kv.lrem(`${user}:agents`, 0, agentToDelete);
    }
    revalidatePath("/chat/" + id);
    revalidatePath("/");
  } catch (err) {
    console.log("error while fetching agent");
    throw err;
  }
}

export async function getUserData() {
  const supabase = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  try {
    return await supabase().auth.getUser();
  } catch (err) {
    console.log("error while getting user data");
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

export async function createPresentation(id: string, title: string, user: string, content?: string) {
  const supabaseLink = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabase = createClient(supabaseLink, supabaseAnon);
  const defaultSlides: ContentNode[] = [{
    id: "root",
    content: {
      direction: "col",
      children: [
        {
          size: 1,
          content: {
            id: "title-1",
            content: {
              type: "text",
              value: "Slide Header",
            },
          },
        },
        {
          size: 1,
          content: {
            id: "block-1",
            content: {
              direction: "row",
              children: [
                {
                  size: 1,
                  content: {
                    id: "content-1",
                    content: {
                      type: "text",
                      value: "Some Content",
                    },
                  },
                },
                {
                  size: 1,
                  content: {
                    id: "img-1",
                    content: {
                      type: "image",
                      value: "https://via.placeholder.com/150",
                    },
                  },
                },
              ],
            },
          },
        },
        {
          size: 1,
          content: {
            id: "btn-1",
            content: {
              type: "text",
              value: "Click me",
            },
          },
        },
      ],
    },
  }];

  console.log(defaultSlides);
  try {
    const { error } = await supabase
    .from('presentations')
    .insert({ id: id, title: title, author: user, content: content, slides: defaultSlides });

  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function getPresentations(user: string) {
  const supabaseLink = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabase = createClient(supabaseLink, supabaseAnon);

  try {
    const { data, error } = await supabase
    .from('presentations')
    .select()
    .eq('author', user)
    return data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function getPresentation(id: string) {
  const supabaseLink = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabase = createClient(supabaseLink, supabaseAnon);

  try {
    const { data } = await supabase
    .from('presentations')
    .select()
    .eq('id', id)
    .neq('id', nanoid())
    return data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function updateTitle(title: string, id: string) {
  const supabaseLink = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabase = createClient(supabaseLink, supabaseAnon);

  try {
    const {data, error} = await supabase
    .from('presentations')
    .update({title: title})
    .eq('id', id)
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function addSlide(slides: ContentNode[], id: string) {
  const supabaseLink = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabase = createClient(supabaseLink, supabaseAnon);

  console.log('slides from action: ', slides)
  console.log('id from action: ', id)

  const defaultSlide: ContentNode = {
    id: "root",
    content: {
      direction: "col",
      children: [
        {
          size: 1,
          content: {
            id: "title-1",
            content: {
              type: "text",
              value: "Slide Header",
            },
          },
        },
        {
          size: 1,
          content: {
            id: "block-1",
            content: {
              direction: "row",
              children: [
                {
                  size: 1,
                  content: {
                    id: "content-1",
                    content: {
                      type: "text",
                      value: "Some Content",
                    },
                  },
                },
                {
                  size: 1,
                  content: {
                    id: "img-1",
                    content: {
                      type: "image",
                      value: "https://via.placeholder.com/150",
                    },
                  },
                },
              ],
            },
          },
        },
        {
          size: 1,
          content: {
            id: "btn-1",
            content: {
              type: "text",
              value: "Click me",
            },
          },
        },
      ],
    },
  };

  const newSlides = [...slides, defaultSlide];

  try {
    await supabase
    .from('presentations')
    .update({slides: newSlides})
    .eq('id', id);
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
