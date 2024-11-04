"use client";

import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { ExtendedEvent } from "@aleria/db";
import { useParentSize } from "@cutting/use-get-parent-size";
import { Check, PauseIcon, Play, Podcast, Send, X } from "lucide-react";
import { useRef, useState } from "react";
import { AudioVisualizer, LiveAudioVisualizer } from "react-audio-visualize";
import { useAudioRecorder } from "react-audio-voice-recorder";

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
  });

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

  const handleAudioSave = async (blob: Blob) => {
    setStatus("sending");
    const formData = new FormData();

    formData.append("audio", blob);
    formData.append("chatId", chatId);
    formData.append("userId", userId);
    const eventContext = `${event?.title} event. Purpose ${event?.purpose}; Agenda: ${event?.agenda}; Attendees: ${event?.attendees}; News ${event?.news}; Related sources: ${event?.related};`;
    formData.append("context", eventContext);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/audio`,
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

  const handleSave = () => {
    stopRecording();
    setStatus("saved");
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
      {!isRecording && !recordingBlob && (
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
          recordingTime > 0 ? "justify-between" : "justify-center",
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
        {recordingTime > 0 && (
          <h2 className="animate-pulse ordinal slashed-zero tabular-nums">
            {formatSecondsToMinutes(recordingTime)}
          </h2>
        )}
      </div>

      <div className="my-2 flex justify-center">
        {recorder.mediaRecorder && (
          <LiveAudioVisualizer
            mediaRecorder={recorder.mediaRecorder}
            width={width}
            height={100}
            maxDecibels={10}
            barColor="#00ff00"
            barWidth={1}
          />
        )}

        {recordingBlob && (
          <AudioVisualizer
            blob={recordingBlob}
            width={width!}
            height={100}
            barWidth={1}
            gap={10}
            barColor="#00ff00"
          />
        )}
      </div>

      {isRecording && (
        <div className="flex justify-between gap-2">
          <Button
            className="w-full border-red-400 text-red-500"
            onClick={handleCancel}
            variant="outline"
          >
            <X className="mr-1" size={20} />
            {t.calendar.record.cancel}
          </Button>

          <Button
            onClick={togglePauseResume}
            className="w-full"
            variant="outline"
          >
            {isPaused ? (
              <>
                <Play size={20} className="mr-1" /> {t.calendar.record.continue}
              </>
            ) : (
              <>
                <PauseIcon size={20} className="mr-1" />{" "}
                {t.calendar.record.pause}
              </>
            )}
          </Button>

          <Button className="w-full" onClick={handleSave}>
            <Check size={20} className="mr-1 shrink-0" />{" "}
            {t.calendar.record.save}
          </Button>
        </div>
      )}

      {recordingBlob && status === "saved" && (
        <Button
          onClick={async () => {
            await handleAudioSave(recordingBlob);
          }}
          className="w-full"
        >
          {t.calendar.record.send} <Send size={18} className="ml-1 shrink-0" />
        </Button>
      )}
    </div>
  );
};
