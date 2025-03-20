import type { Root } from "hast";
import { visit } from "unist-util-visit";

const rehypeSemanticBlockquotes = () => {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "cite") {
        // node;
      }

      return;
    });
  };
};

export default rehypeSemanticBlockquotes;
