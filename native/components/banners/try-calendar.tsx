import { requestUpgrade } from "@/components/auth/actions";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/provider";
import { Check } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { Plan, User } from "@aleria/db";
import { Text, View } from "react-native";

export function LiteCalendarBanner({ user }: { user?: User }) {
  const t = useTranslations();
  const { subscription } = useSettings();
  const isOwner = user?.email === subscription?.email;
  const requested = !!subscription?.upgradeRequested;

  const upgradePayload = {
    owner: subscription?.email,
    plan: "enterprise" as Plan,
    feature: "calendar",
  };

  const requestTitle =
    subscription?.source === "e&" ? t.requestUpgradeFromE : t.requestUpgrade;

  return (
    <View className="flex flex-1 items-center justify-around">
      <View className="flex gap-7 rounded-3xl bg-cover bg-center bg-no-repeat px-20 py-10 sm:px-24 sm:py-12 md:px-28 md:py-14 lg:px-32 lg:py-16">
        <Text className="mb-2 text-4xl font-semibold">
          <Text className="text-primary">{t.calendar} </Text> {"\n"}
          <Text className="text-foreground">{t.isNotIncluded}</Text>
          <Text className="text-foreground"> {t.inCurrentPlan}</Text>
        </Text>
        <View className="flex-row flex-col gap-4">
          <Text className="text-primary text-4xl font-semibold">
            {t.calendar}?
          </Text>
          <View className="flex gap-2">
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.eventManagement}
              </Text>
            </View>
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.liveMeetingRecording}
              </Text>
            </View>
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.realtimeCollaboration}
              </Text>
            </View>
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.meetingTranscriptions}
              </Text>
            </View>
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl" text-foreground>
                {t.eventSummarization}
              </Text>
            </View>
          </View>

          {isOwner ? (
            <Button
              className="mr-auto mt-4 h-9 rounded-3xl py-1"
              disabled={requested}
              onPress={() => requestUpgrade(upgradePayload)}
            >
              <Text>{requested ? t.upgradeRequested : requestTitle}</Text>
            </Button>
          ) : (
            <Button
              className="mr-auto mt-4 h-9 rounded-3xl py-1"
              disabled={requested}
              onPress={() => requestUpgrade(upgradePayload)}
            >
              <Text>
                {requested ? t.upgradeRequested : t.requestUpgradeFromOwner}
              </Text>
            </Button>
          )}
        </View>
      </View>
    </View>
  );
}
