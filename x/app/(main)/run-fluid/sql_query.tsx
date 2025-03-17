"use client";

import { useMemo, useState } from "react";

import { GridReadyEvent, StatusPanelDef } from "ag-grid-community";
import { LicenseManager } from "ag-grid-enterprise";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TableIcon } from "lucide-react";

export const QueryStatusPanel = ({ query }: { query: string }) => {
  return (
    <div className="flex h-full flex-col justify-center">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <p
              className="text-muted-foreground/50 cursor-pointer text-xs"
              onClick={() => {
                navigator.clipboard.writeText(query);
              }}
            >
              {query?.slice(0, 150)}
            </p>
          </TooltipTrigger>
          <TooltipContent>{query}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

type Result = unknown[];

type Params = {
  query: string;
};

export const sql_query = ({
  content: { params, error, result },
}: {
  content: {
    params: Params;
    error?: string;
    result?: Result;
  };
}) => {
  const [containerHeight, setContainerHeight] = useState<number>();
  const { query } = params;

  const statusBar = useMemo<{
    statusPanels: StatusPanelDef[];
  }>(() => {
    return {
      statusPanels: [
        {
          statusPanel: QueryStatusPanel,
          statusPanelParams: { query: query },
          align: "left",
        },
        { statusPanel: "agTotalAndFilteredRowCountComponent" },
        { statusPanel: "agTotalRowCountComponent" },
        { statusPanel: "agFilteredRowCountComponent" },
        { statusPanel: "agSelectedRowCountComponent" },
        { statusPanel: "agAggregationComponent" },
      ],
    };
  }, [query]);

  const onGridReady = (params: GridReadyEvent) => {
    const renderedRowCount = params.api.getDisplayedRowCount();

    if (renderedRowCount < 14) {
      setContainerHeight(280 + 30 * renderedRowCount);
    } else {
      setContainerHeight(800);
    }
  };
  const queryMock = `SELECT 
    year_quarter,
    SUM("Profit (loss) for the period") - LAG(SUM("Profit (loss) for the period")) OVER (ORDER BY year_quarter) AS profit_change,
    SUM("Revenue") - LAG(SUM("Revenue")) OVER (ORDER BY year_quarter) AS revenue_change,
    SUM("Net cash (used in) generated from operating activities") - LAG(SUM("Net cash (used in) generated from operating activities")) OVER (ORDER BY year_quarter) AS net_cash_operating_change,
    SUM("Net cash (used in) generated from investing activities") - LAG(SUM("Net cash (used in) generated from investing activities")) OVER (ORDER BY year_quarter) AS net_cash_investing_change,
    SUM("Cash and bank balances") - LAG(SUM("Cash and bank balances")) OVER (ORDER BY year_quarter) AS cash_balances_change,
    SUM("Borrowings (Current)") - LAG(SUM("Borrowings (Current)")) OVER (ORDER BY year_quarter) AS borrowings_current_change,
    SUM("Borrowings (Non-Current)") - LAG(SUM("Borrowings (Non-Current)")) OVER (ORDER BY year_quarter) AS borrowings_noncurrent_change,
    SUM("Loans from related parties (Non-Current)") - LAG(SUM("Loans from related parties (Non-Current)")) OVER (ORDER BY year_quarter) AS loans_noncurrent_change,
    SUM("Loans from related parties (Current)") - LAG(SUM("Loans from related parties (Current)")) OVER (ORDER BY year_quarter) AS loans_current_change,
    SUM("Non-convertible sukuk (Current)") - LAG(SUM("Non-convertible sukuk (Current)")) OVER (ORDER BY year_quarter) AS sukuk_current_change,
    SUM("Non-convertible sukuk (Non-Current)") - LAG(SUM("Non-convertible sukuk (Non-Current)")) OVER (ORDER BY year_quarter) AS sukuk_noncurrent_change,
    SUM("inventories") - LAG(SUM("inventories")) OVER (ORDER BY year_quarter) AS inventories_change,
    SUM("Trade and other receivables (Non-current)") - LAG(SUM("Trade and other receivables (Non-current)")) OVER (ORDER BY year_quarter) AS receivables_noncurrent_change,
    SUM("Trade and other receivables (Current)") - LAG(SUM("Trade and other receivables (Current)")) OVER (ORDER BY year_quarter) AS receivables_current_change,
    SUM("Trade and other payables (Current)") - LAG(SUM("Trade and other payables (Current)")) OVER (ORDER BY year_quarter) AS payables_current_change,
    SUM("Trade and other payables (Non-current)") - LAG(SUM("Trade and other payables (Non-current)")) OVER (ORDER BY year_quarter) AS payables_noncurrent_change,
    SUM("Market Cap") - LAG(SUM("Market Cap")) OVER (ORDER BY year_quarter) AS market_cap_change,
    SUM("Number of Primary Companies") - LAG(SUM("Number of Primary Companies")) OVER (ORDER BY year_quarter) AS num_primary_companies_change,
    SUM("Num of Subsidaries") - LAG(SUM("Num of Subsidaries")) OVER (ORDER BY year_quarter) AS num_subsidaries_change
FROM ihc_consolidated
WHERE year = 2024
GROUP BY year_quarter
ORDER BY year_quarter;
`;
  return (
    <div>
      <p className="text-primary animate-fadeIn flex items-center pl-3 text-lg font-semibold">
        <TableIcon size={20} className="mr-1" /> 37 rows returned from database
      </p>
    </div>
  );
};
