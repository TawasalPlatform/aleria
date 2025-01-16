import { iconSetQuartzRegular, themeQuartz } from "@ag-grid-community/theming";
import { AgChartTheme } from "ag-charts-enterprise";
import html2canvas from "html2canvas";
import { useTheme } from "next-themes";

export const loadingTitle = `generating chart, wait for it...`;

export type DataPoint = any[];

export type InterlinkedTypes = "bar" | "line" | "area" | "waterfall";

export type InterlinkedParams = {
  data: string | DataPoint;
  connectionId?: string;
  sqlQuery?: string;
  xKey: string;
  title: string;
};

export type InterlinkedResult = DataPoint;

export type BubbleScatterTypes = "bubble" | "scatter";

export const key =
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b";

function getTheme(theme: string, systemTheme: string) {
  if (theme === "system") {
    if (systemTheme === "dark") {
      return "ag-polychroma-dark";
    }

    return "ag-polychroma";
  }

  if (theme === "dark") {
    return "ag-polychroma-dark";
  }

  return "ag-polychroma";
}

export function useAGTheme(): AgChartTheme {
  const { theme, systemTheme } = useTheme();

  return {
    baseTheme: getTheme(theme!, systemTheme!) as
      | "ag-polychroma"
      | "ag-polychroma-dark",
    palette: {
      fills: [
        "#ef4444",
        "#f59e0b",
        "#84cc16",
        "#10b981",
        "#06b6d4",
        "#3b82f6",
        "#8b5cf6",
        "#d946ef",
        "#f43f5e",
        "#fb923c",
        "#facc15",
        "#4ade80",
        "#2dd4bf",
        "#38bdf8",
        "#818cf8",
        "#c084fc",
        "#f472b6",
      ],
    },
    overrides: {
      common: {
        title: {
          fontSize: 24,
        },
      },
    },
  };
}

export function handleCopyPng(id: string) {
  const input = document.getElementById(id);

  if (input) {
    html2canvas(input).then((canvas) => {
      canvas.toBlob((blob) => {
        navigator.clipboard.write([
          new ClipboardItem(
            // @ts-expect-error idk
            { "image/png": blob },
          ),
        ]);
      }, "image/png");
    });
  }
}

// to use myTheme in an application, pass it to the theme grid option
export const gridTheme = themeQuartz.withPart(iconSetQuartzRegular).withParams({
  accentColor: "#03FF00",
  borderColor: "#181D1F12",
  borderRadius: "0px",
  fontFamily: [
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "Oxygen-Sans",
    "Ubuntu",
    "Cantarell",
    "Helvetica Neue",
    "sans-serif",
  ],
  headerBackgroundColor: "#FBFBFB",
  headerFontSize: 14,
  rowBorder: true,
  sidePanelBorder: false,
  spacing: "8px",
  wrapperBorder: false,
  wrapperBorderRadius: "0px",
});

type DataObject = {
  [key: string]: string | number;
};

export function transformData<T extends DataObject>(data?: T[] | null): T[] {
  if (!data) return [];

  return data.map((obj) => {
    const [firstKey] = Object.keys(obj);
    return {
      [firstKey]: obj[firstKey],
      ...Object.fromEntries(
        Object.entries(obj)
          .slice(1)
          .map(([key, value]) => [
            key,
            isNaN(Number(value)) ? value : Number(value),
          ]),
      ),
    } as T;
  });
}
