import { useEffect, useLayoutEffect, useState } from "react";

export const useScroll = ({
  scrollToBottomOnMount,
}: {
  scrollToBottomOnMount?: boolean;
}) => {
  const [isBottom, setIsBottom] = useState(true);
  const [isTop, setIsTop] = useState(true);

  const scrollToBottom = () => {
    window.scrollTo({
      behavior: "instant",
      top: document.body.scrollHeight,
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      behavior: "instant",
      top: 0,
    });
  };

  useLayoutEffect(() => {
    const handleScroll = () => {
      const isScrolledToBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight;
      const isScrolledToTop = window.scrollY === 0;

      setIsBottom(isScrolledToBottom);
      setIsTop(isScrolledToTop);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (scrollToBottomOnMount) {
      scrollToBottom();
    }
  }, [scrollToBottomOnMount]);

  return { isBottom, isTop, scrollToBottom, scrollToTop };
};
