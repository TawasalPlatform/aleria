import { Message } from "@aleria/db";
import _ from "lodash";
import { RefObject, useEffect, useRef, useState } from "react";

const useChatAutoScroll = (isLoading: boolean, messages: Message[]) => {
  const [isBottom, setIsBottom] = useState<boolean>(false);
  const [userScrollingDown, setUserScrollingDown] = useState<boolean>(false);
  const lastScrollTop = useRef(0);
  const chatRef: RefObject<HTMLDivElement> = useRef(null);

  useEffect(() => {
    const chatElement = chatRef.current;
    const handleScroll = () => {
      if (chatElement) {
        const elementHeight = chatElement.clientHeight;
        const scrollHeight = chatElement.scrollHeight;
        const scrollTop = chatElement.scrollTop;

        if (scrollTop > lastScrollTop.current) {
          setUserScrollingDown(true);
        } else {
          setUserScrollingDown(false);
        }
        lastScrollTop.current = scrollTop;

        if (elementHeight + scrollTop >= scrollHeight - 10) {
          setIsBottom(true);
        } else {
          setIsBottom(false);
        }
      }
    };

    if (chatElement) {
      chatElement.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (chatElement) {
        chatElement.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  const debouncedScrollToBottom = _.debounce(() => {
    if (isLoading && !isBottom && !userScrollingDown && chatRef.current) {
      chatRef.current.scrollTo({
        top: chatRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, 100);

  useEffect(() => {
    debouncedScrollToBottom();
  }, [messages, debouncedScrollToBottom]);

  return chatRef;
};

export default useChatAutoScroll;
