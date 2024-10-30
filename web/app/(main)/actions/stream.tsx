"use client";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useTranslations } from "@/i18n/provider";
import { revalidate } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { Doc, ExtendedEvent } from "@aleria/db";
import { useParentSize } from "@cutting/use-get-parent-size";
import { flatten } from "lodash";
import {
  Check,
  ChevronDown,
  Loader2,
  PauseIcon,
  Play,
  Podcast,
  Send,
  X,
} from "lucide-react";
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

const TranscriptMessage = ({
  content,
  start,
  end,
  speaker,
}: {
  content: string;
  start: number;
  end: number;
  speaker: string;
}) => {
  // const messageTimeStamp = timestamp
  //   ? format(new Date(timestamp), "HH:mm")
  //   : null;

  return (
    <div className="bg-muted/50 group rounded-lg p-3 transition-all">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-muted-foreground text-xs font-medium">
            {speaker}
          </span>
          {/* <span className="text-muted-foreground/50 invisible text-xs transition-opacity group-hover:visible">
            {messageTimeStamp}
          </span> */}
        </div>
        {/* {messageTimeStamp && ( */}
        <p className="text-foreground text-sm">{content}</p>
        {/* )} */}
      </div>
    </div>
  );
};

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

export const Streaming = ({
  chatId,
  initChunks,
  userId,
  event,
}: {
  chatId: string;
  initChunks: Doc[];
  userId: string;
  event: ExtendedEvent;
}) => {
  const t = useTranslations();
  const ref = useRef<HTMLDivElement>(null);

  const chunks = flatten(
    initChunks.map(({ rawData }) => {
      if (rawData) {
        const json = JSON.parse(rawData);
        return json.segments;
      }
    }),
  );

  const { width } = useParentSize(ref);
  const [open, setOpen] = useState(chunks.length > 0 ? true : false);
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

  console.log("chunks", chunks);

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
              <Podcast size={20} /> {t.calendar.record.start}
            </Button>
            <p className="text-muted-foreground/50 text-xs">
              {t.calendar.record.startHint}
            </p>
          </div>
        )}

        <div className="mb-2 flex items-center justify-between text-xl">
          {getStatusText() && (
            <h2
              className={`font-medium ${status === "sendingSuccess" ? "animate-pulse" : ""}`}
            >
              {getStatusText()}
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
            {t.calendar.record.send}{" "}
            <Send size={18} className="ml-1 shrink-0" />
          </Button>
        )}
        {status === "sending" && (
          <Button disabled className="w-full">
            {t.calendar.record.sending}
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          </Button>
        )}
      </div>

      {chunks?.length > 0 && (
        <Collapsible open={open} onOpenChange={setOpen} className="mt-4">
          <CollapsibleTrigger asChild>
            <h2 className="mb-2 flex items-center align-middle text-xl font-medium hover:cursor-pointer">
              {t.calendar.record.transcriptOfRecording}
              <ChevronDown
                size={20}
                className={`ml-2 mt-1 transition-transform duration-200 ease-in-out ${
                  open ? "rotate-180" : ""
                }`}
              />
            </h2>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex max-h-full flex-col gap-1 text-sm">
              {chunks?.map(({ text, start, end, speaker }, i) => (
                <TranscriptMessage
                  key={i}
                  speaker={speaker}
                  content={text}
                  start={start}
                  end={end}
                />
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
};
