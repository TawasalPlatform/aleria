import { Resampler } from "@/resampler";
import { concatFloat32Arrays } from "@/utils";
import { nonstandard } from "@roamhq/wrtc";
import wav from "node-wav";
import { InferenceSession, Tensor } from "onnxruntime-node";
import path from "path";

export const config = {
  positiveSpeechThreshold: 0.5,
  negativeSpeechThreshold: 0.5 - 0.15,
  preSpeechPadFrames: 3,
  redemptionFrames: 20,
  frameSamples: 512,
  minSpeechFrameCount: 10,
  submitUserSpeechOnPause: false,
};

function getNewState() {
  const zeroes = Array(2 * 128).fill(0);
  return new Tensor("float32", zeroes, [2, 1, 128]);
}

export async function createVadSession() {
  try {
    const modelPath = path.resolve(__dirname, "models/silero_vad_v5.onnx");
    return await InferenceSession.create(modelPath);
  } catch (error) {
    console.error("Initialization error:", error);
  }
}

export function getChunkHandler(vad: InferenceSession): (
  data: nonstandard.RTCAudioData,
  callbacks: {
    onSpeechStarted: () => void;
    onSpeechEnded: (buffer: Buffer) => Promise<void>;
  },
) => Promise<void> {
  const resampler = new Resampler({
    nativeSampleRate: 48000,
    targetSampleRate: 16000, // VAD models expect 16kHz
    targetFrameSize: 512, // Ensure this matches the frameSamples in config
  });
  const counters: { redemption: number; speechFrame: number } = {
    redemption: 0,
    speechFrame: 0,
  };
  let _state = getNewState();
  let speechBuffer: { frame: Float32Array; isSpeech: boolean }[] = [];

  return async (data, callbacks) => {
    const float32Buffer = Float32Array.from(data.samples).map(
      (sample) => sample / (1024 * data.bitsPerSample!),
    );

    const audioFrames = resampler.process(float32Buffer);
    for (let i = 0; i < audioFrames.length; i++) {
      const frame = audioFrames[i];

      const t = new Tensor("float32", frame, [1, frame.length]);

      const inputs = {
        input: t,
        state: _state,
        sr: new Tensor("int64", [16000n]),
      };

      let out;
      try {
        out = await vad.run(inputs);
      } catch (e) {
        console.error("vad.run", e);
        continue;
      }
      if (!out) continue;

      //@ts-ignore
      _state = out["stateN"];

      const [speechProb] = out["output"]?.data as unknown as [number];
      const isSpeech = speechProb >= config.positiveSpeechThreshold;

      speechBuffer.push({
        frame,
        isSpeech,
      });

      if (isSpeech) {
        counters.speechFrame += 1;
        counters.redemption = 0; // Reset redemption counter when speech is detected
      }

      if (counters.speechFrame === config.minSpeechFrameCount) {
        console.log("SPEECH DETECTED");
        callbacks.onSpeechStarted();
      }

      if (
        speechProb < config.negativeSpeechThreshold &&
        counters.speechFrame > 0
      ) {
        counters.redemption += 1;

        if (counters.redemption >= config.redemptionFrames) {
          counters.redemption = 0;
          counters.speechFrame = 0;

          const speechFrameCount = speechBuffer.reduce((acc, item) => {
            return acc + (item.isSpeech ? 1 : 0);
          }, 0);
          if (speechFrameCount >= config.minSpeechFrameCount) {
            console.log("SPEECH ENDED");

            const merged = concatFloat32Arrays(
              speechBuffer.map((elem) => elem.frame),
            );
            // @ts-ignore
            const buff = wav.encode([merged], {
              sampleRate: resampler.options.targetSampleRate,
            });
            callbacks.onSpeechEnded(buff);
          } else {
            console.log("VAD MISFIRE");
          }
          speechBuffer = [];
        }
      }

      if (counters.speechFrame === 0) {
        while (speechBuffer.length > config.preSpeechPadFrames) {
          speechBuffer.shift();
        }
      }
    }
  };
}
