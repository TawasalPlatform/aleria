import { supabase } from "@/app/supabaseClient";

export async function signInWithEmail(email: string) {
  const { data, error } = await supabase.auth.signInWithOtp({
    email: email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: '/create',
    },
  })
  if(data) {
    console.log(data)
  }
}