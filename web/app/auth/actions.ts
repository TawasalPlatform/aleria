"use server";

import { createClient } from "@/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function signIn(previousState: string, formData: FormData) {
  const supabase = createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  try {
    const { error } = await supabase.auth.signInWithPassword(data);
    if (error) {
      return error.message;
    }
  } catch (error) {
    throw error;
  }

  revalidatePath("/");
  redirect("/");
}

export async function signUp(previousState: string, formData: FormData) {
  const supabase = createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  try {
    const { error } = await supabase.auth.signUp(data);
    if (error) {
      return error.message;
    }
  } catch (error) {
    throw error;
  }

  revalidatePath("/");
  redirect("/");
}

export async function signOut() {
  const supabase = createClient();

  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return error.message;
    }
  } catch (error) {
    throw error;
  }

  revalidatePath("/");
  redirect("/auth/sign-in");
}
