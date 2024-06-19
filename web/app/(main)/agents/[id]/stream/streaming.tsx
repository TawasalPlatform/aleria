"use client";

// import { intervalToDuration } from "date-fns";

import { useAudioRecorder } from "react-audio-voice-recorder";

import { Chunk } from "@/app/(main)/agents/[id]/stream/actions";
import { useAgentEvents } from "@/components/chat/use-agent";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSocket } from "@/lib/chat/socket";
import { Check, Circle, PauseIcon, Podcast, Send } from "lucide-react";
import { useRef } from "react";
import { AudioVisualizer, LiveAudioVisualizer } from "react-audio-visualize";
import { toast } from "sonner";

// function secondsToTimestamp(seconds: number): string {
//   const milliseconds = Math.round(seconds * 1000);
//   const duration = intervalToDuration({ start: 0, end: milliseconds });
//
//   const zeroPad = (num: number) => String(num).padStart(2, "0");
//
//   const formatted = `${zeroPad(duration.hours || 0)}:${zeroPad(duration.minutes || 0)}:${zeroPad(duration.seconds || 0)}`;
//
//   return formatted;
// }

function formatSecondsToMinutes(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export const Streaming = ({
  agentId,
  initChunks,
  userId,
}: {
  agentId: string;
  initChunks: Chunk[];
  userId: string;
}) => {
  // const {
  //   startRecording,
  //   stopRecording,
  //   micAvailable,
  //   serverAvailable,
  //   text,
  //   chunks,
  // } = useWhisper(agentId, initChunks);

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
    mediaRecorder,
    recordingBlob,
  } = recorder;

  const handleAudioSave = async (blob: Blob) => {
    toast.success("sending to transcript...");
    const formData = new FormData();

    formData.append("audio", blob);
    formData.append("agentId", agentId);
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

  const socket = useSocket();
  useAgentEvents(agentId, socket);

  return (
    <>
      <div className="h-full w-full space-y-2 overflow-y-auto p-2 px-4 text-sm">
        <div className="bg-background sticky top-0 w-full">
          <div className="mb-2 flex w-full items-center justify-between">
            {isRecording && (
              <Button
                onClick={togglePauseResume}
                variant="ghost"
                size="icon"
                className="text-muted-foreground -ml-2"
              >
                {isPaused ? (
                  <Circle className="text-red-500" size={20} />
                ) : (
                  <PauseIcon size={20} />
                )}
              </Button>
            )}

            {!isRecording && (
              <Button
                onClick={startRecording}
                disabled={isRecording}
                variant="ghost"
                className="text-primary -ml-4 gap-1"
              >
                {!recordingBlob && (
                  <>
                    <Podcast size={20} /> Start listening
                  </>
                )}
              </Button>
            )}

            {recordingTime > 0 && (
              <h2 className="animate-pulse text-center text-4xl font-bold ordinal slashed-zero tabular-nums">
                {formatSecondsToMinutes(recordingTime)}
              </h2>
            )}

            {isRecording && (
              <Button
                onClick={async () => {
                  stopRecording();

                  toast.info("saving...");
                }}
                variant="ghost"
                size="icon"
                className="text-muted-foreground -mr-2"
              >
                <Check size={20} />
              </Button>
            )}
            {recordingBlob && (
              <Button
                onClick={async () => {
                  await handleAudioSave(recordingBlob);
                }}
                variant="ghost"
                size="icon"
                className="text-muted-foreground -mr-2"
              >
                <Send size={20} />
              </Button>
            )}
          </div>
          {recordingBlob && (
            <Textarea
              placeholder="Add context for the conversation"
              ref={contextRef}
            />
          )}

          <div className="mt-4">
            {recorder.mediaRecorder && (
              <LiveAudioVisualizer
                mediaRecorder={recorder.mediaRecorder}
                width={400}
                height={180}
                maxDecibels={10}
                barColor="#00ff00"
                barWidth={1}
              />
            )}

            {recordingBlob && (
              <AudioVisualizer
                blob={recordingBlob}
                width={400}
                height={180}
                barWidth={1}
                gap={10}
                barColor="#00ff00"
              />
            )}
          </div>
        </div>
        <div className="max-h-full pt-12">
          {initChunks.map(({ content }, i) => (
            <p key={content + i}>{content}</p>
          ))}
        </div>
      </div>
    </>
  );
};
