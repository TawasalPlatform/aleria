"use client";

import { useWhisper } from "@/app/(main)/agents/[id]/stream/use-whisper";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { chunks } from "@aleria/db";
// import { intervalToDuration } from "date-fns";
import { Podcast } from "lucide-react";

import { useState } from "react";
import { useAudioRecorder } from "react-audio-voice-recorder";

import { LiveAudioVisualizer } from "react-audio-visualize";
import { AudioRecorder } from "react-audio-voice-recorder";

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

export const Streaming = ({
  agentId,
  initChunks,
  userId,
}: {
  agentId: string;
  initChunks: (typeof chunks.$inferSelect)[];
  userId: string;
}) => {
  const {
    startRecording,
    stopRecording,
    micAvailable,
    serverAvailable,
    text,
    chunks,
  } = useWhisper(agentId, initChunks);

  const [blob, setBlob] = useState<Blob>();
  const recorder = useAudioRecorder();

  const handleAudioSave = async (blob: Blob) => {
    setBlob(blob);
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

      console.log({ res });

      return res;
    } catch (err) {
      console.error(`uploading file: ${err}`);

      throw err;
    }
  };

  return (
    <div className="w-full">
      <div className="bg-none">
        <Button
          variant="ghost"
          disabled={!serverAvailable}
          className={cn(micAvailable && "text-primary animate-pulse")}
          onClick={micAvailable ? stopRecording : startRecording}
        >
          <Podcast size={16} className="mr-2" />
          {micAvailable ? "Stop streaming" : "Start streaming"}
        </Button>
      </div>
      <div className="max-h-full w-full space-y-2 overflow-scroll p-2 px-4 text-sm">
        <div className="w-full">
          <AudioRecorder
            onRecordingComplete={handleAudioSave}
            recorderControls={recorder}
            downloadFileExtension="webm"
            audioTrackConstraints={{
              noiseSuppression: true,
              echoCancellation: true,
            }}
            classes={{
              AudioRecorderClass: "!bg-muted !w-full !shadow-none",
              AudioRecorderTimerClass: "bg-none !text-card-foreground",
              AudioRecorderDiscardClass: "",
              AudioRecorderPauseResumeClass: "",
              AudioRecorderStatusClass: "",
              AudioRecorderStartSaveClass: "",
            }}
          />

          <div className="mt-4">
            {recorder.mediaRecorder && (
              <LiveAudioVisualizer
                mediaRecorder={recorder.mediaRecorder}
                width={400}
                height={75}
                barColor={"#00ff00"}
                barWidth={3}
              />
            )}

            {/* {blob && (
              <AudioVisualizer
                blob={blob}
                width={400}
                height={75}
                barWidth={2}
                gap={0}
                barColor={"#00ff00"}
              />
            )} */}
          </div>
        </div>
        {chunks.map(({ text, timestamp }) => (
          <p key={String(timestamp + text)}>{text}</p>
        ))}
      </div>
      <p className="animate-pulse">{text}</p>
    </div>
  );
};
