import { useSocket } from "@/socket/client";
import { Audio } from "expo-av";
import { Recording } from "expo-av/build/Audio";
import React, {
  FC,
  PropsWithChildren,
  createContext,
  useCallback,
  useState,
} from "react";

interface ISTT {
  recognizedText: string;
  startRecording: () => Promise<void>;
  stopRecording: (chatId?: string) => Promise<void>;
  recording: Recording | undefined;
  clearText: () => void;
  isTranscribing: boolean;
  isConnected: boolean;
}

export const SpeechToTextContext = createContext<ISTT>({
  recognizedText: "",
  startRecording: () => Promise.resolve(),
  stopRecording: (chatId?: string) => Promise.resolve(undefined),
  recording: undefined,
  clearText: () => {},
  isTranscribing: false,
  isConnected: false,
});

export const getTranscript = async (fileUri: string, context?: string) => {
  const formData = new FormData();

  // Use the file URI directly in the FormData object
  formData.append("file", {
    uri: fileUri,
    type: "audio/wav",
    name: "audio.wav",
  } as unknown as Blob);

  formData.append(
    "request",
    JSON.stringify({ initial_prompt: "your name is aleria" }),
  );

  try {
    return await fetch(
      `${process.env.EXPO_PUBLIC_STT_URL}/api/v1/audio/transcribe`,
      {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
  } catch (error) {
    console.log(error);
  }
};

const SpeechToTextProvider: FC<PropsWithChildren> = ({ children }) => {
  const [recognizedText, setRecognizedText] = useState<string>("");
  const [recording, setRecording] = useState<Recording>();
  const [permissionResponse, requestPermission] = Audio.usePermissions();
  const [isTranscribing, setIsTranscribing] = useState(false);

  const { socket } = useSocket();

  const clearText = useCallback(() => setRecognizedText(""), []);

  const transcribeWithWhisper = (uri: string, chatId?: string) =>
    new Promise(async (resolve, reject) => {
      try {
        setIsTranscribing(true);

        const response = await getTranscript(uri);
        const { result } = await response?.json();

        console.log("Transcribe with wisper", result);

        if (typeof result === "string" && result) {
          setRecognizedText(result || "");

          setIsTranscribing(false);

          const payload = {
            chatId: chatId ? chatId : null,
            model: "aleria_voice",
            content: result,
            role: "user",
          };

          socket?.emit("message_send", payload);

          resolve(result);
        } else {
          reject("error transcribing audio");
        }
      } catch (error) {
        console.error("Error transcribing audio:", error);
        setIsTranscribing(false);
        reject(error);
      }
    });

  async function startRecording() {
    try {
      if (permissionResponse?.status !== "granted") {
        console.log("Requesting permission..");
        await requestPermission();
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      console.log("Starting recording..");
      const { recording } = await Audio.Recording.createAsync({
        ios: {
          extension: ".wav",
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 256000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        android: {
          extension: ".wav",
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 256000,
        },
        web: {},
      });
      setRecording(recording);
      console.log("Recording started");
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  }

  async function stopRecording(chatId?: string) {
    console.log("Stopping recording..");
    setRecording(undefined);
    await recording?.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });
    const uri = recording?.getURI();
    console.log(
      `Recording stopped and stored at ${uri}. sending to transcription`,
    );

    await transcribeWithWhisper(uri as string, chatId);
    setRecording(undefined);
  }

  const contextValue = {
    recognizedText,
    startRecording,
    stopRecording,
    recording,
    clearText,
    isTranscribing,
    isConnected: socket?.connected || false,
  };

  return (
    <SpeechToTextContext.Provider value={contextValue}>
      {children}
    </SpeechToTextContext.Provider>
  );
};

export default SpeechToTextProvider;
