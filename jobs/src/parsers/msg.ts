export const parseMsg = async (msgFileBuffer: Buffer) => {
  const MsgReader = (await import("@kenjiuno/msgreader")).default;

  const removeKeys = (obj: any, keys: string[]): any =>
    obj !== Object(obj)
      ? obj
      : Array.isArray(obj)
        ? obj.map((item) => removeKeys(item, keys))
        : Object.keys(obj)
            .filter((k) => !keys.includes(k))
            .reduce(
              (acc, x) => Object.assign(acc, { [x]: removeKeys(obj[x], keys) }),
              {},
            );

  const msgBuffer = new MsgReader(msgFileBuffer as unknown as ArrayBuffer);

  return removeKeys(msgBuffer.getFileData(), ["headers", "compressedRtf"]);
};
