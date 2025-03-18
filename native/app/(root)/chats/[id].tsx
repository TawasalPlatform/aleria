import { getChat } from "@/components/chat/actions";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

export const kindToRoute = {
  meeting: "calendar",
  workflow: "workflows",
  dataroom: "dataroom",
  notes: "notes",
  // mail: "mail",
} as const;

export default function ChatPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useEffect(() => {
    const loadChat = async () => {
      try {
        const chat = await getChat(id);
        const chatKind = chat?.kind;
        if (!chatKind || chatKind === "mail" || chatKind === "docx") {
          router.back();
          return;
        }
        router.replace(`/${kindToRoute[chatKind]}/${id}`);
      } catch (e) {
        router.back();
      }
    };
    loadChat();
  }, []);
  return <></>;
}
