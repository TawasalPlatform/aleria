"use client"
import { LogOut } from "lucide-react";
import { signOutUser } from "@/lib/signOutUser";
import { toast } from "sonner"
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export const SignOutButton = () => {
  const router = useRouter();

  const onSubmit = () => {
    try {
      const res = signOutUser();
      toast('Successfully logged out');
      router.push('/auth/sign-in')
    } catch (err) {
      toast('Something went wrong..')
    }
  }

  return (
    <Button variant="outline" size="icon">
      <LogOut
        className="absolute h-[1.2rem] w-[1.2rem]"
        onClick={onSubmit}
      />
    </Button>
  );
};