import { ChevronRight, Image as ImageIcon, Mic, MicOff, X } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useSocket } from "@/socket/client";
import { useHeaderHeight } from "@react-navigation/elements";
import * as FileSystem from "expo-file-system";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { RefObject, useContext, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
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
  const [images, setImages] = useState<string[]>([]);

  const handleSelectImage = async () => {
    (async () => {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
    if (images.length >= 5) return;

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5 - images.length,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map((asset) => asset.uri)]);
    }
  };

  const handleRemoveImage = (uri: string) => {
    setImages((prevImages) => prevImages.filter((img) => img !== uri));
  };

  const headerHeight = useHeaderHeight();
  const { socket } = useSocket();
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const { startRecording, recording, stopRecording } =
    useContext(SpeechToTextContext);

  const { interrupted, setStop } = useTextToSpeech();

  const handleSend = async (value: string) => {
    if (!inputValue.trim() && images.length === 0) return;

    const baseUrl = process.env.EXPO_PUBLIC_UPLOAD_URL;

    const attachments = await Promise.all(
      images.map(async (uri) => {
        const response = await FileSystem.uploadAsync(
          `${baseUrl}/attachment`,
          uri,
          {
            uploadType: FileSystem.FileSystemUploadType.MULTIPART,
            fieldName: "attachment",
          },
        );

        return JSON.parse(response.body).result;
      }),
    );
    const payload = {
      chatId,
      model: "aleria",
      content: value,
      role: "user",
      attachments,
    };
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: false });
    }
    socket?.emit("message_send", payload);
    setInputValue("");
    setImages([]);
  };

  const [height, setHeight] = useState(36);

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
      className="bg-bacground my-2 flex w-full flex-col items-start gap-2 px-2"
    >
      {images.length > 0 && (
        <ScrollView horizontal>
          <View className="flex flex-row gap-2">
            {images.map((uri, index) => (
              <View key={index} className="relative">
                <Image className="h-20 w-20 rounded-xl" source={{ uri }} />
                <Pressable
                  onPress={() => handleRemoveImage(uri)}
                  className="bg-foreground/50 absolute right-1 top-1 rounded-full p-1"
                >
                  <X size={16} className="text-white" />
                </Pressable>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <View
        className={cn(
          "border-input w-full flex-row items-end rounded-3xl border bg-transparent p-1.5",
          recording && "items-center",
          isFocused && "border-primary",
          height < 40 && "rounded-full",
        )}
      >
        <View className="flex-1 flex-row items-end">
          <Button
            variant="ghost"
            size="icon"
            onPress={handleSelectImage}
            className="h-12 w-12 rounded-full"
          >
            <ImageIcon className="text-muted-foreground" size={20} />
          </Button>

          <TextInput
            value={inputValue}
            onChangeText={(value) => setInputValue(value)}
            onSubmitEditing={() => handleSend(inputValue)}
            multiline={true}
            textAlignVertical="center"
            returnKeyType="send"
            blurOnSubmit={false}
            placeholder={
              recording ? "listening.." : "what do you want to share with me?"
            }
            className={cn(
              "placeholder:text-foreground text-foreground mb-1 w-auto flex-1 bg-transparent text-xl",
              recording && "font-semibold",
            )}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onContentSizeChange={(event) => {
              setHeight(event.nativeEvent.contentSize.height);
            }}
            style={{
              minHeight: 36,
              height: Math.max(36, height),
            }}
          />

          {inputValue.length > 0 || images.length > 0 ? (
            <Button
              size="icon"
              onPress={() => handleSend(inputValue)}
              className="h-12 w-12 rounded-full"
            >
              <ChevronRight stroke="#000" size={20} />
            </Button>
          ) : (
            <Button
              size="icon"
              className="h-12 w-12 rounded-full"
              onPress={recording ? handleStopRecording : handleStartRecording}
            >
              {recording ? (
                <MicOff className="text-slate-900" size={20} />
              ) : (
                <Mic className="text-slate-900" size={20} />
              )}
            </Button>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};
