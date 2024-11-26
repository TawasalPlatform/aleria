import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useSocket } from "@/socket/client";
import { useHeaderHeight } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";
import { ChevronRight, Mic, MicOff } from "lucide-react-native";
import { RefObject, useContext, useState } from "react";
import { KeyboardAvoidingView, Platform, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  ScrollView,
} from "react-native-gesture-handler";
import { Button } from "../ui/button";
import { SpeechToTextContext } from "../voice";

export const ChatInput = ({
  chatId,
  scrollViewRef,
}: {
  chatId?: string;
  scrollViewRef: RefObject<ScrollView>;
}) => {
  const headerHeight = useHeaderHeight();
  const { isConnected, socket } = useSocket();
  const [inputValue, setInputValue] = useState("");

  const {
    startRecording,
    recognizedText,
    recording,
    isTranscribing,
    stopRecording,
  } = useContext(SpeechToTextContext);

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

  const longPress = Gesture.LongPress()
    .minDuration(50)
    .onStart(() => {
      startRecording();
      Haptics.impactAsync();
    })
    .onFinalize(() => {
      stopRecording(chatId);
      Haptics.notificationAsync();
    })
    .runOnJS(true);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={headerHeight + 70}
      className="my-2 flex w-full flex-row items-center gap-2 bg-none px-2"
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        {isConnected ? <Text>ws on</Text> : <Text>ws off</Text>}
        <View className="my-2 flex w-full flex-row items-center gap-2 bg-none px-2">
          <Input
            value={inputValue}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={() => handleSend(inputValue)}
            onChangeText={(value) => setInputValue(value)}
            placeholder="what do you want to share with me?"
            className="focus:border-primary w-auto flex-1 rounded-full bg-transparent"
          />
          {inputValue.length > 0 ? (
            <Button
              onPress={() => handleSend(inputValue)}
              className="h-12 w-12 rounded-full"
            >
              <ChevronRight stroke="#000" />
            </Button>
          ) : (
            <GestureDetector gesture={longPress}>
              <Button
                className={cn(
                  "h-12 w-12 rounded-full",
                  recording && "bg-primary/50",
                )}
              >
                {recording ? <MicOff stroke="#000" /> : <Mic stroke="#000" />}
              </Button>
            </GestureDetector>
          )}
        </View>
      </GestureHandlerRootView>
    </KeyboardAvoidingView>
  );
};
