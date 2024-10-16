import { PropsWithChildren } from "react";

import { getMe } from "@/app/actions";
import { whitelist } from "@/app/auth/whitelist";
import { redirect } from "next/navigation";

export default async function InternalLayout({ children }: PropsWithChildren) {
  const user = await getMe();

  if (whitelist.includes(user.email) || user.roles.includes("superuser")) {
    return children;
  }

  redirect("/feed");
}
