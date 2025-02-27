import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { urls } from "@/lib/env";
import { useTranslations } from "@/lib/i18n/provider";
import { PauseIcon, Play, Podcast, Send, X } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useSocketOn } from "@/socket/client";
import { RecordingPresets, useAudioRecorder } from "expo-audio";
import React, { useEffect, useState } from "react";
import { View } from "react-native";

type RecordingStatus =
  | "idle"
  | "recording"
  | "paused"
  | "sending"
  | "sendingSuccess"
  | "transcribed";

export default function Recording({
  chatId,
  userId,
  onTranscribed,
}: {
  chatId: string;
  userId: string;
  onTranscribed: () => void;
}) {
  const t = useTranslations();

  const {
    record: startRecording,
    stop: stopRecording,
    isRecording,
    pause,
    getStatus,
  } = useAudioRecorder(RecordingPresets.HIGH_QUALITY, (status) => {
    console.log("Recording status changed", status);
  });

  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRecording]);

  const handleStart = async () => {
    await startRecording();
  };

  const handleSend = async () => {
    await stopRecording();

    setStatus("sending");

    try {
      const formData = new FormData();
      formData.append("chatId", chatId);
      formData.append("userId", userId);
      const response = await fetch(`${urls().jobs}/transcript`, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      const res = await response.json();

      if (res?.result === "ok") {
        setStatus("sendingSuccess");
        onTranscribed();
      }
    } catch (err: any) {
      console.error("Failed to save audio", err, err.message);
      setStatus("idle");
    }
  };

  const togglePauseResume = async () => {
    if (status === "paused") {
      setStatus("paused");
      await pause();
    } else {
      await startRecording();
    }
  };

  const handleCancel = async () => {
    if (!isRecording) return;
    await stop();
    setStatus("idle");
    setRecordingTime(0);
  };

  const formatSecondsToMinutes = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const getStatusText = () => {
    if (isRecording) return "Recording...";
    if (status === "sending") return "Sending...";
    if (status === "sendingSuccess") return "Transcribing...";
    if (status === "paused") return "Paused";
    if (status === "transcribed") return "Transcribed";
    return "";
  };

  const text = getStatusText();

  const displayControls = isRecording;

  useSocketOn("audio_transcripted", async (data: { chatId: string }) => {
    if (data.chatId === chatId) {
      setStatus("transcribed");
      try {
        onTranscribed();
      } catch (error) {
        console.error("Failed to revalidate:", error);
      }
    }
  });

  return (
    <View className="p-1">
      {/* {__DEV__ && (
        <>
          <Text>isRecording: {`${isRecording}`}</Text>
          <Text>isPaused: {`${isPaused}`}</Text>
          <Text>status: {`${status}`}</Text>
          <Text>duration: {`${durationMs}`}</Text>
          <Text>size: {`${size}`}</Text>
        </>
      )} */}

      {!displayControls &&
        status !== "sending" &&
        status !== "sendingSuccess" && (
          <View className="flex flex-row justify-center">
            <Button
              onPress={handleStart}
              disabled={isRecording}
              variant="outline"
              className="border-primary flex flex-row items-center gap-1 rounded-2xl"
              size="lg"
            >
              <Podcast size={20} className="text-foreground" />
              <Text>{t.start}</Text>
            </Button>
          </View>
        )}

      <View
        className={cn(
          "flex flex-row items-center justify-between text-center text-xl",
        )}
      >
        {text && (
          <Text
            className={cn(
              "font-medium",
              (status === "sendingSuccess" || status === "sending") &&
                "animate-pulse",
            )}
          >
            {text}
          </Text>
        )}
        {displayControls && (
          <Text className="animate-pulse ordinal slashed-zero tabular-nums">
            {formatSecondsToMinutes(recordingTime)}
          </Text>
        )}
      </View>

      {displayControls && (
        <>
          <View className="flex flex-row items-center justify-between gap-2">
            <Button
              className="flex-1 rounded-2xl border-red-400 text-red-500"
              onPress={handleCancel}
              variant="outline"
            >
              <X size={20} color="#ef4444" />
            </Button>

            <Button
              onPress={togglePauseResume}
              className="flex-1 flex-row items-center rounded-2xl"
              variant="outline"
            >
              {status === "paused" ? (
                <Play
                  className="text-foreground ltr:pl-0.5 rtl:pr-0.5"
                  size={20}
                />
              ) : (
                <PauseIcon size={20} className="text-foreground" />
              )}
            </Button>

            <Button
              className="flex-1 flex-row items-center rounded-2xl"
              onPress={handleSend}
            >
              <Send size={18} color={Colors["light"].text} />
            </Button>
          </View>
        </>
      )}
    </View>
  );
}
