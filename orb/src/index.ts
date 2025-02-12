import { createRTC } from "@/rtc";
import {
  concatInt16Arrays,
  getContentWithoutFunctionCall,
  splitTextIntoChunks,
} from "@/utils";
import { createVadSession, getChunkHandler } from "@/vad";
import {
  getTextFromVoice,
  getVoice,
  messageInsert,
  messageSend,
} from "@/voice";
import { connect } from "@/ws";
import { serve } from "@hono/node-server";
import fs from "fs";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import path from "path";
import { EventEmitter } from "stream";

console.log({
  STT_URL: process.env.STT_URL,
  TTS_URL: process.env.TTS_URL,
  MULTILANG_TTS_URL: process.env.MULTILANG_TTS_URL,
  COMPLETION_URL: process.env.COMPLETION_URL,
});

const app = new Hono();

app.use(logger());
app.use(
  "*",
  cors({
    origin: "*",
  }),
);

app.get("/", async (c) => {
  const filePath = path.resolve(__dirname, "index.html");
  const fileContent = await fs.promises.readFile(filePath, "utf-8");
  return c.html(fileContent);
});

app.post("/connect", async (c) => {
  try {
    const vad = await createVadSession();
    if (!vad) return c.json({ error: "vad session not initialized" }, 500);

    const token = c.req.header("Authorization")?.split("Bearer ")[1];
    if (!token) return c.json({ error: "no auth token" }, 403);
    console.log({ token });

    const validatonRes = await fetch(
      `${process.env.COMPLETION_URL}/auth/validate/${token}`,
    );
    if (!validatonRes.ok) return c.json({ error: "token invalid" }, 403);

    const chunkHandler = getChunkHandler(vad);

    const ttsWS = connect(process.env.TTS_URL!, "TTS");
    // const multilangWS = connect(process.env.MULTILANG_TTS_URL!, "MULTILANG");
    const completionWS = connect(
      process.env.COMPLETION_URL!,
      "COMPLETION",
      token,
    );

    const sentenceRegex = /[^.!?]*[.!?]/g;
    const state = {
      locked: false,
      inputBuffer: [] as Int16Array[],
      outputBuffer: [] as Buffer[],
      accumulator: "",
      currentTextChunkCounter: 0,
      nextChunkIdToPlay: 0,
      isUserSpeaking: false,

      onlyListen: false,
    };

    completionWS.on("message_stream-chunk", (payload) => {
      if (state.isUserSpeaking) return;

      const chunk = payload.token;
      state.accumulator += chunk;
      state.accumulator = getContentWithoutFunctionCall(state.accumulator);

      const sentences = state.accumulator.match(sentenceRegex);
      if (!sentences) {
        return;
      }

      for (const sentence of sentences) {
        if (sentence.length >= 135) {
          const splittedSentence = splitTextIntoChunks(sentence);
          console.log({ splittedSentence });
          for (const chunk of splittedSentence) {
            if (!chunk) {
              console.error("empty chunk");
              return;
            }

            getVoice(
              state.currentTextChunkCounter++,
              chunk,
              ttsWS,
              payload.voiceType,
            );
          }
        } else {
          getVoice(
            state.currentTextChunkCounter++,
            sentence,
            ttsWS,
            payload.voiceType,
          );
        }

        console.log({ accumulator: state.accumulator, sentence });
        state.accumulator = state.accumulator.replace(sentence, "");
      }
    });

    completionWS.on("message_stream-finish", ({ content }) => {
      console.log("\n", "message_stream-finish", content);
    });
    const emitter = new EventEmitter();
    const { sdp } = await c.req.json();
    const { pc, dataChannelSend } = await createRTC(
      sdp,
      state as any,
      emitter,
      (data) => {
        state.inputBuffer.push(data.samples);

        if (state.locked || state.inputBuffer.length < 3) return;
        state.locked = true;

        chunkHandler(
          { ...data, samples: concatInt16Arrays(state.inputBuffer) },
          {
            onSpeechStarted: () => {
              emitter.emit("user-speaking-start");

              interrupt();
            },
            onSpeechEnded: async (audioBuffer) => {
              state.isUserSpeaking = false;
              emitter.emit("user-speaking-end");

              const transcript = await getTextFromVoice(audioBuffer);
              if (transcript) {
                if (state.onlyListen) {
                  messageInsert(transcript, completionWS);
                } else {
                  messageSend(transcript, completionWS);
                }
              }

              console.log({
                currentTextChunkCounter: state.currentTextChunkCounter,
              });
            },
          },
        ).finally(() => {
          state.locked = false;
        });

        state.inputBuffer = [];
      },
      (event, data) => {
        if (event === "change-settings") {
          if (data?.onlyListen !== undefined) {
            state.onlyListen = data?.onlyListen;
            if (state.onlyListen) {
              console.log("only listen mode enabled, interrupting");
              interrupt();
            }
          }
        }
      },
      () => {
        completionWS.close();
        ttsWS.close();
        // multilangWS.close();
        vad.release();
      },
    );

    const interrupt = () => {
      console.log("interrupting completion");

      state.accumulator = "";
      state.isUserSpeaking = true;

      completionWS.emit("stop_stream");
      pendingChunks.length = 0;
      state.nextChunkIdToPlay = state.currentTextChunkCounter;
    };

    const pendingChunks: { id: number; buffer: Buffer }[] = [];
    const handleTTSChunk = (msgId: string, data: any) => {
      if (state.isUserSpeaking) {
        console.log("userIsSpeaking, skipping TTS chunk");
        return;
      }

      const [, idStr] = msgId.split(":");
      const id = Number(idStr);

      if (id < state.nextChunkIdToPlay) {
        console.log("LATE CHUNK", id, "AFTER INTERRUPT");
        return;
      }

      pendingChunks.push({ id, buffer: data.buffer });
      pendingChunks.sort((a, b) => a.id - b.id);

      while (
        pendingChunks.length &&
        pendingChunks[0].id === state.nextChunkIdToPlay
      ) {
        const nextChunk = pendingChunks.shift()!;
        state.outputBuffer.push(nextChunk.buffer);
        state.nextChunkIdToPlay++;
      }
    };

    ttsWS.onAny((msgId, data) => {
      handleTTSChunk(msgId, data);
    });
    // multilangWS.onAny((msgId, data) => {
    //   handleTTSChunk(msgId, data);
    // });

    emitter.on("aleria-speaking-start", () =>
      dataChannelSend("aleria-speaking-start"),
    );
    emitter.on("aleria-speaking-end", () =>
      dataChannelSend("aleria-speaking-end"),
    );
    emitter.on("user-speaking-start", () =>
      dataChannelSend("user-speaking-start"),
    );
    emitter.on("user-speaking-end", () => dataChannelSend("user-speaking-end"));

    return c.json({ sdp: pc.localDescription });
  } catch (e) {
    console.log("/connect err:", e);
  }
});

app.onError((err, c) => {
  console.error("error:", err);
  return c.text("Internal Server Error", 500);
});

serve({ hostname: "0.0.0.0", port: 3132, fetch: app.fetch }, (info) => {
  console.log("server started:", info);
});
