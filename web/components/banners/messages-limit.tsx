"use client";

import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { useSettings } from "@/lib/settings-provider";
import { useSocket } from "@/lib/socket/client";
import { User } from "@aleria/db";
import { format } from "date-fns";
import { Check, ChevronRight } from "lucide-react";

export function MessagesLimitBanner({
  limitRenewalAt,
  plan,
  user,
}: {
  limitRenewalAt: string;
  plan?: string | null;
  user?: User;
}) {
  const { socket } = useSocket();
  const { subscription } = useSettings();
  const t = useTranslations();

  const isOwner = subscription?.email === user?.email;
  const planToUpgrade = plan === "lite" ? "pro" : "enterprise";

  function requestUpgrade() {
    socket?.emit("upgrade_requested", {
      owner: subscription?.email,
      plan: planToUpgrade,
      feature: "upgrade messages limit",
    });
  }

  const requested = !!subscription?.upgradeRequested;

  return (
    <section className="sticky bottom-4 flex flex-col items-center gap-2">
      <div className="bg-background w-full max-w-[650px] rounded-2xl px-4 py-3">
        <div className="flex flex-col items-center justify-between gap-2 pb-1.5 align-middle md:flex-row md:gap-0">
          <h1 className="text-2xl font-semibold">
            {t.yourLimit} {t.willBeResetAt} <br className="block sm:hidden" />
            <span className="text-primary">
              {format(new Date(limitRenewalAt), "HH:mm")}
            </span>
          </h1>
          <div className="flex flex-col gap-2 sm:flex-row">
            {isOwner ? (
              <Button
                size="sm"
                className="rounded-full"
                disabled={requested}
                variant={requested ? "secondary" : "default"}
                onClick={requestUpgrade}
              >
                {requested ? t.upgradeRequested : t.requestUpgradeFromE}

                {!requested && <ChevronRight size={18} />}
              </Button>
            ) : (
              <Button
                size="sm"
                className="rounded-full"
                onClick={requestUpgrade}
                disabled={requested}
                variant={requested ? "secondary" : "default"}
              >
                {requested ? t.upgradeRequested : t.requestUpgradeFromOwner}
                {requested ? <Check size={18} /> : <ChevronRight size={18} />}
              </Button>
            )}
          </div>
        </div>
        <div className="text-muted-foreground">
          {plan === "lite"
            ? `${t.proPlanIncludes} 40 ${t.messagesPer} 1 ${t.hour}`
            : `${t.enterprisePlanIncludes} ${t.unlimitedMessages}`}
        </div>
      </div>
    </section>
  );
}
