"use client";

import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/provider";
import { Check, ChevronRight } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { Plan, User } from "@aleria/db";
import { format, parseISO } from "date-fns";
import { Text, View } from "react-native";
import { requestUpgrade } from "../auth/actions";

export function MessagesLimitBanner({
  limitRenewalAt,
  plan,
  user,
}: {
  limitRenewalAt: string;
  plan?: string | null;
  user?: User;
}) {
  const t = useTranslations();
  const { subscription } = useSettings();
  const isOwner = subscription?.email === user?.email;
  const planToUpgrade = plan === "lite" ? "pro" : "enterprise";

  const upgradePayload = {
    owner: subscription?.email,
    plan: planToUpgrade as Plan,
    feature: "upgrade messages limit",
  };

  const requested = !!subscription?.upgradeRequested;

  const requestTitle =
    subscription?.source === "e&" ? t.requestUpgradeFromE : t.requestUpgrade;

  return (
    <View className="bg-background sticky bottom-4 w-full max-w-[450px] rounded-2xl px-4 pb-3 pt-6">
      <View className="flex items-center gap-3">
        <View className="h-6 flex-row">
          <Text className="text-foreground flex-row text-2xl font-semibold leading-[1]">
            {t.yourLimit} {t.willBeResetAt} {"\n"}
          </Text>
          <Text className="text-primary text-2xl font-semibold leading-[1]">
            {format(parseISO(limitRenewalAt), "HH:mm")}
          </Text>
        </View>
        <Text className="text-muted-foreground pb-1.5">
          {plan === "lite"
            ? `${t.proPlanIncludes} 40 ${t.messagesPer} 1 ${t.hour}`
            : `${t.enterprisePlanIncludes} ${t.unlimitedMessages}`}
        </Text>
        {isOwner ? (
          <Button
            size="sm"
            className="flex-row items-center rounded-full"
            onPress={() => requestUpgrade(upgradePayload)}
            disabled={requested}
            variant={requested ? "secondary" : "default"}
          >
            <Text>
              {requested ? t.upgradeRequested : t.requestUpgradeFromE}
            </Text>

            {!requested && (
              <ChevronRight className="text-foreground" size={18} />
            )}
          </Button>
        ) : (
          <Button
            size="sm"
            className="flex-row items-center rounded-full"
            onPress={() => requestUpgrade(upgradePayload)}
            disabled={requested}
            variant={requested ? "secondary" : "default"}
          >
            <Text>{requested ? t.upgradeRequested : requestTitle}</Text>
            {requested ? (
              <Check size={18} stroke="#000" />
            ) : (
              <ChevronRight size={18} stroke="#000" />
            )}
          </Button>
        )}
      </View>
    </View>
  );
}
