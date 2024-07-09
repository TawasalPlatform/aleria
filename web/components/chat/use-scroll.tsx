import { useEffect, useLayoutEffect, useState } from "react";

export const useScroll = ({
  scrollToBottomOnMount,
}: {
  scrollToBottomOnMount?: boolean;
}) => {
  const [isBottom, setIsBottom] = useState(true);

  const scrollToEnd = () => {
    window.scrollTo({
      behavior: "instant",
      top: document.body.scrollHeight,
    });
  };

  useLayoutEffect(() => {
    const handleScroll = () => {
      const isScrolledToBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight;
      setIsBottom(isScrolledToBottom);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (scrollToBottomOnMount) {
      scrollToEnd();
    }
  }, []);

  return { isBottom, scrollToEnd };
};
