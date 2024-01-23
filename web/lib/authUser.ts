import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export async function signInWithEmail(email: string) {
  const supabase = createClientComponentClient()
  const { data, error } = await supabase.auth.signInWithOtp({
    email: email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${location.origin}/auth/callback`,
    },
  })
  if (data) {
    console.log('login data', data)
    await supabase.auth.refreshSession()
  }
}