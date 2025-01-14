import { Text } from "react-native";
import { MarkdownProps } from "react-native-markdown-display";

export const rules: MarkdownProps["rules"] = {
  text: (node, children, parent, styles, inheritedStyles = {}) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="text-xl leading-8"
    >
      {node.content}
    </Text>
  ),
};
