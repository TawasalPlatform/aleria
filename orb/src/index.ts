import {
  concatInt16Arrays,
  getContentWithoutFunctionCall,
  splitTextIntoChunks,
} from "@/utils";
import { createVadSession, getChunkHandler } from "@/vad";
import { getTextFromVoice, getVoice, messageSend } from "@/voice";
import { serve } from "@hono/node-server";
import {
  RTCPeerConnection,
  RTCSessionDescription,
  nonstandard,
} from "@roamhq/wrtc";
import fs from "fs";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import path from "path";
import { Socket, io } from "socket.io-client";
import { EventEmitter } from "stream";

const selfIP = process.env.ORB_PUBLIC_IP || "0.0.0.0";

console.log({
  STT_URL: process.env.STT_URL,
  TTS_URL: process.env.TTS_URL,
  MULTILANG_TTS_URL: process.env.MULTILANG_TTS_URL,
  COMPLETION_URL: process.env.COMPLETION_URL,
  ORB_PUBLIC_IP: process.env.ORB_PUBLIC_IP,
});

function onConnect(name: string, socket: Socket) {
  console.log(name, "WS connected", socket.io.engine.transport.name);
  socket.io.engine.on("upgrade", (transport) => {
    console.log(name, "WS connected", transport.name);
  });
}

const app = new Hono();

app.use(logger());
app.use(
  "*",
  cors({
    origin: "*",
  }),
);

const connections = new Map<string, RTCPeerConnection>();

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
    const validation = await validatonRes.json();
    const USER_ID = validation.user.id;

    const chunkHandler = getChunkHandler(vad);

    const ttsWs = io(process.env.TTS_URL, {
      transports: ["websocket"],
    });
    ttsWs.on("connect", () => onConnect(USER_ID + " ttsWs", completionWs));
    ttsWs.on("connect_error", (err) => {
      console.log(USER_ID, "ttsWs err", err);
    });

    const multilangTtsWs = io(process.env.MULTILANG_TTS_URL, {
      transports: ["websocket"],
    });
    multilangTtsWs.on("connect", () =>
      onConnect(USER_ID + " multilangTtsWs", completionWs),
    );
    multilangTtsWs.on("connect_error", (err) => {
      console.log(USER_ID, "multilangTtsWs err", err);
    });

    const completionWs = io(process.env.COMPLETION_URL, {
      transports: ["websocket", "polling"],
      extraHeaders: { Authorization: `Bearer ${token}` },
      tryAllTransports: true,
    });
    completionWs.on("connect", () =>
      onConnect(USER_ID + " completion", completionWs),
    );
    completionWs.on("connect_error", (err) => {
      console.log(USER_ID, "completionWs err", err);
    });

    const emitter = new EventEmitter();
    let accumulator = "";
    let userIsSpeaking = false;
    completionWs.on("message_stream-chunk", (payload) => {
      // console.log(USER_ID, "message_stream-chunk", { payload });

      if (userIsSpeaking) return;
      if (USER_ID !== payload.userId) return;

      const chunk = payload.token;
      const sentenceRegex = /[^.!?]*[.!?]/g;

      accumulator += chunk;
      const sentences = accumulator.match(sentenceRegex);
      if (sentences) {
        for (const sentence of sentences) {
          if (sentence.length <= 8) {
            // const paddedSentence = ` \n\n\n\n\n${sentence}\n\n\n\n\n`;
            // sendSentenceToProcessing(paddedSentence);
          } else if (sentence.length >= 135) {
            const splittedSentence = splitTextIntoChunks(
              getContentWithoutFunctionCall(sentence),
            );
            console.log("splittedSentence", splittedSentence);
            for (const chunk of splittedSentence) {
              getVoice(
                USER_ID,
                chunk,
                payload.voiceLang === "multilang" ? multilangTtsWs : ttsWs,
                payload.voiceType,
              );
            }
          } else {
            console.log("sentence", sentence);
            getVoice(
              USER_ID,
              getContentWithoutFunctionCall(sentence),
              payload.voiceLang === "multilang" ? multilangTtsWs : ttsWs,
              payload.voiceType,
            );
          }
          accumulator = accumulator.replace(sentence, "");
        }
      }
    });

    completionWs.on("message_stream-finish", (p) => {
      console.log(USER_ID, "message finished", p.content);
    });

    function interrupt() {
      console.log(USER_ID, "interrupting completion");
      completionWs.emit("stop_stream");
      accumulator = "";
      userIsSpeaking = true;
      emitter.emit("user-speaking-start");
    }

    const { sdp } = await c.req.json();
    const remoteDesc = new RTCSessionDescription(sdp);

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    connections.set(USER_ID, pc);
    const datachannel = pc.createDataChannel("data", {
      id: 0,
      negotiated: true,
      ordered: true,
      maxRetransmits: 3,
    });
    const datachannelSend = (data: string) => {
      try {
        datachannel.send(data);
      } catch (e) {
        console.error(USER_ID, "datachannel.send", data, e);
      }
    };

    pc.onconnectionstatechange = (event) => {
      console.log(USER_ID, "onconnectionstatechange", pc.connectionState);
      if (["disconnected", "failed"].includes(pc.connectionState)) {
        connections.delete(USER_ID);
        pc.close();
        completionWs.close();
        ttsWs.close();
        multilangTtsWs.close();
        vad.release();
      }
    };

    const icePromise = new Promise<void>((resolve) => {
      let ackTCP = false;
      let ackUDP = false;
      pc.onicecandidate = ({ candidate }) => {
        // console.log({ candidate });
        if (!candidate) {
          resolve();
          return;
        }

        if (candidate.address === selfIP) {
          if (candidate.protocol === "udp") ackUDP = true;
          if (candidate.protocol === "tcp") ackTCP = true;
        }
        if (ackTCP && ackUDP) resolve();
      };
    });

    pc.ontrack = (event) => {
      const sink = new nonstandard.RTCAudioSink(event.track);

      let locked = false;
      let accumulated: Int16Array[] = [];
      sink.ondata = (data: nonstandard.RTCAudioData) => {
        accumulated.push(data.samples);
        if (accumulated.length >= 3 && !locked) {
          locked = true;
          chunkHandler(
            { ...data, samples: concatInt16Arrays(accumulated) },
            {
              onSpeechStarted: () => {
                interrupt();
              },
              onSpeechEnded: async (audioBuffer) => {
                userIsSpeaking = false;
                emitter.emit("user-speaking-end");
                const transcript = await getTextFromVoice(USER_ID, audioBuffer);
                if (transcript) messageSend(USER_ID, transcript, completionWs);
              },
            },
          ).finally(() => {
            locked = false;
          });
          accumulated = [];
        }
      };

      const source = new nonstandard.RTCAudioSource();
      const track = source.createTrack();
      pc.addTrack(track, ...event.streams);

      let playQueue: { buffer: Buffer; byteLength: number }[] = [];
      let playing = false;

      ttsWs.on(`audio:${USER_ID}`, async (data) => {
        if (userIsSpeaking) {
          console.log(USER_ID, "userIsSpeaking, skipping audio response");
          return;
        }
        playQueue.push(data);
        console.log(USER_ID, `added to queue ${playQueue.length}`);
        await startPlaying();
      });
      multilangTtsWs.on(`audio:${USER_ID}`, async (data) => {
        if (userIsSpeaking) {
          console.log(USER_ID, "userIsSpeaking, skipping audio response");
          return;
        }
        playQueue.push(data);
        console.log(USER_ID, `added to queue ${playQueue.length}`);
        await startPlaying();
      });
      async function startPlaying() {
        if (playing) {
          return;
        }

        playing = true;
        emitter.emit("aleria-speaking-start");

        let playingIndex = 0;
        while (playQueue.length) {
          playingIndex++;

          const audio = playQueue.shift()!;

          console.log(
            USER_ID,
            `sending audio to track ${audio.byteLength} bytes. item ${playingIndex}, ${playQueue.length} in a queue`,
          );
          const floats = new Float32Array(audio.buffer);
          const ints = new Int16Array(floats.length);
          for (let i = 0; i < floats.length; i++) {
            ints[i] = Math.floor((floats[i] * 32768) / 2);
          }

          const SAMPLE_RATE = 24000;
          const FRAME_SIZE = SAMPLE_RATE / 100;
          for (let idx = 0; idx < ints.length; idx += FRAME_SIZE) {
            let slice = ints.slice(idx, idx + FRAME_SIZE);

            if (slice.length !== FRAME_SIZE) {
              slice = new Int16Array(
                [...slice, ...new Int16Array(FRAME_SIZE - slice.length)].fill(
                  0,
                ),
              );
            }

            source.onData({
              samples: slice,
              sampleRate: SAMPLE_RATE,
            });

            await new Promise((resolve) => setTimeout(resolve, 10));
            if (userIsSpeaking) {
              console.log(USER_ID, "user is speaking, interrupting");
              playQueue = [];
              break;
            }
          }
        }
        playing = false;
        emitter.emit("aleria-speaking-end");
      }
    };

    datachannel.onopen = (event) => {
      console.log(USER_ID, "datachannel opened", event);
    };
    datachannel.onclose = (event) => {
      console.log(USER_ID, "datachannel closed", event);
    };
    datachannel.onmessage = (event) => {
      console.log(USER_ID, "datachannel message", event);
    };
    datachannel.onerror = (event) => {
      console.error(USER_ID, "datachannel error", event);
    };
    emitter.on("aleria-speaking-start", () =>
      datachannelSend("aleria-speaking-start"),
    );
    emitter.on("aleria-speaking-end", () =>
      datachannelSend("aleria-speaking-end"),
    );
    emitter.on("user-speaking-start", () =>
      datachannelSend("user-speaking-start"),
    );
    emitter.on("user-speaking-end", () => datachannelSend("user-speaking-end"));

    await pc.setRemoteDescription(remoteDesc);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    await icePromise;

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
