import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export async function signInWithEmail(email: string, password: string) {
  const supabase = createClientComponentClient()
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    });
    return { data, error }
  } catch (err) {
    console.log('error while authorization', err);
    throw err;
  }
}