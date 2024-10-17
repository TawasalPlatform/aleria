"use client";

import { useParentSize } from "@cutting/use-get-parent-size";
import { useAudioRecorder } from "react-audio-voice-recorder";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import {
  Check,
  ChevronDown,
  PauseIcon,
  Play,
  Podcast,
  Send,
  X,
} from "lucide-react";
import { useRef } from "react";
import { AudioVisualizer, LiveAudioVisualizer } from "react-audio-visualize";
import { toast } from "sonner";
import { Chunk } from "../calendar/actions";

function formatSecondsToMinutes(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export const Streaming = ({
  chatId,
  initChunks,
  userId,
}: {
  chatId: string;
  initChunks: Chunk[];
  userId: string;
}) => {
  const t = useTranslations();
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useParentSize(ref);

  const recorder = useAudioRecorder({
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
  } = recorder;

  const handleAudioSave = async (blob: Blob) => {
    toast.success(t.calendar.record.sending);
    const formData = new FormData();

    formData.append("audio", blob);
    formData.append("chatId", chatId);
    formData.append("userId", userId);
    if (contextRef?.current?.value) {
      formData.append("context", contextRef?.current?.value);
    }
    console.log(contextRef?.current?.value);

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
        toast.success(t.calendar.record.sendingSuccess);
      }

      return res;
    } catch (err) {
      console.error(
        t.format(t.calendar.record.sendingError, { error: `${err}` }),
      );

      throw err;
    }
  };

  const contextRef = useRef<HTMLTextAreaElement>(null);

  useSocketOn("audio_transcripted", () => {
    revalidate(`/calendar/[eventId]`);
  });

  return (
    <div>
      <div ref={ref}>
        {!isRecording && !recordingBlob && (
          <div className="flex flex-col gap-1 text-center">
            <Button
              onClick={startRecording}
              disabled={isRecording}
              variant="outline"
              className="w-full gap-1"
            >
              {!recordingBlob && (
                <>
                  <Podcast size={20} /> {t.calendar.record.start}
                </>
              )}
            </Button>
            <p className="text-muted-foreground/50 text-xs">
              {t.calendar.record.startHint}
            </p>
          </div>
        )}

        <div className="mb-2 flex items-center justify-between text-xl">
          {isRecording && !isPaused && (
            <h2 className="animate-pulse font-medium">
              {t.calendar.record.recording}
            </h2>
          )}
          {isRecording && isPaused && (
            <h2 className="font-medium">{t.calendar.record.paused}</h2>
          )}
          {recordingBlob && (
            <h2 className="font-medium">{t.calendar.record.recordingSaved}</h2>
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
              onClick={togglePauseResume}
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
                  <Play size={20} className="mr-1" />{" "}
                  {t.calendar.record.continue}
                </>
              ) : (
                <>
                  <PauseIcon size={20} className="mr-1" />{" "}
                  {t.calendar.record.pause}
                </>
              )}
            </Button>

            <Button className="w-full" onClick={async () => stopRecording()}>
              <Check size={20} className="mr-1 shrink-0" />{" "}
              {t.calendar.record.save}
            </Button>
          </div>
        )}

        {recordingBlob && (
          <Button
            onClick={async () => {
              await handleAudioSave(recordingBlob);
            }}
            className="w-full"
          >
            {t.calendar.record.send}{" "}
            <Send size={18} className="ml-1 shrink-0" />
          </Button>
        )}
      </div>

      {initChunks?.length > 0 && (
        <Collapsible className="mt-4">
          <CollapsibleTrigger asChild>
            <h2 className="mb-2 flex items-center align-middle text-xl font-medium hover:cursor-pointer">
              {t.calendar.record.transcriptOfRecording}{" "}
              <ChevronDown className="mt-1" />
            </h2>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex max-h-full flex-col gap-1 text-sm">
              {initChunks?.map(({ content }, i) => (
                <p key={content + i}>{content}</p>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
};
