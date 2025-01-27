export type DataObject = {
  [key: string]: string | number;
};

const palette = [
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
];

export function generateColorFromPalette(index: number) {
  return palette[index];
}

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

export const loadingTitle = `generating chart, wait for it...`;
