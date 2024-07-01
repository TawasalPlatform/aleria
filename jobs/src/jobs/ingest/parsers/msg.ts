export const parseMsg = async (msgFileBuffer: Buffer) => {
  const MsgReader = (await import("@kenjiuno/msgreader")).default;
  const { removeKeys } = await import("@/src/lib/utils");
  const msgBuffer = new MsgReader(msgFileBuffer as unknown as ArrayBuffer);

  const msg = removeKeys(msgBuffer.getFileData(), ["headers", "compressedRtf"]);

  return msg;
};
