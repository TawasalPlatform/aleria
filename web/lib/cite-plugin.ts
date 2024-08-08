import { visit } from "unist-util-visit";

export const remarkCitePlugin = () => {
  return (tree: any) => {
    visit(tree, "text", (node, index, parent) => {
      if (node.processed) return;

      const citeRegex = /\[(\d+)\]/g;
      const matches = [...node.value.matchAll(citeRegex)];

      if (matches.length > 0) {
        const newChildren = [];
        let lastIndex = 0;

        matches.forEach((match) => {
          const [fullMatch] = match;
          const matchIndex = match.index;

          if (lastIndex < matchIndex) {
            newChildren.push({
              type: "text",
              value: node.value.slice(lastIndex, matchIndex),
              processed: true,
            });
          }

          newChildren.push({
            type: "cite",
            data: {
              hName: "cite",
              hProperties: { className: "citation" },
            },
            children: [
              {
                type: "text",
                value: fullMatch,
                processed: true,
              },
            ],
            processed: true,
          });

          lastIndex = matchIndex + fullMatch.length;
        });

        if (lastIndex < node.value.length) {
          newChildren.push({
            type: "text",
            value: node.value.slice(lastIndex),
            processed: true,
          });
        }

        parent.children.splice(index, 1, ...newChildren);
      }
    });
  };
};
