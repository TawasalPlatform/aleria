"use client"

import { useToast } from "@/components/ui/use-toast";
import { signInWithEmail } from '@/lib/authUser'
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const { toast } = useToast()
  const [email, setEmail] = useState<string>('')

  async function onSubmit() {
    try {
      await signInWithEmail(email);
      toast({
        title: `Magic link has been successfully sent to ${email}`
      });
      setEmail('')
    } catch (err) {
      console.log(err);
      toast({
        title: `Something went wrong ${err}`
      });
      throw err;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-10 w-3/12 h-full">
      <h2>Welcome to Aleria!</h2>
      <h3>Authorization</h3>
      <Input onChange={(e => setEmail(e.target.value))} value={email} />
      <Button type="submit" onClick={onSubmit}>Sign in</Button>
    </div>
  )
}