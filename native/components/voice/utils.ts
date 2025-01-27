import RNFS from "react-native-fs";

export function float32ToWav(
  float32Array: Float32Array,
  options = { sampleRate: 24000, numChannels: 1 },
) {
  const { sampleRate, numChannels } = options;
  const buffer = new ArrayBuffer(44 + float32Array.length * 2);
  const view = new DataView(buffer);

  /* RIFF identifier */
  writeString(view, 0, "RIFF");
  /* file length */
  view.setUint32(4, 36 + float32Array.length * 2, true);
  /* RIFF type */
  writeString(view, 8, "WAVE");
  /* format chunk identifier */
  writeString(view, 12, "fmt ");
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw) */
  view.setUint16(20, 1, true);
  /* channel count */
  view.setUint16(22, numChannels, true);
  /* sample rate */
  view.setUint32(24, sampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, sampleRate * numChannels * 2, true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, numChannels * 2, true);
  /* bits per sample */
  view.setUint16(34, 16, true);
  /* data chunk identifier */
  writeString(view, 36, "data");
  /* data chunk length */
  view.setUint32(40, float32Array.length * 2, true);

  // Write the PCM samples
  float32Array.forEach((sample, index) => {
    // Clamp the sample
    const s = Math.max(-1, Math.min(1, sample));
    // Scale to 16-bit signed integer
    const intSample = s < 0 ? s * 0x8000 : s * 0x7fff;
    view.setInt16(44 + index * 2, intSample, true);
  });

  return buffer;
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export async function saveWavToFile(
  buffer: ArrayBuffer,
  fileName = "audio.wav",
) {
  const randomString = () => Math.random().toString(36).substr(2, 5);
  const path = `${RNFS.DocumentDirectoryPath}/${randomString()}${fileName}`;

  // Convert ArrayBuffer to Base64
  const base64String = arrayBufferToBase64(buffer);

  // Write the Base64 string to the file
  await RNFS.writeFile(path, base64String, "base64");

  return `file://${path}`;
}

export function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function uint8ArrayToBase64(uint8Array: Uint8Array) {
  let binaryString = "";
  uint8Array.forEach((b) => (binaryString += String.fromCharCode(b)));
  return btoa(binaryString);
}

export function float32ArrayToBase64(float32Array: Float32Array): string {
  const buffer = float32Array.buffer;

  let binaryString = "";
  const bytes = new Uint8Array(buffer);
  bytes.forEach((b) => (binaryString += String.fromCharCode(b)));

  return btoa(binaryString);
}

export const calculateConsecutiveSilence = (dataPoints: any[]): number => {
  let consecutiveSilence = 0;
  let isCurrentSilent = false;

  for (const dataPoint of dataPoints) {
    if (dataPoint.silent) {
      if (!isCurrentSilent) {
        consecutiveSilence = 0;
        isCurrentSilent = true;
      }
      consecutiveSilence += dataPoint.endTime - dataPoint.startTime;
    } else {
      isCurrentSilent = false;
    }
  }
  console.log("consecutiveSilence: ", consecutiveSilence);
  return consecutiveSilence;
};
