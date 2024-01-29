import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export async function signUpUser(email: string, password: string) {
  const supabase = createClientComponentClient();
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password
    })
    return { data, error }
  } catch (err) {
    console.log(err);
    throw err;
  }
}