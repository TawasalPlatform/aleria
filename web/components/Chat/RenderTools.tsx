import { ToolCalls } from "@/lib/extractJsonFields";
import { SearchSource } from "@/components/Chat/RenderChunks/SearchSource";
import { ImageChunk } from "@/components/Chat/RenderChunks/ImageChunk";
import { RetrieveDocs } from "@/components/Chat/RenderChunks/RetrieveDocs";
import { VideoChunk } from "@/components/Chat/RenderChunks/VideoChunk";
import { Email } from "@/components/Chat/RenderChunks/Email";
import { WolframAlpha } from "@/components/Chat/RenderChunks/WolframAlpha";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Agent } from "@/types/common";
import { JsonToTable } from "@/components/Chat/RenderChunks/CustomTable";

type JsonValue = string | number | boolean | { [key: string]: JsonValue } | JsonValue[];

export const RenderTools = (props: { tools: ToolCalls, agent: Agent }) => {
  const toolsArray = Object.entries(props.tools);
  const { actions_prompt } = props.agent || {};

  const jsonData = {
    "ktype": 14788,
    "Brand": "ALFA ROMEO",
    "Model": "156 Sportwagon (932_)",
    "Motorisation": "1.9 JTD (932B2)",
    "From": "199702",
    "To": "200605",
    "KW": 77,
    "CV": 105,
    "ccmTax": "01910",
    "ccmTech": "01910",
    "Lit": "0190",
    "Cyl": 4,
    "Doors": "",
    "attelage": "",
    "TankCap": "",
    "Voltage": "",
    "ABS": "",
    "TCS": "",
    "EngType": "Diesel",
    "FuelMixForm": "Injection directe",
    "DriveType": "Traction avant",
    "BrakeType": "Frein à disque",
    "BrakeSys": "hydraulique",
    "Valves": "02",
    "FuelType": "Diesel",
    "CatType": "avec catalyseur diesel (cat. oxi)",
    "BodyType": "Break",
    "AssemblyGroup": [
      {
        "AssGrpNo": 2,
        "AssemblyGroup": "Dispositif d'attelage",
        "Genarts": [
          {
            "GenArtNo": 39,
            "StandardisedArticleDescription": "Dispositif",
            "Description": "Dispositif d'attelage",
            "Brands": [
              {
                "BrandNo": 41,
                "BrandName": "BOSAL",
                "Articles": [
                  "026-571"
                ]
              },
              {
                "BrandNo": 6102,
                "BrandName": "ACPS-ORIS",
                "Articles": [
                  "026-571"
                ]
              },
              {
                "BrandNo": 173,
                "BrandName": "RAMEDER",
                "Articles": [
                  "100143",
                  "100144"
                ]
              },
            ]
          },
        ]
      },
    ],
    "Engine": [{
      "Bore": 82000,
      "ComprFrom": 1850,
      "CrankBearQuant": 5,
      "Cyl": 4,
      "EngCode": "AR 32302",
      "EngNo": 9769,
      "HPFrom": 105,
      "ModelYearFrom": "199709",
      "ModelYearTo": "",
      "RPMTorqFrom": 2000,
      "RPMkWFrom": 4000,
      "SalesTerm": "",
      "Stroke": 90400,
      "TorqFrom": 255,
      "Valves": 8,
      "ccmTaxFrom": 1910,
      "ccmTechFrom": 1910,
      "kWFrom": 77,
      "litTechFrom": 190
    }]
  }

  if (toolsArray.length > 0) {
    return (
      <div className="pb-4">
        {toolsArray.map(([key, updates]) => {
          const url = updates[0]?.arguments?.url;
          const lastUpdate = updates[updates.length - 1];
          const result: any | undefined = (() => {
            try {
              return lastUpdate.result
                ? JSON.parse(lastUpdate.result)
                : undefined;
            } catch (e) {
              return undefined;
            }
          })();

          // return (
          //   <pre className="break-words max-w-[550px] overflow-auto">
          //     {JSON.stringify(updates, null, 2)}
          //   </pre>
          // );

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
          } else if (url?.match(/\/send_email/)) {
            return (
              <Email key={key} params={lastUpdate?.arguments} result={result} />
            );
          } else if (url?.match(/\/generate_image/)) {
            return (
              <ImageChunk
                key={key}
                query={lastUpdate?.arguments?.prompt}
                src={result?.choices?.[0]?.image_url as string}
                error={result?.error}
              />
            );
          } else if (url?.match(/\/retrieve/)) {
            return <RetrieveDocs key={key} result={result} />;
          } else if (url?.match(/\/generate_video/)) {
            return (
              <VideoChunk
                key={key}
                src={result?.videoURL}
                error={result?.error}
              />
            );
          } else if (actions_prompt.includes(url)) {
            return (
              <Accordion type="single" collapsible className="mb-2">
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-primary font-semibold py-2">
                    Used custom action
                  </AccordionTrigger>
                  <AccordionContent>
                    {/*<pre className="break-words max-w-[550px] overflow-auto">*/}
                      {/*{JSON.stringify(updates, null, 2)}*/}
                      <JsonToTable obj={jsonData} />
                    {/*</pre>*/}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )
          }

          return (
            <>
              <Accordion type="single" collapsible className="mb-2">
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-primary font-semibold py-2">
                    used unparsed action
                  </AccordionTrigger>
                  <AccordionContent>
                    <pre className="break-words max-w-[550px] overflow-auto">
                      {/*{JSON.stringify(updates, null, 2)}*/}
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
