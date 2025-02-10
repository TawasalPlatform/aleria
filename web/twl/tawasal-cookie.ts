import { Tawasal } from "@tawasal/web";
import { cookies } from "next/headers";

export function decodeBase64(base64: string) {
  const binString = atob(base64);
  const array = Uint8Array.from(binString, (char) => char.codePointAt(0) ?? 0);
  const decoded = new TextDecoder().decode(array);

  return decoded;
}

export function getTawasal(): Tawasal {
  try {
    const store = cookies();
    const cookie = store.get(process.env.NEXT_PUBLIC_COOKIE_NAME!);

    const tawasal = (
      cookie?.value ? JSON.parse(decodeBase64(cookie.value)) : {}
    ) as Tawasal;
    // tawasal.language = "ru"; // test RTL

    return {
      ...tawasal,
    };
  } catch (error) {
    console.error(error);
    return {} as Tawasal;
  }
}
