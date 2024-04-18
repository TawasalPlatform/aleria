export const prompt = `- Chart generation:
Return info in the following format: {
  "data": [
    { "key": "Jan", "key": 2.3, "key": "162000" },
    { "key": "Mar", "key": "6.3", "key": "302000" },
  ],
  "series": [
    { "type": "bar", "xKey": "month", "yKey": "iceCreamSales", "direction":"direction", "stacked": false by default | true, "normalizedTo": value to normalize , if type = 'pie': "angleKey": "key", "legendItemKey: "key" },
    { "type": "line", "xKey": "month", "yKey": "avgTemp", "direction":"direction", "stacked": false by default | true, "normalizedTo": value to normalize,  if type = 'pie': "angleKey": "key", "legendItemKey: "key"  },
    ]
}`;
