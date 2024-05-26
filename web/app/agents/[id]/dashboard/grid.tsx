import "@/app/actions/theme.css";
import "@/app/globals.css";
import "ag-grid-charts-enterprise";
import { GridReadyEvent } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import "ag-grid-enterprise";
import { LicenseManager } from "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import { useState } from "react";

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

export const prompt = `Request to docs in database:
    \`– {function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_URL}/api/sql', query: "sql query"}}\`
`;

export const Grid = ({
  data,
  query,
}: {
  data: any[] | undefined;
  query: string | undefined;
}) => {
  const [containerHeight, setContainerHeight] = useState<number>();

  const onGridReady = (params: GridReadyEvent) => {
    const renderedRowCount = params.api.getDisplayedRowCount();
    setContainerHeight(56 + 30 * renderedRowCount);
  };

  return (
    <div>
      {data && data[0] && (
        <>
          <div
            className={"ag-theme-custom w-full h-full max-h-[350px]"}
            style={{ height: containerHeight }}
          >
            <AgGridReact
              rowData={data}
              onGridReady={onGridReady}
              columnDefs={Object.keys(data[0]).map((key, index) => {
                return {
                  field: key,
                  headerName: key,
                };
              })}
            />
          </div>
        </>
      )}
    </div>
  );
};
