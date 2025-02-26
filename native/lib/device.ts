import * as SecureStore from "expo-secure-store";

const randomString = () => Math.random().toString(36).substr(2, 9);

export function getDeviceId() {
  const storedDeviceID = SecureStore.getItem("device-id", {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  });
  if (!storedDeviceID) {
    const newDeviceID = randomString();
    SecureStore.setItem("device-id", newDeviceID, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
    return newDeviceID;
  }
  return storedDeviceID;
}
