import { getMe } from "@/app/actions";
import { whitelist } from "@/app/auth/whitelist";
import { redirect } from "next/navigation";
import { PropsWithChildren } from "react";

export const metadata = {
  title: "dataroom",
};

export default async function LogsLayout({ children }: PropsWithChildren) {
  const user = await getMe();

  if (whitelist.includes(user.email) || user.roles.includes("superuser")) {
    return children;
  }

  redirect("/");
}
