import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const email = ({ chatId, content }: any) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="m-0 flex min-w-[665px] max-w-[665px] flex-col gap-1 px-3 py-0 transition-all"
    >
      <AccordionItem value={chatId} className="m-0 border-0 p-0">
        <AccordionTrigger className="gap-2 p-0 text-left font-normal hover:no-underline">
          <div>
            <div className="mb-1">
              <h4 className="font-semibold">{content.subject}</h4>
              <h5 className="text-muted-foreground text-base">
                {content.from}
              </h5>
              <p className="text-muted-foreground text-xs">
                {/* {formatDistanceToNow(content.createdAt, { addSuffix: true })} */}
              </p>
            </div>
            <div className="text-muted-foreground line-clamp-2 text-xs">
              <Markdown
                className="prose prose-sm text-muted-foreground dark:prose-invert"
                remarkPlugins={[remarkGfm]}
              >
                {content.snippet}
              </Markdown>
            </div>
            {/* {email.attachments.length > 0 && (
              <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                {email.attachments.map((attachment, index) => (
                  <div key={index} className="flex items-center gap-1">
                    <Paperclip className="h-4 w-4" />
                    <span>{attachment?.name}</span>
                  </div>
                ))}
              </div>
            )} */}
          </div>
        </AccordionTrigger>
        <AccordionContent className="py-2">
          <Markdown
            className="prose prose-sm dark:prose-invert"
            remarkPlugins={[remarkGfm]}
          >
            {content.body}
          </Markdown>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
