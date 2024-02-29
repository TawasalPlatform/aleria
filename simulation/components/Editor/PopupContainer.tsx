import { ContentNode } from "@/components/Editor/types";
import React, { FC, useCallback, useContext, useMemo, useState } from "react";
import { SendHorizontal, StarsIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isList, List } from "@/components/Editor/List";
import { Image, isImage, Video, isVideo } from "@/components/Editor/Image";
import { isText, Text, isHeading, Heading } from "@/components/Editor/Text";
import { PopupContext } from "@/components/Editor/index";

function useOnMountDelay(number: number) {
  const [mounted, setMounted] = useState(false);
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setMounted(true);
    }, number);
    return () => {
      clearTimeout(timeout);
    };
  }, []);
  return mounted;
}

const Popup = (props: { node: ContentNode }) => {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const performThink = useCallback(() => {
    setLoading(true);
    // perform api request here
    setTimeout(() => {
      setInput("");
      setLoading(false);
    }, 1000);
  }, []);

  const mounted = useOnMountDelay(100);

  // const buttons = useMemo(
  //   () => [
  //     "Rewrite",
  //     "Make shorter",
  //     "Make longer",
  //     "Make number of lines",
  //     "Fix spelling & grammar",
  //     "Improve writing",
  //     "Simplify language",
  //     "Change tone",
  //     "Search Web",
  //     "Upload media",
  //   ],
  //   [],
  // );
  return (
    <div
      className={`absolute z-10 left-0 top-full opacity-0 transition transform translate-x-0
        ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}
        `}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mt-2 p-2 space-x-2 rounded-sm bg-card border border-card-foreground shadow-xl flex items-center
          ${loading ? "animate-pulse" : ""}
          `}
      >
        <StarsIcon className="text-primary mx-1" />
        <Input
          disabled={loading}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              performThink();
            }
          }}
          className="h-8 w-64"
          placeholder="Ask AI"
        />
        <Button
          disabled={!input || loading}
          className="h-8 w-12"
          size="sm"
          onClick={() => {
            performThink();
          }}
        >
          {loading ? "..." : <SendHorizontal size={16} />}
        </Button>
      </div>
      {/*<div className="mt-2 px-1 py-2 bg-white border border-gray-200 shadow-xl space-y-1 rounded-sm w-64">*/}
      {/*  {buttons.map((b) => (*/}
      {/*    <div*/}
      {/*      key={b}*/}
      {/*      className="px-2 py-1 text-xs hover:bg-gray-100 flex items-center rounded"*/}
      {/*    >*/}
      {/*      <StarsIcon className="text-pink-400 mx-1" size={12} />*/}
      {/*      {b}*/}
      {/*    </div>*/}
      {/*  ))}*/}
      {/*</div>*/}
    </div>
  );
};

const getTag = (
  node: ContentNode,
): FC<{ node: ContentNode<any> }> | undefined => {
  if (isList(node)) return List;
  if (isImage(node)) return Image;
  if (isText(node)) return Text;
  if (isHeading(node)) return Heading;
  if (isVideo(node)) return Video;
};

export const PopupContainer = ({ node }: { node: ContentNode }) => {
  const { setHovered, hovered, selected, setSelected } =
    useContext(PopupContext);

  const Tag = getTag(node);

  console.log({ Tag });
  if (Tag === undefined) return null;

  return (
    <div
      className={`
        w-full flex flex-1 justify-stretch
        relative
        border-2 border-transparent
        rounded-xl
        transition
        ${hovered?.id && hovered?.id == node.id ? " bg-secondary" : ""}
        ${selected?.id && selected?.id == node.id ? "border-pink-400" : ""}
      `}
      onPointerOver={(e) => {
        e.stopPropagation();
        console.log("hovered", node.id);
        setHovered(node);
      }}
      onPointerLeave={(e) => {
        setHovered(undefined);
      }}
      onClick={(e) => {
        e.stopPropagation();
        setSelected(node);
      }}
    >
      {/* {selected?.id && selected?.id == node.id && <Popup node={node} />} */}

      <Tag node={node} />
    </div>
  );
};
