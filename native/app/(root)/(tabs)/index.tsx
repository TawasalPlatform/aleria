import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Message } from "@aleria/db";
import { useEffect, useState } from "react";

export default function HomeScreen() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    async function load() {
      setMessages(await get({}));
    }

    load();
  }, []);

  return <Chat initialMessages={messages} feed />;
}
