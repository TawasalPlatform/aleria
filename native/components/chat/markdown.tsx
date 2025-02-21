import React from "react";
import { Text, View } from "react-native";
import FitImage from "react-native-fit-image";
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
  code_inline: (node, children, parent, styles, inheritedStyles = {}) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="prose bg-muted/50 prose-slate text-muted-foreground dark:prose-invert font-mono text-xl font-semibold"
    >
      {node.content}
    </Text>
  ),
  heading1: (node, children, parent, styles, inheritedStyles) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="mb-3 text-4xl font-semibold leading-8"
    >
      {children}
    </Text>
  ),
  heading2: (node, children, parent, styles, inheritedStyles) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="mb-3 text-3xl font-semibold leading-8"
    >
      {children}
    </Text>
  ),
  heading3: (node, children, parent, styles, inheritedStyles) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="mb-3 text-2xl font-semibold leading-8"
    >
      {children}
    </Text>
  ),
  heading4: (node, children, parent, styles, inheritedStyles) => (
    <Text
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="mb-3 text-xl font-semibold leading-8"
    >
      {children}
    </Text>
  ),
  bullet_list: (node, children, parent, styles, inheritedStyles) => (
    <View
      key={node.key}
      style={[inheritedStyles, styles.text]}
      className="mb-3 text-xl font-semibold leading-8"
    >
      {children}
    </View>
  ),
  image: (
    node,
    children,
    parent,
    styles,
    allowedImageHandlers,
    defaultImageHandler,
  ) => {
    const { src, alt } = node.attributes;
    console.log("img", node.attributes);
    return (
      <FitImage
        key={node.key}
        source={{
          uri: src,
        }}
        alt={alt}
        className="bg-background h-full w-full overflow-hidden rounded-xl"
      />
    );
  },
};
