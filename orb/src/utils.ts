export function getContentWithoutFunctionCall(content: string): string {
  // Pattern for opening tag without closing tag
  const openingPattern = /<functioncall[^>]*>(.*)$/;

  // Pattern for closing tag without opening tag
  const closingPattern = /^(.*?)<\/functioncall>/;

  // Pattern for both opening and closing tags
  const fullPattern = /<functioncall[^>]*>(.*?)<\/functioncall>/g;

  // Function to replace content based on pattern
  function replaceContent(substring: string, ...args: any[]): string {
    return "";
  }

  // Replace content for opening tag without closing tag
  content = content.replace(openingPattern, replaceContent);

  // Replace content for closing tag without opening tag
  content = content.replace(closingPattern, replaceContent);

  // Replace content for both opening and closing tags
  content = content.replace(fullPattern, replaceContent);

  return content;
}

export function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export function float32ToWav(
  float32Array: Float32Array,
  options = { sampleRate: 16000, numChannels: 1 },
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

export const concatInt16Arrays = (arrays: Int16Array[]): Int16Array => {
  const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const outArray = new Int16Array(totalLength);

  let offset = 0;
  for (const arr of arrays) {
    outArray.set(arr, offset);
    offset += arr.length;
  }

  return outArray;
};

export const concatFloat32Arrays = (arrays: Float32Array[]): Float32Array => {
  const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const outArray = new Float32Array(totalLength);

  let offset = 0;
  for (const arr of arrays) {
    outArray.set(arr, offset);
    offset += arr.length;
  }

  return outArray;
};

export function splitTextIntoChunks(text: string) {
  const maxChunkLength = 135;
  const minChunkLength = 50;
  const specialChars = [". ", "? ", "! ", "; ", ") ", ", "];
  const chunks = [];

  let currentChunk = "";
  let words = text.split(" ");

  for (let word of words) {
    if (currentChunk.length + word.length + 1 > maxChunkLength) {
      for (let char of specialChars) {
        if (currentChunk.includes(char)) {
          const splitIndex = currentChunk.lastIndexOf(char);
          if (splitIndex > minChunkLength) {
            chunks.push(currentChunk.substring(0, splitIndex + 1));
            currentChunk = currentChunk.substring(splitIndex + 1);
            break;
          }
        }
      }
      if (currentChunk.length > minChunkLength) {
        chunks.push(currentChunk);
        currentChunk = word;
      } else {
        currentChunk += " " + word;
      }
    } else {
      currentChunk += " " + word;
    }
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  return chunks.map((chunk) => chunk.trim());
}
