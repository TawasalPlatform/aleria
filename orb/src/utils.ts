export function getContentWithoutFunctionCall(content: string) {
  const openingPattern = /<functioncall[^>]*>/g;
  const closingPattern = /<\/functioncall>/g;

  // Handle case when both opening and closing tags are present
  content = content.replace(/<functioncall[^>]*>[\s\S]*?<\/functioncall>/g, "");

  // Handle case with only the opening tag
  content = content.replace(/<functioncall[^>]*>[\s\S]*/g, "");

  // Handle case with only the closing tag
  content = content.replace(/[\s\S]*<\/functioncall>/g, "");

  return content;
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
