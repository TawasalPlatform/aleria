"use client";

import { Agent, User } from "@/types/common";

import React, {
  FormEvent,
  LegacyRef,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { MessageType } from "@aleria/db";

import { useAudioContext } from "@/lib/chat/audio";
import { cn } from "@/lib/utils";
import bg from "@/public/aleria.svg";

import { extractResponseWithoutActions } from "@/lib/extractJsonFields";

import { Header } from "@/components/header";
import Image from "next/image";
import { useDrop } from "react-dnd";

import { Actions } from "@/components/chat/actions";
import { Hints } from "@/components/chat/hints";
import { Message } from "@/components/chat/message";
import { useAgentEvents } from "@/components/chat/use-agent";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { Textarea } from "@/components/ui/textarea";
import { useSocket } from "@/lib/chat/socket";
import { useChat } from "@/lib/chat/useChat";
import { ChevronRight } from "lucide-react";

export const ItemTypes = {
  doc: "doc",
  widget: "widget",
};

interface ChatProps {
  id?: string;
  agent: Agent;
  user: User;
  header?: ReactNode;
  initialMessages?: MessageType[];
}

export type Model = "aleria" | "deepseek";

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<functioncall>[\s\S]*?<\/functioncall>/gs;
  const actionsMatches = content.match(pattern);

  if (actionsMatches?.[0]) {
    return content.replace(actionsMatches?.[0], "");
  }

  return content;
}

export function Chat({ agent, initialMessages, user }: ChatProps) {
  const [audioContext] = useAudioContext();

  const chatRef = useRef<HTMLDivElement>(null);
  const [isVoiceActivated, setVoiceActivated] = useState(false);
  const [model, setModel] = useState<Model>("aleria");

  function decodeAudioBuffer(arrayBuffer: ArrayBuffer) {
    return audioContext.decodeAudioData(arrayBuffer);
  }

  async function fetchAudio(url: string) {
    const response = await fetch(url);
    const arrayBuffer = response.arrayBuffer();

    return arrayBuffer;
  }

  const fetchAndBufferData = async (content: string) => {
    const url = `${process.env.NEXT_PUBLIC_TOOLS_API_URL}/api/v1/audio/stream?prompt=${content}`;

    const decodedBuffer = await decodeAudioBuffer(await fetchAudio(url));

    // console.log({ audioContext });

    if (decodedBuffer) {
      const source = audioContext.createBufferSource();

      source.buffer = decodedBuffer;
      source.connect(audioContext.destination);
      source.start();
      source.onended = () => source.disconnect();
    }
  };

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    setInput,
  } = useChat({
    agentId: agent.id,
    userId: user.id,
    isVoiceActivated,
    isActionsEnabled: true,
    model,
    initialMessages: (initialMessages as MessageType[]) || [],
    onFinish: (message) => {
      if (isVoiceActivated && message.content) {
        fetchAndBufferData(extractResponseWithoutActions(message.content));
      }
    },
  });

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [draggable] = useState(false);
  const [, setEditedMessage] = useState<string>("");
  const [editedMsgIndex, setEditedIndex] = useState<number>(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const socket = useSocket();
  useAgentEvents(agent.id, socket);

  useEffect(() => {
    const textarea = textareaRef.current;

    if (textarea) {
      textarea.style.height = "auto";

      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 7 * 24;

      textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
  }, [input]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (chatRef.current) {
      chatRef.current.scrollTo({
        top: chatRef.current.scrollHeight,
        behavior: "smooth",
      });
    }

    handleSubmit(e);
  }

  const startEdit = async (message: string, index: number) => {
    setIsEditing(true);
    setEditedIndex(index);
    setEditedMessage(message);
  };

  const [{ canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.doc,
    drop: () => ({ name: "Dustbin" }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTo({
        top: chatRef.current.scrollHeight,
        behavior: "instant",
      });
    }
  }, []);

  return (
    <div
      className="relative"
      ref={drop as unknown as LegacyRef<HTMLDivElement>}
    >
      {canDrop && <Dropzone>Drop files from Data Room</Dropzone>}
      <div
        ref={chatRef}
        className="pwa:h-screen relative flex h-dvh w-full flex-col overflow-auto"
      >
        <div className={cn("sticky left-0 right-0 top-0 z-50")}>
          <Header
            setModel={setModel}
            model={model}
            agent={agent}
            isLoading={isLoading}
            messages={messages}
            setMessages={setMessages}
            isVoiceActivated={isVoiceActivated}
            setVoiceActivated={setVoiceActivated}
          />
        </div>
        <div className="flex grow flex-col justify-end gap-3 p-4">
          {!messages.length ? (
            <>
              <Image
                src={bg}
                className="mx-auto grow select-none bg-center bg-no-repeat"
                width={150}
                height={150}
                alt="bg"
              />
              <Hints setInput={setInput} />
            </>
          ) : (
            messages.map(({ id, role, content, userId, user }, index) => {
              const cleanedContent = getContentWithoutFunctionCall(content);

              return (
                <React.Fragment key={id}>
                  {role !== "user" && role !== "assistant" && (
                    <Actions content={content} name={role as any} id={id} />
                  )}

                  {(role === "user" || role === "assistant") &&
                    cleanedContent.length > 0 && (
                      <Message
                        id={id}
                        role={role}
                        content={cleanedContent}
                        isEditing={isEditing}
                        index={index}
                        editedMsgIndex={editedMsgIndex}
                        userId={userId}
                        messages={messages}
                        agent={agent}
                        setIsEditing={setIsEditing}
                        startEdit={startEdit}
                        isLoading={isLoading}
                        isVoiceActivated={isVoiceActivated}
                        user={user}
                        model={model}
                      />
                    )}
                </React.Fragment>
              );
            })
          )}
        </div>
        <div className="bg-background sticky bottom-0 left-0 right-0 z-50 w-full backdrop-blur-md">
          <form
            onSubmit={onSubmit}
            className="relative flex w-full items-end px-4 pb-6 pt-2 md:pb-2"
          >
            <Textarea
              ref={textareaRef}
              placeholder="Message…"
              value={input}
              onChange={handleInputChange}
              rows={1}
              className="border-border/50 min-h-[50px] resize-none items-center pr-10 text-base focus-visible:ring-transparent"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  onSubmit(e as unknown as FormEvent<HTMLFormElement>);
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              className="absolute bottom-7 right-5 ml-2 md:bottom-[13px]"
              disabled={isLoading || isEditing}
            >
              <ChevronRight size={28} />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
