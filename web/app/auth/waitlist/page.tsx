import { subscribeWaitlist } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/form";

export default function Waitlist() {
  return (
    <AuthForm
      authAction={subscribeWaitlist}
      title={"Aleria early access waitlist"}
      actionTitle={"Subscribe for waitlist"}
      passwordProtected={false}
    />
  );
}
