"use client";

import ihcdots from "@/public/ihc-dots.png";
import { chunk } from "lodash";
import Link from "next/link";

export const queries = [
  { query: "EV charging infrastructure providers" },
  { query: "Laser cutting for construction services" },
  { query: "Event furniture rentals" },
  { query: "Sustainable district cooling systems" },
  { query: "Residential renewable energy solutions" },
  { query: "Fiberglass reinforced concrete makers" },
  { query: "Precast concrete suppliers" },
  { query: "Abu Dhabi luxury hotel management" },
  { query: "Fire-rated door installation" },
  { query: "Custom modular kitchen cabinets" },
  { query: "Water desalination tech providers" },
  { query: "Luxury villa interior design" },
  { query: "Land reclamation consultancy" },
  { query: "Fire safety testing" },
  { query: "Smart irrigation for sustainable agriculture" },
  { query: "Waste management & recycling services" },
  { query: "Private jet charters" },
  { query: "Fire-resistant building materials" },
  { query: "Offshore marine support services" },
  { query: "Corporate insurance" },
  { query: "Farm food distributor in UAE" },
];

function makeQueryLink(query: string) {
  return `/search/${query}`;
}

const promoQuestionsChunked = chunk(queries, 12);

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

function Chip({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        "bg-card rounded-full px-3 py-1 hover:opacity-70",
        className,
      )}
    >
      <span className="text-card-foreground">{children}</span>
    </div>
  );
}

export default function OneIhc() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollDirectionRef = useRef<number>(1);

  useEffect(() => {
    const scrollInterval = setInterval(() => {
      if (scrollContainerRef.current) {
        const { scrollLeft, clientWidth, scrollWidth } =
          scrollContainerRef.current;

        const newScrollLeft = scrollLeft + scrollDirectionRef.current;

        if (newScrollLeft >= scrollWidth - clientWidth) {
          scrollDirectionRef.current = -1;
        } else if (newScrollLeft <= 0) {
          scrollDirectionRef.current = 1;
        }

        scrollContainerRef.current.scrollLeft = newScrollLeft;
      }
    }, 30);

    return () => clearInterval(scrollInterval);
  }, []);

  return (
    <section className="border-primary/40 bg-card/5 relative flex flex-col rounded-lg border pt-4 sm:-ml-3">
      <div
        ref={scrollContainerRef}
        className="scrollbar-hide z-10 flex w-full flex-wrap overflow-x-auto px-3"
      >
        {promoQuestionsChunked.map((queries, index) => (
          <div
            className="flex shrink-0 gap-2"
            key={`${queries[0].query}-${index}`}
          >
            {queries.slice(0, 6).map(({ query }, i) => (
              <div className="mb-2" key={query}>
                <Link href={`https://discover.1ihc.com/search/${query}`}>
                  <Chip>{query}</Chip>
                </Link>
              </div>
            ))}
          </div>
        ))}
      </div>

      <Button
        variant="ghost-primary"
        className="text-primary ml-auto pr-1"
        asChild
      >
        <a href="https://discover.1ihc.com">
          explore more <ChevronRight size={20} />
        </a>
      </Button>

      <Image src={ihcdots} alt="bg" className="absolute bottom-0" />
    </section>
  );
}
