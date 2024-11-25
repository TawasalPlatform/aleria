import { Buffer } from "buffer";
import React, { useEffect, useMemo, useState } from "react";
import { useColorScheme, useWindowDimensions, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { useSocketOn } from "@/socket/client";
import { DataPoint, useAudioRecorder } from "@siteed/expo-audio-stream";

import { urls } from "@/lib/env";
import { cn } from "@/lib/utils";

import { PauseIcon, Play, Podcast, Send, X } from "lucide-react-native";

import { Colors } from "@/constants/Colors";
import { Canvas, Rect } from "@shopify/react-native-skia";
import { AudioAnalysis } from "@siteed/expo-audio-stream";

interface AudioWaveformProps {
  analysisData?: AudioAnalysis;
  height: number;
  barWidth: number;
  gap: number;
  barColor?: string;
}

const AudioWaveform = ({
  analysisData,
  height,
  barWidth,
  gap,
  barColor = "#4ADE80",
}: AudioWaveformProps) => {
  const { width } = useWindowDimensions();
  const containerWidth = width - 16;

  const visiblePoints = useMemo(() => {
    if (!analysisData?.dataPoints?.length) return [];

    const maxVisiblePoints = Math.floor(containerWidth / (barWidth + gap));
    return analysisData.dataPoints.slice(-maxVisiblePoints);
  }, [analysisData?.dataPoints, containerWidth, barWidth, gap]);

  const normalizeAmplitude = (point: DataPoint, maxHeight: number) => {
    const rmsValue = point.features?.rms || 0;
    const energyValue = point.features?.energy || 0;
    const rawAmplitude = point.amplitude;

    const value = rmsValue * 0.6 + energyValue * 0.2 + rawAmplitude * 0.2;

    const { min, max } = analysisData?.amplitudeRange || { min: 0, max: 1 };
    const range = max - min || 1;

    return Math.max(4, ((value - min) / range) * maxHeight);
  };

  if (!visiblePoints.length) return null;

  return (
    <Canvas style={{ width: containerWidth, height }}>
      {visiblePoints.map((point, index) => {
        const normalizedHeight = normalizeAmplitude(point, height);
        const x = index * (barWidth + gap);
        const y = (height - normalizedHeight) / 2;

        return (
          <Rect
            key={index}
            x={x}
            y={y}
            width={barWidth}
            height={normalizedHeight}
            color={barColor}
          />
        );
      })}
    </Canvas>
  );
};

type RecordingStatus =
  | "idle"
  | "paused"
  | "saved"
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
  const colorScheme = useColorScheme();

  const {
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    durationMs,
    size,
    isRecording,
    isPaused,
    analysisData,
  } = useAudioRecorder({
    debug: true,
  });

  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRecording, isPaused]);

  const handleStart = async () => {
    let accumulatedData = new Uint8Array();
    let lastUploadTime = 0;
    const UPLOAD_INTERVAL = 5000;
    const VISUALIZATION_INTERVAL = 10;
    const POINTS_PER_INTERVAL = 60;

    const startResult = await startRecording({
      sampleRate: 48000,
      interval: VISUALIZATION_INTERVAL,
      enableProcessing: true,
      pointsPerSecond: POINTS_PER_INTERVAL,
      algorithm: "rms",
      features: {
        rms: true,
        energy: true,
      },
      onAudioStream: async (chunk) => {
        try {
          const newData = Buffer.from(chunk.data as string, "base64");
          const combined = new Uint8Array(
            accumulatedData.length + newData.length,
          );
          combined.set(accumulatedData);
          combined.set(newData, accumulatedData.length);
          accumulatedData = combined;

          const currentTime = Date.now();
          if (currentTime - lastUploadTime >= UPLOAD_INTERVAL) {
            const res = await fetch(`${urls().upload}/audio/chunks/${chatId}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/octet-stream",
              },
              body: accumulatedData,
            });
            const uploaded = await res.text();
            console.log("upload result", { uploaded });

            accumulatedData = new Uint8Array();
            lastUploadTime = currentTime;
          }
        } catch (e) {
          console.error(e);
        }
      },
    });
    return startResult;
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
    try {
      if (isPaused) {
        resumeRecording();
      } else {
        pauseRecording();
      }
    } catch (err) {
      console.error("Failed to toggle pause", err);
    }
  };

  const handleCancel = async () => {
    if (!isRecording) return;
    await stopRecording();
    setStatus("idle");
    setRecordingTime(0);
  };

  const formatSecondsToMinutes = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const getStatusText = () => {
    if (isRecording && !isPaused) return "Recording...";
    if (isPaused) return "Paused";
    if (status === "sending") return "Sending...";
    if (status === "sendingSuccess") return "Transcribing...";
    if (status === "transcribed") return "Transcribed";
    return "";
  };

  const text = getStatusText();

  const displayControls = isRecording || isPaused;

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
              <Podcast size={20} color={Colors[colorScheme ?? "dark"].text} />
              <Text>{t.calendar.record.start}</Text>
            </Button>
          </View>
        )}

      <View
        className={cn(
          "mb-2 flex flex-row items-center justify-between text-center text-xl",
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
          {displayControls && (
            <View className="flex flex-row items-center justify-center">
              <AudioWaveform
                analysisData={analysisData}
                height={150}
                barWidth={2}
                gap={1}
              />
            </View>
          )}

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
              {isPaused ? (
                <Play
                  className="ltr:pl-0.5 rtl:pr-0.5"
                  size={20}
                  color={Colors[colorScheme ?? "dark"].text}
                />
              ) : (
                <PauseIcon
                  size={20}
                  color={Colors[colorScheme ?? "dark"].text}
                />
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
