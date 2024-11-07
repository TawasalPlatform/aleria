"use client";

import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { ExtendedEvent } from "@aleria/db";
import { useParentSize } from "@cutting/use-get-parent-size";
import { PauseIcon, Play, Podcast, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LiveAudioVisualizer } from "react-audio-visualize";
import { useAudioRecorder } from "./use-audio-recorder";

type RecordingStatus =
  | "idle"
  | "paused"
  | "saved"
  | "sending"
  | "sendingSuccess"
  | "transcribed";

function formatSecondsToMinutes(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

const useCustomAudioRecorder = (config?: {
  noiseSuppression?: boolean;
  echoCancellation?: boolean;
  timeslice?: number;
}) => {
  const [isRecordCanceled, setIsRecordCanceled] = useState(false);

  const recorder = useAudioRecorder(config);

  const cancelRecording = () => {
    recorder.stopRecording();
    setIsRecordCanceled(true);
  };

  if (recorder.isRecording && isRecordCanceled) {
    setIsRecordCanceled(false);
  }

  return {
    ...recorder,
    cancelRecording,
    recordingBlob: isRecordCanceled ? undefined : recorder.recordingBlob,
  };
};

export const Recording = ({
  chatId,
  userId,
  event,
  className,
}: {
  chatId: string;
  userId: string;
  event: ExtendedEvent;
  className?: string;
}) => {
  const t = useTranslations();

  const [status, setStatus] = useState<RecordingStatus>("idle");

  const recorder = useCustomAudioRecorder({
    noiseSuppression: true,
    echoCancellation: true,
    timeslice: 5000,
  });

  useEffect(() => {
    if (!recorder.mediaRecorder) return;

    recorder.mediaRecorder.ondataavailable = async (audioChunk) => {
      await fetch(
        `${process.env.NEXT_PUBLIC_UPLOAD_URL}/audio/chunks/${chatId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
          },
          mode: "no-cors", // fixme
          body: audioChunk.data,
        },
      );
    };
  }, [recorder.mediaRecorder]);

  const {
    isPaused,
    isRecording,
    recordingTime,
    startRecording,
    stopRecording,
    togglePauseResume,
    recordingBlob,
    cancelRecording,
  } = recorder;

  const handleAudioSave = async () => {
    setStatus("sending");
    stopRecording();
    const formData = new FormData();

    formData.append("chatId", chatId);
    formData.append("userId", userId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/transcript`,
        {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        },
      );

      const res = await response.json();

      if (res?.result === "ok") {
        setStatus("sendingSuccess");
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  useSocketOn("audio_transcripted", async (data: { chatId: string }) => {
    if (data.chatId === chatId) {
      setStatus("transcribed");
      try {
        await revalidate(`/calendar/[eventId]`);
      } catch (error) {
        console.error("Failed to revalidate:", error);
      }
    }
  });

  const handleCancel = () => {
    cancelRecording();
  };

  const getStatusText = () => {
    if (isRecording && !isPaused) return t.calendar.record.recording;
    if (isRecording && isPaused) return t.calendar.record.paused;
    if (status === "sending") return t.calendar.record.sending;
    if (status === "sendingSuccess") return t.calendar.record.sendingSuccess;
    if (status === "transcribed") return t.calendar.record.transcribed;
    if (recordingBlob) return t.calendar.record.recordingSaved;
    return "";
  };

  const ref = useRef<HTMLDivElement>(null);
  const { width } = useParentSize(ref);

  const text = getStatusText();

  return (
    <div className={className} ref={ref}>
      {!isRecording && status !== "sending" && status !== "sendingSuccess" && (
        <div className="flex w-full justify-center">
          <Button
            onClick={startRecording}
            disabled={isRecording}
            variant="outline"
            className="border-primary"
            size="lg"
          >
            <Podcast size={20} className="mr-1" /> {t.calendar.record.start}
          </Button>
        </div>
      )}

      <div
        className={cn(
          "mb-2 flex items-center text-center text-xl",
          recordingTime > 0 && isRecording
            ? "justify-between"
            : "justify-center",
        )}
      >
        {text && (
          <h2
            className={cn(
              "font-medium",
              (status === "sendingSuccess" || status === "sending") &&
                "animate-pulse",
            )}
          >
            {text}
          </h2>
        )}
        {recordingTime > 0 && isRecording && (
          <h2 className="animate-pulse ordinal slashed-zero tabular-nums">
            {formatSecondsToMinutes(recordingTime)}
          </h2>
        )}
      </div>

      <div className="my-2 flex justify-center">
        {recorder.mediaRecorder && isRecording && (
          <LiveAudioVisualizer
            mediaRecorder={recorder.mediaRecorder}
            width={width}
            height={100}
            maxDecibels={10}
            barColor="#00ff00"
            barWidth={1}
          />
        )}
      </div>

      {isRecording && (
        <div className="flex items-center justify-between gap-2">
          <Button
            className="w-full border-red-400 text-red-500"
            onClick={handleCancel}
            variant="outline"
          >
            <X size={20} />
            <span className="ml-1 hidden md:block">
              {t.calendar.record.cancel}
            </span>
          </Button>

          <Button
            onClick={togglePauseResume}
            className="w-full"
            variant="outline"
          >
            {isPaused ? (
              <>
                <Play className="ltr:pl-0.5 rtl:pr-0.5" size={20} />
                <span className="ml-1 hidden md:block">
                  {t.calendar.record.continue}
                </span>
              </>
            ) : (
              <>
                <PauseIcon size={20} />
                <span className="ml-1 hidden md:block">
                  {t.calendar.record.pause}
                </span>
              </>
            )}
          </Button>

          <Button
            className="w-full"
            onClick={async () => {
              await handleAudioSave();
            }}
          >
            <>
              <Send size={18} />
              <span className="ml-1 hidden md:block">
                {t.calendar.record.send}
              </span>
            </>
          </Button>
        </div>
      )}
    </div>
  );
};
