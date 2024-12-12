import Markdown from "react-markdown";

const text = `# Support

If you have any questions or need help, please email us at [contact@aleria.cloud](mailto:contact@aleria.cloud). 

We're here to help!
`;

// This page is required by App Store guidelines, dont remove it

export default function Support() {
  return (
    <Markdown className="prose dark:prose-invert mx-auto p-4">{text}</Markdown>
  );
}
