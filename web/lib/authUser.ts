import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export async function signInWithEmail(email: string, password: string) {
  const supabase = createClientComponentClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password
  })
  if (data) {
    console.log('login data', data)
    await supabase.auth.refreshSession()
  }
}