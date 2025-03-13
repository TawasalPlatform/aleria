import * as SecureStore from "expo-secure-store";
import { MMKV } from "react-native-mmkv";

const storage = new MMKV({
  id: "store",
});

// migrating from secure-store
function migrate() {
  if (!storage.getBoolean("migrated")) {
    try {
      console.log("Migrating MMKV from SecureStore");
      const keys = [
        "device-id",
        "env",
        "urls",
        "notifications",
        "session",
        "language",
        "colorScheme",
      ];
      keys.forEach((key) => {
        const value = SecureStore.getItem(key);
        if (value) {
          storage.set(key, value);
          console.log("Migrated", key, value);
          SecureStore.deleteItemAsync(key);
        }
      });
    } catch (e) {
      console.log("MMKV migrate error", e);
    }
    storage.set("migrated", true);
  }
}

migrate();

export default {
  getItem: (key: string) => storage.getString(key),
  setItem: (key: string, value: string) => storage.set(key, value),
  deleteItem: (key: string) => storage.delete(key),
  listen: (
    key: string,
    callback: (value: string | null | undefined) => void,
  ) => {
    const listener = storage.addOnValueChangedListener((changedKeys) => {
      if (changedKeys.includes(key)) {
        callback(storage.getString(key));
      }
    });
    return listener;
  },
};
