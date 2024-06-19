"use client";

// import { intervalToDuration } from "date-fns";

import { useAudioRecorder } from "react-audio-voice-recorder";

import { Chunk } from "@/app/(main)/agents/[id]/stream/actions";
import { useAgentEvents } from "@/components/chat/use-agent";
import { Button } from "@/components/ui/button";
import { useSocket } from "@/lib/chat/socket";
import { Check, Circle, PauseIcon, Send } from "lucide-react";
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
    console.log("saving");
    const formData = new FormData();

    formData.append("audio", blob);
    formData.append("agentId", agentId);
    formData.append("userId", userId);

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

  const socket = useSocket();
  useAgentEvents(agentId, socket);

  return (
    <div className="w-full">
      <div className="bg-none">
        {/* <Button
          variant="ghost"
          disabled={!serverAvailable}
          className={cn(micAvailable && "text-primary animate-pulse")}
          onClick={micAvailable ? stopRecording : startRecording}
        >
          <Podcast size={16} className="mr-2" />
          {micAvailable ? "Stop streaming" : "Start streaming"}
        </Button> */}
      </div>
      <div className="max-h-full w-full space-y-2 overflow-scroll p-2 px-4 text-sm">
        <div className="w-full">
          <div className="flex w-full items-center justify-between">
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
                size="icon"
                className="-ml-2"
              >
                <Circle size={20} className="text-red-500" />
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

                  toast.success("sending to transcript...");
                }}
                variant="ghost"
                size="icon"
                className="text-muted-foreground -mr-2"
              >
                <Send size={20} />
              </Button>
            )}
          </div>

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
        {/* {chunks.map(({ text, timestamp }) => (
          <p key={String(timestamp + text)}>{text}</p>
        ))} */}
      </div>
      {/* <p className="animate-pulse">{text}</p> */}
    </div>
  );
};
