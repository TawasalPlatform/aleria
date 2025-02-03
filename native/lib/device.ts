import * as SecureStore from "expo-secure-store";

const randomString = () => Math.random().toString(36).substr(2, 9);

export function getDeviceId() {
  const storedDeviceID = SecureStore.getItem("device-id");
  if (!storedDeviceID) {
    const newDeviceID = randomString();
    SecureStore.setItem("device-id", newDeviceID);
    return newDeviceID;
  }
  return storedDeviceID;
}
