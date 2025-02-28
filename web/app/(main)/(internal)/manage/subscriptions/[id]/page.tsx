import { api } from "@/api-client";
import { redirect } from "next/navigation";

export default async function SubscriptionPage({
  params,
}: {
  params: { id: string };
}) {
  const res = await api().subscriptions[":subscriptionID"].$get({
    param: { subscriptionID: params.id },
  });

  const subscription = await res.json();

  if (!subscription) {
    return <div>Subscription not found</div>;
  }

  if (subscription.email) {
    return redirect(`/manage/${subscription.email}`);
  }
}
