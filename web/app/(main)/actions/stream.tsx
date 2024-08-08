"use client";

import { useParentSize } from "@cutting/use-get-parent-size";
import { useAudioRecorder } from "react-audio-voice-recorder";

import { Chunk } from "@/app/(main)/chats/[id]/stream/actions";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
    toast.success("sending to transcript...");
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
        toast.success("successfully sent to transcript, processing");
      }

      return res;
    } catch (err) {
      console.error(`uploading file: ${err}`);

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
                  <Podcast size={20} /> Start recording
                </>
              )}
            </Button>
            <p className="text-muted-foreground/50 text-xs">
              start recording to have transcript and reflectia after
            </p>
          </div>
        )}

        <div className="mb-2 flex items-center justify-between text-xl">
          {isRecording && !isPaused && (
            <h2 className="animate-pulse font-medium">Recording...</h2>
          )}
          {isRecording && isPaused && <h2 className="font-medium">Paused</h2>}
          {recordingBlob && <h2 className="font-medium">Recording saved</h2>}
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
              Cancel
            </Button>

            <Button
              onClick={togglePauseResume}
              className="w-full"
              variant="outline"
            >
              {isPaused ? (
                <>
                  <Play size={20} className="mr-1" /> Continue
                </>
              ) : (
                <>
                  <PauseIcon size={20} className="mr-1" /> Pause
                </>
              )}
            </Button>

            <Button className="w-full" onClick={async () => stopRecording()}>
              <Check size={20} className="mr-1 shrink-0" /> Save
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
            Send <Send size={18} className="ml-1 shrink-0" />
          </Button>
        )}
      </div>

      {initChunks?.length > 0 && (
        <Collapsible className="mt-4">
          <CollapsibleTrigger asChild>
            <h2 className="mb-2 flex items-center align-middle text-xl font-medium hover:cursor-pointer">
              Transcript of recording <ChevronDown className="mt-1" />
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
