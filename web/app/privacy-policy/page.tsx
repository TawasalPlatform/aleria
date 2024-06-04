import Markdown from "react-markdown";

const text = `# Privacy Policy for aleria.cloud

1. **Introduction**
   This Privacy Policy outlines how aleria.cloud manages, uses, and protects your personal data when using our services. By downloading and using our app, you consent to these practices.

2. **Information Collection**
   We collect personal information when you sign up. This includes your email.

3. **Use of Information**
   We use your information to provide and enhance our services, communicate with you, and personalize your experience. It's also used for analytics, fraud prevention, and improving app functionality.

4. **Sharing of Information**
   We do not sell your personal information. However, we may share it with third-party service providers for the purpose of operating our app.

5. **Cookies and Tracking Technologies**
   We employ cookies and similar tools to analyze usage, improve our app and action model. You can control these in your device's settings.

6. **Security**
   We implement appropriate security measures to protect your data. However, please note that no transmission over the internet is completely secure.

7. **Children's Privacy**
   Our app is not intended for children under 13. We do not knowingly collect personal information from children. If we become aware of such data, we will take steps to remove it.

8. **Changes to this Policy**
   We may update this Privacy Policy. Any changes will be posted in the app with the effective date and may require your consent if the changes significantly affect your privacy rights.

9. **Consent for App Store Requirements**
   By using our app, you confirm that you've read and accepted this Privacy Policy, which complies with the Apple App Store's guidelines for user privacy and data usage.

10. **Contact Us**
    For any questions or concerns, please reach out to us at privacy@aleria.cloud.

Last update is 24 April 2024.
`;

export default function PrivacyPolicy() {
  return (
    <Markdown className="prose p-4 dark:prose-invert mx-auto">{text}</Markdown>
  );
}
