import Markdown from "react-markdown";

const text = `# Terms of Use (the “Terms”)
Effective Date: 06.03.2025

Last Updated: 06.03.2025

## 1. Eligibility

You must be at least 18 years old and capable of entering into binding agreements  to use aleria. By using aleria, you represent and warrant that you meet this eligibility requirement.

## 2. Account Creation and Use
Access  aleria.com or download the application from Application Store or Play Market.

Download the Software:

Visit the Aleria website : 

Aleria Download Page: www.aleria.com

Follow the installation prompts to install the application on your device.

## 3. Content
You are responsible for all Content that you upload, post, or transmit through aleria and ensure that such Content complies with applicable laws, including but not limited to intellectual property laws and personal data protection laws. You represent and warrant that you own or have the necessary rights to use the Content and that it does not infringe on any intellectual property rights of others.

You grant us a worldwide, royalty-free, and non-exclusive license to use, and display your Content in connection with the Services.

You must not upload, post, or transmit Content that is unlawful, defamatory, obscene, or infringes on third-party rights.

## 4. Services
We will provide the Services in accordance with these Terms and our Privacy Policy.

We reserve the right to modify or suspend the Services at any time without notice.

We do not guarantee the availability or uptime of the Services.

## 5. Data Protection and Security
We will implement reasonable security measures to protect your data against unauthorized access, disclosure, or destruction.

You are responsible for maintaining the confidentiality and security of your Account credentials and Content.

We comply with applicable data protection laws and regulations. Please consult the privacy policy below.

## 6. Compliance
Aleria Technology LLC is committed to maintaining the highest standards of compliance with applicable laws, regulations, and industry standards. This Compliance Policy outlines the principles and guidelines that govern the use of aleria by its users.
### Scope
This Compliance Policy applies to all users of aleria, including employees and, contractors.
### Compliance Principles
1. **EULA**: Users must accept and comply at all times with the End User License Agreement.
2. **Data Protection**: Aleria Technology LLC is committed to protecting the confidentiality, integrity, and availability of user data. Users must comply with all applicable data protection laws and regulations applicable in UAE. Users must also comply with international regulations, such as the General Data Protection Regulation (GDPR) if they are located in the European Union or other applicable data protection laws.
3. **Security**: Users must maintain the confidentiality and security of their account credentials and content. Users are responsible for reporting any security breaches or unauthorized access to their accounts.
4. **Content Restrictions**: Users must not upload, post, or transmit content that is unlawful, defamatory, obscene, or infringes on third-party rights. Any litigation arising as a breach of this condition is the sole responsibility of the user.
5. **Intellectual Property**: Intellectual property rights of aleria belong to Aleria Technology LLC. Users must respect the intellectual property rights of others and only use copyrighted materials with permission.
6. **Anti-Corruption**: Users must comply with all applicable anti-corruption laws and regulations, applicable in UAE.

## User Responsibilities
1. **Account Management**: Users are responsible for maintaining the accuracy and completeness of their account information.
2. **Content Management**: Users are responsible for managing their content and ensuring that it complies with the Compliance Principles. Business users must ensure that all individuals accessing Aleria on their behalf comply with these Terms.
3. **Security Management**: Users are responsible for maintaining the security of their account credentials and content.
4. **Reporting**: Users must report any compliance issues or concerns to support@aleria.com.

## Consequences of Non-Compliance
1. **Account Suspension**: Aleria Technology LLC may suspend or terminate user accounts that do not comply with the Compliance Policy.
2. **Legal Action**: Aleria Technology LLC may take legal action against users who do not comply with the Compliance Policy.
3. **Reputation Damage**: Non-compliance may damage the reputation of aleria and its users.

You must comply with all applicable laws and regulations when using aleria.

We reserve the right to suspend or terminate your Account if we suspect non-compliance.

## 7. Warranty Disclaimer
We provide Aleria "as is" and "as available" without warranties of any kind.

We disclaim all warranties, express or implied, including the implied warranties of merchantability, fitness for a particular purpose, and non-infringement.

## 8. Limitation of Liability
We are not liable for any indirect, incidental, special, or consequential damages arising from your use of aleria. Our liability for damages is limited to the amount of fees paid by you to us in the 2 months preceding the event giving rise to the claim.

`;

export default function Tos() {
  return (
    <Markdown className="prose dark:prose-invert mx-auto p-4">{text}</Markdown>
  );
}
