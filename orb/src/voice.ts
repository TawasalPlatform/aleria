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
    console.error("Failed to get transcription", err);
  }
}

export function messageSend(content: string, ws: Socket) {
  if (!content) {
    console.log("message_send halted, content empty");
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

export function getVoice(text: string, ws: Socket, voice: string) {
  // const resp = await fetch(process.env.TTS_URL! + "/audio_long_http", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({
  //     text: result,
  //   }),
  // });
  // console.log({ resp });
  // const audio = await resp.arrayBuffer();
  // console.log("emitting", { audio });

  console.log(`getVoice: `, text);
  if (!text) {
    console.log("empty getVoice text!");
    return;
  }
  ws.emit(
    "audio_long",
    JSON.stringify({
      text,
      voice: voice || "female-01",
    }),
  );
}
