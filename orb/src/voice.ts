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

export async function getTextFromVoice(buffer: Buffer) {
  try {
    const res = await getTranscript(buffer);
    if (res) {
      console.log("transcript result", res);
      return res.result as string;
    } else {
      throw new Error(res);
    }
  } catch (err: any) {
    console.error("failed to get transcription", err);
  }
}

export function messageSend(content: string, ws: Socket) {
  if (!content) {
    console.error("message_send halted, content empty");
    return;
  }
  console.log("message_send:", content);
  ws.emit("message_send", {
    chatId: null,
    model: "aleria_voice",
    content,
    role: "user",
  });
}

export function messageInsert(content: string, ws: Socket) {
  if (!content) {
    console.error("message_insert halted, content empty");
    return;
  }
  console.log("message_insert:", content);
  ws.emit("message_insert", {
    chatId: null,
    model: "aleria_voice",
    content,
    role: "user",
  });
}

export function getVoice(
  msgId: number,
  text: string,
  ws: Socket,
  voice: string,
) {
  console.log("getVoice:", text);

  ws.emit(
    "audio_long",
    JSON.stringify({
      msgid: String(msgId),
      text,
      voice: voice || "female-01",
    }),
  );
}
