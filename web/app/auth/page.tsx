"use client"

import { signInWithEmail } from '@/lib/authUser'
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [email, setEmail] = useState<string>('')

  async function onSubmit() {
    try{
      await signInWithEmail(email)
    } catch (error) {
      console.log(error)
    }
  }

    return(
      <div className="flex h-full flex-col items-center justify-center gap-10">
        <Input className="width-50" onChange={(e => setEmail(e.target.value))} />
        <Button type="submit" onClick={onSubmit}>Submit email</Button>
      </div>
    )
}