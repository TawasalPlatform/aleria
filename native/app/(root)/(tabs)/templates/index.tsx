import { LiteWorkflowBanner } from "@/components/banners/workflows-lite";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { SwipeableListItem, SwipeAction } from "@/components/ui/swipeable";
import { Text } from "@/components/ui/text";
import {
  deleteStrategy,
  getStrategies,
  pinStrategy,
} from "@/components/workflows/actions";
import { useTranslations } from "@/lib/i18n/provider";
import { Plus, Star, StarOff, X } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { WorkflowStrategy } from "@aleria/db";
import { useIsFocused } from "@react-navigation/native";
import { Link, router } from "expo-router";
import { groupBy } from "lodash";
import { useEffect, useState } from "react";
import { FlatList, SafeAreaView, View } from "react-native";

function useGroupByDateTitle(templates: WorkflowStrategy[]) {
  const t = useTranslations();
  return groupBy(templates, (template) => {
    const cleanTimestamp = template.createdAt.split("+")[0].replace(" ", "T");
    return t.formatDate(cleanTimestamp, "EEEE, MMM d");
  });
}

function TemplateList({
  templates,
  onDeleteTemplate,
  onPin,
}: {
  templates: WorkflowStrategy[];
  onDeleteTemplate: (id: string) => Promise<void>;
  onPin: (id: string, isPinned: boolean) => Promise<void>;
}) {
  const t = useTranslations();
  const { plan } = useSettings();
  const groupedTemplates = useGroupByDateTitle(
    templates?.filter(({ isPinned }) => !isPinned),
  );
  const pinned = templates?.filter(({ isPinned }) => !!isPinned);

  if (plan === "lite") {
    return <LiteWorkflowBanner />;
  }

  return (
    <FlatList
      className="flex-1"
      data={Object.entries({ pinned: pinned, ...groupedTemplates })}
      renderItem={({ item: [key, templates] }) => {
        return (
          <View className="mb-6">
            <View className="-mx-1 mb-1 flex flex-row items-center gap-1">
              {key === "pinned" ? (
                <>
                  <Star stroke="#eab308" size={20} />
                  <Text className="text-lg font-semibold text-yellow-500">
                    {t.pinned}
                  </Text>
                </>
              ) : (
                <Text className="text-muted-foreground text-lg font-semibold">
                  {key}
                </Text>
              )}
            </View>
            {templates.map((template) => {
              const handlePin = () => {
                onPin(template.id, !template.isPinned);
              };

              const handleDelete = () => {
                onDeleteTemplate(template.id);
              };

              const actions: SwipeAction[] = [
                {
                  icon: template.isPinned ? (
                    <StarOff className="text-white" size={18} />
                  ) : (
                    <Star className="text-white" size={18} />
                  ),
                  backgroundColor: "#EAB308",
                  onPress: handlePin,
                },
                // {
                //   icon: <LinkIcon className="text-white" size={18} />,
                //   backgroundColor: "#3B82F6",
                //   onPress: handleDelete,
                // },
                {
                  icon: <X className="text-white" size={18} />,
                  backgroundColor: "#EF4444",
                  onPress: handleDelete,
                },
              ];

              return (
                <SwipeableListItem
                  key={template.id}
                  id={template.id}
                  content={
                    <Link
                      href={{
                        pathname: "/workflows/create/[id]/create",
                        params: { id: template.id },
                      }}
                      className="text-foreground mt-[2] line-clamp-1 flex-1 text-ellipsis text-left text-lg"
                    >
                      {template.name}
                    </Link>
                  }
                  actions={actions}
                  isEditable
                  initialValue={template.name as string}
                />
              );
            })}
          </View>
        );
      }}
      contentContainerClassName="px-1"
    />
  );
}

export default function TemplatesScreen() {
  const t = useTranslations();
  const [templates, setTemplates] = useState<WorkflowStrategy[] | undefined>(
    undefined,
  );

  const isFocused = useIsFocused();

  useEffect(() => {
    async function load() {
      setTemplates(await getStrategies());
    }

    load();
  }, [isFocused]);

  const handleDeleteTemplate = async (id: string) => {
    await deleteStrategy(id);
    setTemplates((current) =>
      current?.filter((template) => template.id !== id),
    );
  };

  const handlePin = async (id: string, isPinned: boolean) => {
    await pinStrategy(id, isPinned);
    setTemplates((current) =>
      current?.map((template) =>
        template.id === id
          ? { ...template, isPinned: !template.isPinned }
          : template,
      ),
    );
  };

  const handleCreateWorkflow = () => {
    router.push("/workflows/create");
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 px-4">
        <View className="mb-2 w-full flex-row items-center justify-between">
          <HeaderTitle
            paths={[
              {
                title: t.workflows,
                href: "/workflows",
                className: "text-foreground",
              },
              {
                title: t.templates,
                href: "/templates",
                className: "text-primary",
              },
            ]}
          />
          <View className="flex-row">
            <Button
              onPress={() => {
                router.push("/(root)/(tabs)/workflows/pinned");
              }}
              variant="ghost"
              size="icon"
            >
              <Star size={20} className="text-foreground" />
            </Button>
            <Button variant="ghost" size="icon" onPress={handleCreateWorkflow}>
              <Plus size={24} className="text-foreground" />
            </Button>
          </View>
        </View>
        {templates && (
          <TemplateList
            templates={templates}
            onDeleteTemplate={handleDeleteTemplate}
            onPin={handlePin}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
