import { Input } from "@/components/ui/input";
import { useSocket } from "@/socket/client";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { Button } from "../ui/button";

export const ChatInput = ({ chatId }: { chatId?: string }) => {
  const { isConnected, socket } = useSocket();
  const [inputValue, setInputValue] = useState("");

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={70}
      className="mx-2 my-2 flex w-full flex-row items-center gap-2 bg-none"
    >
      <Input
        value={inputValue}
        onChangeText={(value) => setInputValue(value)}
        placeholder="what do you want to share with me?"
        className="focus:border-primary rounded-full bg-transparent"
      />
      <Button
        onTouchEnd={() => {
          const payload = {
            chatId,
            feed: chatId ? false : true,
            model: "aleria",
            content: inputValue,
            role: "user",
          };

          socket?.emit("message_send", payload);
        }}
        className="rounded-full"
      >
        <ChevronRight stroke="#000" />
      </Button>
    </KeyboardAvoidingView>
  );
};
