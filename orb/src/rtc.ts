import {
  RTCPeerConnection,
  RTCSessionDescription,
  nonstandard,
} from "@roamhq/wrtc";
import { EventEmitter } from "stream";

const stunAddr = process.env.STUN_ADDRESS || "stun:stun.l.google.com:19302";
const turnAddr = process.env.TURN_ADDRESS;
const turnUsername = process.env.TURN_USERNAME;
const turnPassword = process.env.TURN_PASSWORD;
if (turnAddr && !turnUsername) console.warn("NO TURN USERNAME");
if (turnAddr && !turnPassword) console.warn("NO TURN PASSWORD");

const iceServers = [
  { urls: stunAddr },
  turnAddr
    ? {
        urls: turnAddr,
        username: turnUsername,
        credential: turnPassword,
      }
    : undefined,
].filter((ice) => !!ice);

console.log({ iceServers });

export async function createRTC(
  sdp: RTCSessionDescription,
  state: { outputBuffer: Buffer[]; isUserSpeaking: true },
  emitter: EventEmitter,
  onVoice: (data: nonstandard.RTCAudioData) => void,
  onDataChannel: (event: string, payload?: Record<string, any>) => void,
  onClose: () => void,
): Promise<{
  pc: RTCPeerConnection;
  dataChannelSend: (data: string) => void;
}> {
  const pc = new RTCPeerConnection({
    iceServers,
    iceTransportPolicy: "all",
    iceCandidatePoolSize: 1,
  });
  const icePromise = new Promise<void>((resolve) => {
    pc.onicegatheringstatechange = () => {
      console.log({ iceState: pc.iceGatheringState });
      if (pc.iceGatheringState === "complete") resolve();
    };

    let timeout: ReturnType<typeof setTimeout>;
    pc.onicecandidate = ({ candidate }) => {
      // console.log({ candidate });
      if (!candidate) {
        console.log("last ICE candidate received");
        clearTimeout(timeout);
        resolve();
        return;
      }

      clearTimeout(timeout);
      timeout = setTimeout(resolve, 2000);
    };
  });

  pc.ontrack = async (event) => {
    const sink = new nonstandard.RTCAudioSink(event.track);
    sink.ondata = onVoice;

    const source = new nonstandard.RTCAudioSource();
    pc.addTrack(source.createTrack(), ...event.streams);

    while (pc.connectionState !== "closed") {
      while (state.outputBuffer.length) {
        emitter.emit("aleria-speaking-start");

        const audio = state.outputBuffer.shift()!;

        const floats = new Float32Array(audio);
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
              [...slice, ...new Int16Array(FRAME_SIZE - slice.length)].fill(0),
            );
          }

          source.onData({
            samples: slice,
            sampleRate: SAMPLE_RATE,
          });

          await new Promise((resolve) => setTimeout(resolve, 10));

          if (state.isUserSpeaking) {
            state.outputBuffer = [];
            console.log("user is speaking, interrupting output audio");
            break;
          }
        }

        emitter.emit("aleria-speaking-end");
      }

      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  };

  const dataChannel = pc.createDataChannel("data", {
    id: 0,
    negotiated: true,
    ordered: true,
    maxRetransmits: 3,
  });
  dataChannel.onopen = (event) => {
    console.log("datachannel opened", event);
  };
  dataChannel.onclose = (event) => {
    console.log("datachannel closed", event);
  };
  dataChannel.onmessage = (message) => {
    const { event, payload } = JSON.parse(message.data);
    console.log("datachannel message", message);
    onDataChannel(event, payload);
  };
  dataChannel.onerror = (event) => {
    console.error("datachannel error", event);
  };
  const dataChannelSend = (event: string, payload?: object) => {
    try {
      dataChannel.send(JSON.stringify({ event, data: payload }));
    } catch (e) {
      console.error("dataChannel.send", e);
    }
  };

  pc.onconnectionstatechange = (event) => {
    console.log("RTC state", pc.connectionState);
    if (["disconnected", "failed"].includes(pc.connectionState)) {
      dataChannel.close();
      pc.close();
      onClose();
    }
  };

  await pc.setRemoteDescription(new RTCSessionDescription(sdp));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);

  await icePromise;

  return { pc, dataChannelSend };
}
