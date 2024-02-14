import { Message } from "ai";
import _ from "lodash";
import { useEffect, useState, useRef, RefObject } from "react";

const useChatAutoScroll = (isLoading: boolean, messages: Message[]) => {
  const [isBottom, setIsBottom] = useState<boolean>(false);
  const chatRef: RefObject<HTMLDivElement> = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (chatRef?.current) {
        const elementHeight = chatRef?.current.clientHeight;
        const scrollHeight = chatRef?.current.scrollHeight;
        const scrollTop = chatRef?.current.scrollTop;

        // Check if the user has scrolled to the bottom
        if (elementHeight + scrollTop >= scrollHeight - 10) {
          setIsBottom(true);
        } else {
          setIsBottom(false);
        }
      }
    };

    // Attach the event listener when the component mounts
    if (chatRef?.current) {
      chatRef?.current.addEventListener("scroll", handleScroll);
    }

    // Clean up the event listener when the component unmounts
    return () => {
      if (chatRef?.current) {
        chatRef?.current.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  const debouncedScrollToBottom = _.debounce(() => {
    if (isLoading && !isBottom && chatRef.current) {
      chatRef.current.scrollTo({
        top: chatRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, 100);

  useEffect(() => {
    debouncedScrollToBottom();
  }, [messages]);

  return chatRef;
};

export default useChatAutoScroll;
