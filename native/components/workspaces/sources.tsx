import React from "react";
import { TouchableOpacity, View } from "react-native";

import { Text } from "@/components/ui/text";
import { transformToHierarchy } from "@/lib/dataroom/utils";
import { useTranslations } from "@/lib/i18n/provider";
import { StrippedDoc } from "@aleria/db";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DragndropContextProvider } from "../dataroom/dnd-context";
import { SourceItem } from "../dataroom/source-item";
import { Accordion } from "../ui/accordion";

export default function Sources({ sources }: { sources: StrippedDoc[] }) {
  const t = useTranslations();

  return (
    <GestureHandlerRootView>
      <DragndropContextProvider>
        <Accordion type="single" collapsible>
          <View className="border-none">
            <TouchableOpacity className="flex-row items-center pr-3">
              <Text className="mb-1 text-xl font-medium">
                {t.workspaces.sources.sources}
              </Text>
            </TouchableOpacity>
            <View>
              {transformToHierarchy(
                sources.map((doc) => ({
                  ...doc,
                  filePath: doc.filePath.split("/").slice(1).join("/"),
                })),
              ).map((node, index) => (
                <SourceItem key={index} node={node} preview />
              ))}
            </View>
          </View>
        </Accordion>
      </DragndropContextProvider>
    </GestureHandlerRootView>
  );
}
