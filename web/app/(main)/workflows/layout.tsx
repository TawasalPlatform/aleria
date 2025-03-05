import { getMe } from "@/app/actions";
import { LiteWorkflowBanner } from "@/components/banners/try-workflows";
import { getUserPlan } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function WorkpacesLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const plan = await getUserPlan(user.id);

  if (plan === "lite") {
    return <LiteWorkflowBanner user={user} />;
  }

  return children;
}
