import { Text } from "react-native";
import { MarkdownProps } from "react-native-markdown-display";

export const rules: MarkdownProps["rules"] = {
  text: (node, children, parent, styles, inheritedStyles = {}) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="prose prose-slate dark:prose-invert text-xl leading-8"
    >
      {node.content}
    </Text>
  ),
};
