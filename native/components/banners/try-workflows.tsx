import { useTranslations } from "@/lib/i18n/provider";
import { Check } from "@/lib/icons";
import { Text, View } from "react-native";
import { Button } from "../ui/button";

export function LiteWorkflowBanner() {
  const t = useTranslations();

  return (
    <View className="flex flex-1 items-center justify-around">
      <View className="flex gap-7 rounded-3xl bg-cover bg-center bg-no-repeat px-20 py-10 sm:px-24 sm:py-12 md:px-28 md:py-14 lg:px-32 lg:py-16">
        <Text className="mb-2 text-4xl font-semibold">
          <Text className="text-primary">{t.workflows} </Text> {"\n"}
          <Text className="text-foreground">{t.workflowsNotIncluded}</Text>
          <Text className="text-foreground"> {t.inCurrentPlan}</Text>
        </Text>
        <View className="flex-row flex-col gap-4">
          <Text className="text-primary text-4xl font-semibold">
            {t.workflows}?
          </Text>
          <View className="flex gap-2">
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.automaticCreation}
              </Text>
            </View>
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.automaticExecution}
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
                {t.strategiesManagement}
              </Text>
            </View>
            <View className="flex-row items-center gap-3 align-middle">
              <Check size={20} className="text-primary" />
              <Text className="text-foreground text-xl">
                {t.tablesHandling}
              </Text>
            </View>
          </View>
          <Button className="mr-auto mt-4 h-9 rounded-3xl py-1">
            <Text>{t.upgradeToPro}</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}
