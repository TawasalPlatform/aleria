"use client";
import { LogOut } from "lucide-react";
// import { signOutUser } from "@/lib/signOutUser";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export const SignOutButton = () => {
  const router = useRouter();

  // const onSubmit = async () => {
  //   try {
  //     await signOutUser();
  //
  //     toast("Successfully logged out");
  //
  //     router.push("/auth/sign-in");
  //   } catch (err) {
  //     toast("Something went wrong..");
  //   }
  // };

  return (
    <button className="flex align-middle items-center">
      <LogOut size={16} className="mr-1" /> Logout
    </button>
  );
};
