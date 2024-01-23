import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export async function SignOutUser() {
  const supabase = createClientComponentClient()
  try {
    await supabase.auth.signOut()
  } catch (err) {
    console.log(err);
    throw err;
  }
}