"use client";
import { defaultPageLimit } from "@/app/logs/utils/paging";
import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

const LoadingListener = (props: { lastItem?: string }) => {
  const query = useLogQuery();
  const endOfPageDivRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;

        if (entry.isIntersecting) {
          console.log(`End of page reached, adding ${defaultPageLimit}`);
          query.replace(
            "limit",
            `${Number(query.current.limit ?? defaultPageLimit) + defaultPageLimit}`,
            props.lastItem,
          );
          // Do something here
        }
      },
      {
        root: null, // observing for viewport
        rootMargin: "0px",
        threshold: 0.1, // Adjust this value based on when you want the callback to fire
      },
    );

    if (endOfPageDivRef.current) {
      observer.observe(endOfPageDivRef.current);
    }

    return () => {
      if (endOfPageDivRef.current) {
        observer.unobserve(endOfPageDivRef.current); // eslint-disable-line react-hooks/exhaustive-deps
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex justify-center" ref={endOfPageDivRef}>
      <Loader2 className="animate-spin" />
    </div>
  );
};
export default LoadingListener;
