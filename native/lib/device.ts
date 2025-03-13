import storage from "@/lib/store";

const randomString = () => Math.random().toString(36).substr(2, 9);

export function getDeviceId() {
  const storedDeviceID = storage.getItem("device-id");
  if (!storedDeviceID) {
    const newDeviceID = randomString();
    storage.setItem("device-id", newDeviceID);
    return newDeviceID;
  }
  return storedDeviceID;
}
