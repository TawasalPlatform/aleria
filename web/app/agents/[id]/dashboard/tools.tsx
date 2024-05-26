"use client";

import { RenderChart } from "@/app/actions/chart";
import { JsonToTable } from "@/app/actions/custom-table";
import { Email } from "@/app/actions/email";
import { ImageChunk } from "@/app/actions/image";
import { RetrieveDocs } from "@/app/actions/retrieve";
import { SearchSource } from "@/app/actions/search-source";
import { VideoChunk } from "@/app/actions/video";
import { WolframAlpha } from "@/app/actions/wolfram";
import { Grid } from "@/app/agents/[id]/dashboard/grid";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Agent, ToolCalls, ToolResult } from "@/types/common";

export const Tools = (props: { tools: ToolCalls; agent: Agent }) => {
  const toolsArray = Object.entries(props.tools);
  const { actionsPrompt } = props.agent;

  if (toolsArray.length > 0) {
    return (
      <div className="pb-4 h-full w-full">
        {toolsArray.map(([key, updates]) => {
          const url = updates[0]?.arguments?.url;
          const name = updates[0]?.name;
          const lastUpdate = updates[updates.length - 1];
          const result: ToolResult | undefined = (() => {
            try {
              return lastUpdate.result
                ? JSON.parse(lastUpdate.result as string)
                : undefined;
            } catch (e) {
              return undefined;
            }
          })();

          if (url?.match(/\/search/)) {
            return (
              <SearchSource
                key={key}
                sources={result?.organic}
                query={lastUpdate?.arguments?.query}
                error={result?.error}
              />
            );
          } else if (url?.match(/wolfram/)) {
            return (
              <WolframAlpha
                key={key}
                params={lastUpdate?.arguments}
                result={result}
              />
            );
          } else if (name?.includes("chart")) {
            return (
              <RenderChart
                key={key}
                id={key}
                chartData={lastUpdate?.arguments?.data}
                options={lastUpdate?.arguments?.series}
              />
            );
          } else if (url?.match(/\/send_email/)) {
            return (
              <Email key={key} params={lastUpdate?.arguments} result={result} />
            );
          } else if (url?.match(/\/generate_image/)) {
            return (
              <ImageChunk
                key={key}
                query={lastUpdate?.arguments?.prompt}
                src={result?.imageURL}
                error={result?.error}
              />
            );
          } else if (url?.match(/\/retrieve/)) {
            return (
              <RetrieveDocs
                key={key}
                // @ts-expect-error fix later
                result={result}
                args={lastUpdate.arguments}
              />
            );
          } else if (url?.match(/\/sql/)) {
            return (
              <Grid
                key={key}
                data={result?.data}
                query={lastUpdate?.arguments?.query}
              />
            );
          } else if (url?.match(/\/generate_video/)) {
            return (
              <VideoChunk
                key={key}
                src={result?.videoURL}
                error={result?.error}
              />
            );
          } else if (url && actionsPrompt.includes(url)) {
            return (
              <Accordion
                type="single"
                collapsible
                className="mb-2 w-[60%]"
                key={key}
              >
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-primary font-semibold py-2">
                    Used custom action
                  </AccordionTrigger>
                  <AccordionContent>
                    <pre className="break-words max-w-[550px] overflow-auto">
                      {JSON.stringify(updates, null, 2)}
                    </pre>
                    <JsonToTable obj={result} />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            );
          }

          return (
            <>
              <Accordion
                type="single"
                collapsible
                className="mb-2 w-[60%]"
                key={key}
              >
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-primary font-semibold py-2">
                    Used custom action
                  </AccordionTrigger>
                  <AccordionContent>
                    <pre className="break-words max-w-[550px] overflow-auto">
                      {JSON.stringify(updates, null, 2)}
                      <JsonToTable obj={result} />
                    </pre>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </>
          );
        })}
      </div>
    );
  }

  return null;
};
