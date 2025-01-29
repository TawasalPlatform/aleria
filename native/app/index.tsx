import { Redirect } from "expo-router";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    console.log("landed on '/', redirecting to feed");
  }, []);
  return <Redirect href="/feed" />;
}
