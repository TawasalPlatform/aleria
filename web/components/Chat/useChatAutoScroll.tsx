import { useEffect, useState, useRef, RefObject } from "react";
import _ from "lodash";
import { Message } from "ai";

const useChatAutoScroll = (isLoading: boolean, messages: Message[]) => {
  const [isBottom, setIsBottom] = useState<boolean>(false);
  const [userScrollingDown, setUserScrollingDown] = useState<boolean>(false);
  const lastScrollTop = useRef(0);
  const chatRef: RefObject<HTMLDivElement> = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (chatRef.current) {
        const elementHeight = chatRef.current.clientHeight;
        const scrollHeight = chatRef.current.scrollHeight;
        const scrollTop = chatRef.current.scrollTop;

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

    if (chatRef.current) {
      chatRef.current.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (chatRef.current) {
        chatRef.current.removeEventListener("scroll", handleScroll);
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
  }, [messages]);

  return chatRef;
};

export default useChatAutoScroll;
