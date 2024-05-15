import { ChevronRight } from "lucide-react";
import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "./theme.css";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTheme } from "next-themes";
import "ag-grid-community/styles/ag-theme-quartz.css";

export const prompt = `Request to docs in database:
    \`{function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_URL}/api/sql', query: "sql query"}}\`
`;

export const SqlQuery = ({
  data,
  query,
}: {
  data: any[] | undefined;
  query: string | undefined;
}) => {

  const { theme } = useTheme();

  return (
    <Accordion type="single" collapsible className="mb-2">
      <AccordionItem value="item-1">
        <div className="flex flex-col gap-3 max-w-[750px]">
          <AccordionTrigger className="text-primary font-semibold py-2">
            <p className="text-primary mb-1 flex align-middle items-center">
              <ChevronRight size={20} className="mr-.5" /> Retrieved from database by
              SQL query:
            </p>
          </AccordionTrigger>
          <AccordionContent>
            {data && data[0] ? (
              <div
                className={theme === "dark" ? "ag-theme-quartz-auto-dark" : "ag-theme-custom"}
                style={{ height: 600, width: 750 }}
              >
                <AgGridReact
                  rowData={data}
                  rowSelection={"multiple"}
                  rowMultiSelectWithClick
                  pagination
                  tooltipShowDelay={1250}
                  paginationPageSize={20}
                  columnDefs={Object.keys(data[0]).map((key, index) => {
                    if (index === 0) {
                      return {
                        field: key,
                        checkboxSelection: true,
                        filter: true,
                      };
                    } else {
                      return {
                        field: key,
                        filter: true,
                      };
                    }
                  })}
                />
              </div>
            ) : (
              <p>No data available</p>
            )}
          </AccordionContent>
          <p className="text-muted-foreground text-xs mb-2">&quot;{query}&quot;</p>
        </div>
      </AccordionItem>
    </Accordion>
  );
};
