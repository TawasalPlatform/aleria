import { getChatDocs } from "@/components/chat/actions";
import { ChevronForward } from "@/lib/icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getDocs,
  ingestUrls,
  setDocActive,
  setFolderActive,
} from "@/components/dataroom/actions";
import { AddLink } from "@/components/dataroom/add-link";
import {
  Drag,
  DragndropEndPoint,
  useDragndrop,
} from "@/components/dataroom/dnd-context";
import { SourceItem } from "@/components/dataroom/source-item";
import { Upload } from "@/components/dataroom/upload";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
// import Search from "@/app/(main)/dataroom/search";
// import { Collab } from "@/components/collab";
import { transformToHierarchy } from "@/lib/dataroom/utils";
import { useTranslations } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";

type Props = {
  chatId: string;
  userId?: string;
  viewOnly?: boolean;
};

export default function Sources({ userId, viewOnly }: Props) {
  const t = useTranslations();
  const [docs, setDocs] = useState<StrippedDoc[]>([]);
  const [activeDocs, setActiveDocs] = useState<StrippedDoc[]>([]);
  const { dragging } = useDragndrop();
  const { id: chatId } = useLocalSearchParams<{ id: string }>();

  //fix to suspense
  useEffect(() => {
    const loadDocs = async () => {
      const data = (await getDocs()) || [];
      setDocs(data);
    };

    loadDocs();
  }, []);

  useEffect(() => {
    const loadDocs = async () => {
      const data = (await getChatDocs(chatId)) || [];
      setActiveDocs(data);
    };
    loadDocs();
  }, []);

  const handleSetDocActive = async (docId: string, active: boolean) => {
    const res = await setDocActive(docId, chatId, active);
    if (res) {
      setActiveDocs([...activeDocs, res]);
    }
  };

  const hadnleSetFolderActive = async (docId: string, active: boolean) => {
    const res = await setFolderActive(docId, chatId, active);
    if (res) {
      setActiveDocs([...activeDocs, ...res]);
    }
  };

  const handleIngestUrls = async (urls: string[], path?: string) => {
    const ingestedUrls = (await ingestUrls(urls, path)) || [];
    if (urls) {
      setDocs((current) => [...current, ...ingestedUrls]);
    }
  };

  const handlePlanWorkflow = () => {
    //fucking nesting
    router.dismiss();
    router.dismiss();
    router.push({
      pathname: "/(root)/workflows/[id]",
      params: { id: chatId },
    });
  };

  return (
    <SafeAreaView className="flex-1 items-center" edges={["bottom"]}>
      <ScrollView>
        <View className="mb-2 flex w-full justify-between px-3 py-2">
          {!viewOnly && (
            <View className="flex">
              {!viewOnly && (
                <View className="mb-2">
                  <AddLink onIngestUrls={handleIngestUrls} />
                </View>
              )}

              <View className="-ml-4 flex pb-1">
                <Upload
                  labelClassName="flex-row gap-2 items-center w-full"
                  className="rounded-lg"
                  userId={userId}
                >
                  <Text className="text-xl">{t.upload}</Text>
                </Upload>
              </View>
            </View>
          )}

          <View>
            {transformToHierarchy(
              docs.map((doc) => ({
                ...doc,
                filePath: doc.filePath.split("/").slice(1).join("/"),
              })),
            ).map((node, index) => (
              <SourceItem
                key={index}
                node={node}
                chatId={chatId}
                userId={userId}
                onSetDocActive={handleSetDocActive}
                preview
              />
            ))}
          </View>

          <Drag />

          <View className="flex h-full flex-1">
            {docs.length > 0 && (
              <View className="mb-4 mt-4">
                <Text className="mb-1 text-xl font-medium">{t.selected}</Text>
                <Text className="text-muted-foreground/50 text-md">
                  {t.selectedTitle}
                </Text>
              </View>
            )}
            <DragndropEndPoint
              onDrop={(data) => {
                return data.node.doc.kind === "folder"
                  ? hadnleSetFolderActive(data.node.doc.id, true)
                  : handleSetDocActive(data.node.doc.id, true);
              }}
            >
              <View className="flex flex-1 justify-between">
                <View
                  className={cn(
                    "flex grow",
                    activeDocs.length === 0 && "min-h-full justify-between",
                  )}
                >
                  {activeDocs?.length > 0
                    ? transformToHierarchy(
                        activeDocs.map((doc) => ({
                          ...doc,
                          filePath: doc.filePath.split("/").slice(1).join("/"),
                        })),
                      ).map((node, index) => (
                        <SourceItem
                          key={index}
                          node={node}
                          chatId={chatId}
                          userId={userId}
                          onSetDocActive={handleSetDocActive}
                          preview
                          active
                        />
                      ))
                    : !viewOnly && (
                        <Text
                          className={cn(
                            "px-2 pt-20 text-center text-xl font-semibold",
                            dragging && "text-primary",
                          )}
                        >
                          {t.reorder}
                        </Text>
                      )}
                </View>
              </View>
            </DragndropEndPoint>
          </View>
        </View>
      </ScrollView>

      <Button
        size="lg"
        className="flex flex-row items-center justify-center rounded-full"
        onPress={handlePlanWorkflow}
      >
        <Text className="mr-2">{t.goToPlan}</Text>
        <ChevronForward color="#11181C" size={18} />
      </Button>
    </SafeAreaView>
  );
}
