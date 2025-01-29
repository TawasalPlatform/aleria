import {
  RTCPeerConnection,
  RTCSessionDescription,
  nonstandard,
} from "@roamhq/wrtc";
import { EventEmitter } from "stream";

const selfIP = process.env.ORB_PUBLIC_IP || "127.0.0.1";

export async function createRTC(
  sdp: RTCSessionDescription,
  state: { outputBuffer: Buffer[]; isUserSpeaking: true },
  emitter: EventEmitter,
  onVoice: (data: nonstandard.RTCAudioData) => Promise<void>,
  onClose: () => void,
): Promise<{
  pc: RTCPeerConnection;
  dataChannelSend: (data: string) => void;
}> {
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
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
  dataChannel.onmessage = (event) => {
    console.log("datachannel message", event);
  };
  dataChannel.onerror = (event) => {
    console.error("datachannel error", event);
  };
  const dataChannelSend = (data: string) => {
    try {
      dataChannel.send(data);
    } catch (e) {
      console.error("dataChannel.send", e);
    }
  };

  pc.onconnectionstatechange = (event) => {
    console.log("onconnectionstatechange", pc.connectionState);
    if (["disconnected", "failed"].includes(pc.connectionState)) {
      dataChannel.close();
      pc.close();
      onClose();
    }
  };

  const remoteDesc = new RTCSessionDescription(sdp);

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

  await pc.setRemoteDescription(remoteDesc);
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);

  await icePromise;

  return { pc, dataChannelSend };
}
