import { Message } from "ai";
import _ from "lodash";
import { useEffect, useState } from "react";

const useChatAutoScroll = (isLoading: boolean, messages: Message[]) => {
  const [isBottom, setIsBottom] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop =
        window.scrollY ||
        window.pageYOffset ||
        document.body.scrollTop + (document.documentElement.scrollTop || 0);

      // Check if the user has scrolled to the bottom
      if (windowHeight + scrollTop >= documentHeight - 10) {
        setIsBottom(true);
      } else {
        setIsBottom(false);
      }
    };

    // Attach the event listener when the component mounts
    window.addEventListener("scroll", handleScroll);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const debouncedScrollToBottom = _.debounce(() => {
    if (isLoading && isBottom) {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth",
      });
    }
  }, 100);

  useEffect(() => {
    debouncedScrollToBottom();
  }, [messages]);
};

export default useChatAutoScroll;
