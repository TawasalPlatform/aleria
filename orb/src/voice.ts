import { Socket } from "socket.io-client";

const getTranscript = async (buffer: Buffer, context?: string) => {
  const formData = new FormData();

  const blob = new Blob([buffer], { type: "application/octet-stream" });

  formData.append("file", blob, "audio.wav");

  formData.append(
    "request",
    JSON.stringify({
      initial_prompt: "your name is aleria " + (context ?? ""),
    }),
  );

  try {
    return await fetch(`${process.env.STT_URL}/api/v1/audio/transcribe`, {
      method: "POST",
      body: formData,
    }).then((r) => r.json());
  } catch (error) {
    console.log(error);
  }
};

export async function getTextFromVoice(userId: string, buffer: Buffer) {
  try {
    const res = await getTranscript(buffer);
    if (res) {
      console.log(userId, "transcript result", res);
      return res.result as string;
    } else {
      throw new Error(res);
    }
  } catch (err: any) {
    console.error(userId, "failed to get transcription", err);
  }
}

export function messageSend(userId: string, content: string, ws: Socket) {
  if (!content) {
    console.error(userId, "message_send halted, content empty");
    return;
  }
  console.log(userId, "message_send:", content);
  ws.emit("message_send", {
    chatId: null,
    model: "aleria_voice",
    content,
    role: "user",
  });
}

export function getVoice(
  userId: string,
  text: string,
  ws: Socket,
  voice: string,
) {
  console.log(userId, `getVoice: `, text);
  if (!text) {
    console.error(userId, "empty getVoice text!");
    return;
  }
  ws.emit(
    "audio_long",
    JSON.stringify({
      msgid: userId,
      text,
      voice: voice || "female-01",
    }),
  );
}
