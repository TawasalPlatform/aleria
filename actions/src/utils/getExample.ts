type Params = {
  name: string;
  params: {}; // update if have neccessay fields
};

export const getExample = (example: Params) =>
  `<functioncall>${JSON.stringify(example)}</functioncall>`;

export const getDefinition = (
  title: string,
  schema: { name: string; params: any },
) => `– ${title}:
  ${JSON.stringify(schema)}`;
