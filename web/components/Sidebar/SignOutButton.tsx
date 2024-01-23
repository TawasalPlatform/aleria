"use client"
import { LogOut } from "lucide-react";
import { signOutUser } from "@/lib/signOutUser";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export const SignOutButton = () => {
  const { toast } = useToast();
  const router = useRouter();

  const onSubmit = () => {
    try {
      const res = signOutUser();
      toast({
        title: 'Successfully logged out'
      });
      router.push('/auth')
    } catch (err) {
      toast({
        title: 'Something went wrong..'
      })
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