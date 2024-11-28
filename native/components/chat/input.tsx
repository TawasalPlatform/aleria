import { Input } from "@/components/ui/input";
import { ChevronRight, Mic, MicOff } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useSocket } from "@/socket/client";
import { useHeaderHeight } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";
import { RefObject, useContext, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Button } from "../ui/button";
import { SpeechToTextContext } from "../voice";
import { useTextToSpeech } from "../voice/tts";

export const ChatInput = ({
  chatId,
  scrollViewRef,
}: {
  chatId?: string;
  scrollViewRef: RefObject<ScrollView>;
}) => {
  const headerHeight = useHeaderHeight();
  const { socket } = useSocket();
  const [inputValue, setInputValue] = useState("");

  const { startRecording, recording, stopRecording } =
    useContext(SpeechToTextContext);

  const { interrupted, setStop } = useTextToSpeech();

  const handleSend = (value: string) => {
    if (!inputValue.trim()) return;

    const payload = {
      chatId,
      model: "aleria",
      content: value,
      role: "user",
    };
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: false });
    }
    socket?.emit("message_send", payload);
    setInputValue("");
  };

  const [height, setHeight] = useState(42);

  const handleStartRecording = () => {
    setStop(true);
    interrupted.current = true;
    startRecording();
    Haptics.impactAsync();
  };

  const handleStopRecording = () => {
    setStop(false);
    interrupted.current = false;
    stopRecording();
    Haptics.notificationAsync();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={
        (headerHeight > 0 ? headerHeight + 6 : headerHeight) + 70
      }
      className="my-2 flex w-full flex-row items-center bg-none px-2"
    >
      <View className="flex w-full flex-row items-end gap-2 bg-none px-2">
        <Input
          value={inputValue}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={() => handleSend(inputValue)}
          onChangeText={(value) => setInputValue(value)}
          placeholder={
            recording ? "listening.." : "what do you want to share with me?"
          }
          className={cn(
            "focus:border-primary w-auto flex-1 rounded-3xl bg-transparent !pt-3",
            recording && "text-xl font-semibold",
          )}
          multiline={true}
          textAlignVertical="center"
          onContentSizeChange={(event) => {
            setHeight(event.nativeEvent.contentSize.height);
          }}
          //fix multiline start to jump if smaller
          style={{
            minHeight: 42,
            height: Math.max(42, height),
          }}
        />
        {inputValue.length > 0 ? (
          <Button
            size="icon"
            onPress={() => handleSend(inputValue)}
            className="h-12 w-12 rounded-full text-center"
          >
            <ChevronRight stroke="#000" size={20} />
          </Button>
        ) : (
          <Button
            size="icon"
            className={cn("h-12 w-12 rounded-full")}
            onPress={() =>
              recording ? handleStopRecording() : handleStartRecording()
            }
          >
            {recording ? (
              <MicOff className="text-slate-900" size={20} />
            ) : (
              <Mic className="text-slate-900" size={20} />
            )}
          </Button>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};
