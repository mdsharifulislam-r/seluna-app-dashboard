/**
 * Default Terms and Privacy Policy, shown on the public pages until an admin
 * publishes their own version under Legal pages. Have them reviewed by a lawyer
 * for the countries you launch in before relying on them.
 */

export const DEFAULT_LEGAL_UPDATED = 'December 15, 2026';

const contact = (email: string | null) =>
  email
    ? `<a href="mailto:${email}">${email}</a>`
    : 'the contact details on our <a href="/support">Help &amp; Support</a> page';

export const defaultTermsHtml = (email: string | null) => `
<p>Welcome to Seluna. These Terms &amp; Conditions ("Terms") govern your use of the Seluna mobile app and related services (together, "Seluna", "we", "us"). By creating an account or using Seluna you agree to these Terms and to our <a href="/privacy">Privacy Policy</a>. If you do not agree, please do not use Seluna.</p>

<h2>1. Who can use Seluna</h2>
<p>Seluna is a travel community made exclusively for women. To create and keep an account you must:</p>
<ul>
  <li>be a woman aged <strong>18 or older</strong>;</li>
  <li>complete our identity verification (a government ID check and a selfie, provided by our partner Veriff) before using the community features;</li>
  <li>provide accurate information and keep it up to date;</li>
  <li>not have been previously removed from Seluna.</li>
</ul>
<p>We may refuse, suspend or close any account that does not meet these requirements.</p>

<h2>2. Your account</h2>
<p>You are responsible for keeping your login details confidential and for everything that happens under your account. Use only one account and never share it, sell it or let anyone else use it. Tell us straight away at ${contact(email)} if you think your account has been accessed without permission.</p>

<h2>3. Identity verification</h2>
<p>To keep the community safe, every member verifies her identity, age and eligibility through Veriff. Verification confirms that the person using the account matches a valid government ID, is 18 or older and is eligible to join a women-only community. Seluna does not store images of your ID or selfie; we only receive and keep the result of the check. Passing verification is not an endorsement or background check, and it does not guarantee how any member will behave.</p>

<h2>4. Community rules</h2>
<p>Seluna is built on trust and kindness. When using Seluna you agree not to:</p>
<ul>
  <li>harass, threaten, bully, stalk, intimidate or discriminate against anyone;</li>
  <li>impersonate another person or misrepresent your identity, age or gender;</li>
  <li>post content that is illegal, hateful, sexually explicit, violent, misleading or that infringes someone else's rights;</li>
  <li>send spam, advertising or solicitations, or use Seluna for commercial purposes without our written consent;</li>
  <li>ask other members for money or financial information;</li>
  <li>collect other members' data, or use bots, scrapers or automated tools;</li>
  <li>interfere with, damage or try to gain unauthorised access to Seluna.</li>
</ul>
<p>Please also follow our Community Guidelines, which form part of these Terms. You can report a member or content from within the app.</p>

<h2>5. Meeting other members safely</h2>
<p>Seluna helps you find travel companions, trips and events, but you are solely responsible for your interactions with other members, online and offline. Always meet in public places, tell someone you trust about your plans, arrange your own transport and trust your instincts. Seluna does not run background checks and is not responsible for the conduct of any member, or for trips, events or activities organised by members.</p>

<h2>6. Your content</h2>
<p>You keep ownership of the photos, text and other content you share ("Your Content"). You give Seluna a worldwide, non-exclusive, royalty-free licence to host, store, display and reproduce Your Content only to operate and improve Seluna. You confirm you have the rights to share Your Content and that it follows these Terms. We may remove content that breaks these Terms.</p>

<h2>7. Subscriptions and payments</h2>
<p>Some features need a paid subscription. Prices, features and billing periods are shown in the app before you buy.</p>
<ul>
  <li>Subscriptions <strong>renew automatically</strong> at the end of each billing period unless you cancel at least 24 hours before it ends.</li>
  <li>Purchases made through the Apple App Store or Google Play are billed to your store account and managed, cancelled and refunded under that store's terms, from your device's subscription settings.</li>
  <li>Purchases made through our own payment provider can be cancelled from the app; cancellation stops the next renewal and you keep access until the end of the period you have paid for.</li>
  <li>Except where the law or the store's policy says otherwise, payments are non-refundable.</li>
</ul>
<p>Partner deals and offers shown in Seluna are provided by third parties under their own terms.</p>

<h2>8. Suspension and deletion</h2>
<p>You can delete your account at any time from the app or by contacting us (see <a href="/support#delete-account">how to delete your account</a>). We may suspend or close your account, or remove content, if you break these Terms, if your verification fails or if we need to protect members, Seluna or the public. Deleting your account does not cancel a subscription bought through an app store; cancel it in your store settings.</p>

<h2>9. Third-party services</h2>
<p>Seluna relies on third-party services, such as identity verification (Veriff), payments, maps and places information. Their use is subject to their own terms, and we are not responsible for third-party services or content.</p>

<h2>10. Disclaimers</h2>
<p>Seluna is provided "as is" and "as available". To the fullest extent permitted by law, we make no warranties that Seluna will be uninterrupted, error-free or secure, or that information shared by members (including trips, events, places and deals) is accurate.</p>

<h2>11. Limitation of liability</h2>
<p>To the fullest extent permitted by law, Seluna will not be liable for indirect, incidental, special or consequential damages, or for any loss arising from your interactions with other members or from travel or activities arranged through Seluna. Nothing in these Terms limits liability that cannot be limited by law.</p>

<h2>12. Changes to these Terms</h2>
<p>We may update these Terms from time to time. We will tell you about material changes in the app or by email. If you keep using Seluna after the changes take effect, you accept the updated Terms.</p>

<h2>13. Contact</h2>
<p>Questions about these Terms? Contact us at ${contact(email)}.</p>
`;

export const defaultPrivacyHtml = (email: string | null) => `
<p>Your privacy matters to us. This Privacy Policy explains what personal information Seluna ("we", "us") collects when you use the Seluna mobile app and related services, how we use and share it, and the choices and rights you have.</p>

<h2>1. Information we collect</h2>
<h3>Information you give us</h3>
<ul>
  <li><strong>Account details:</strong> name, email address, password (stored encrypted) and, optionally, phone number.</li>
  <li><strong>Profile:</strong> photos, bio, date of birth or age, city and country, interests, languages and travel preferences.</li>
  <li><strong>Trips, events and messages:</strong> trips and events you create or join, connection requests, chats and reports you send.</li>
  <li><strong>Support:</strong> anything you send us when you contact support.</li>
</ul>
<h3>Identity verification</h3>
<p>To keep Seluna a safe, women-only community, identity verification is carried out by our partner <strong>Veriff</strong>. Veriff processes a photo of your government ID and a selfie to confirm your identity, age (18+) and eligibility. <strong>Seluna does not receive or store your ID or selfie images.</strong> We receive and keep only the outcome (for example "approved" or "declined"), the verification date and the date of birth confirmed by the check. Veriff handles this data under its own privacy policy.</p>
<h3>Information collected automatically</h3>
<ul>
  <li><strong>Location:</strong> with your permission, your device location to show nearby travellers, places and events. You can turn this off in your device settings or control how your location is shown in the app's privacy settings.</li>
  <li><strong>Usage and device data:</strong> app activity, device type, operating system, IP address and crash logs, used to keep Seluna secure and working.</li>
  <li><strong>Notifications:</strong> a push token if you allow notifications.</li>
</ul>
<h3>Payments</h3>
<p>Payments are processed by the Apple App Store, Google Play or our payment provider. We do not store your full card details; we receive confirmation of your purchase and subscription status.</p>

<h2>2. How we use your information</h2>
<ul>
  <li>to create and manage your account and verify your identity and eligibility;</li>
  <li>to show your profile to other members and suggest travel companions, trips and events;</li>
  <li>to let you chat with members and send you notifications;</li>
  <li>to process subscriptions and provide member deals;</li>
  <li>to keep the community safe: preventing fraud, enforcing our Terms and investigating reports;</li>
  <li>to provide support and to improve and secure Seluna;</li>
  <li>to meet legal obligations.</li>
</ul>
<p>We do not sell your personal information, and we do not use it for third-party advertising.</p>

<h2>3. What other members can see</h2>
<p>Members can see your public profile: name, photos, age (unless you hide it), city or approximate location (according to your settings), bio, interests, languages, upcoming trips (unless you hide them) and your verified badge. Your email, phone number, exact location and date of birth are never shown to other members.</p>

<h2>4. How we share information</h2>
<p>We share personal information only with:</p>
<ul>
  <li><strong>Service providers</strong> who help us run Seluna, such as Veriff (identity verification), payment processors, cloud hosting, email delivery, maps and places services, under contracts that require them to protect your data;</li>
  <li><strong>Authorities</strong> when required by law, or to protect the safety of members or the public;</li>
  <li><strong>A successor</strong> if Seluna is involved in a merger, acquisition or sale of assets, in which case we will tell you before your information becomes subject to a different policy.</li>
</ul>

<h2>5. How long we keep it</h2>
<p>We keep your information while your account is active. When you delete your account we delete or anonymise your personal information within 30 days, except where we must keep some of it for longer to meet legal obligations, resolve disputes, prevent fraud or enforce our Terms (for example payment records).</p>

<h2>6. Security</h2>
<p>We protect your information with measures such as encryption in transit, encrypted passwords and restricted access to our systems. No method of transmission or storage is completely secure, so please use a strong, unique password.</p>

<h2>7. Your rights and choices</h2>
<p>Depending on where you live, you may have the right to access, correct, download or delete your personal information, to object to or restrict certain processing, and to withdraw consent. You can:</p>
<ul>
  <li>edit your profile and privacy settings in the app;</li>
  <li>turn off location access and notifications in your device settings;</li>
  <li>delete your account in the app or by contacting us (see <a href="/support#delete-account">how to delete your account</a>);</li>
  <li>contact us at ${contact(email)} to make any other request.</li>
</ul>
<p>You also have the right to complain to your local data protection authority.</p>

<h2>8. Children</h2>
<p>Seluna is only for adults aged 18 and over. We do not knowingly collect information from anyone under 18. If you believe someone under 18 is using Seluna, please contact us and we will remove the account.</p>

<h2>9. International transfers</h2>
<p>Our service providers may process your information in countries other than your own. Where required, we use appropriate safeguards, such as standard contractual clauses, to protect it.</p>

<h2>10. Changes to this policy</h2>
<p>We may update this Privacy Policy from time to time. We will tell you about material changes in the app or by email, and the date at the top of this page shows when it was last updated.</p>

<h2>11. Contact us</h2>
<p>If you have questions about this Privacy Policy or your personal information, contact us at ${contact(email)}.</p>
`;

export const DEFAULT_FAQS: { question: string; answer: string }[] = [
  {
    question: 'Who can join Seluna?',
    answer:
      'Seluna is a travel community made exclusively for women aged 18 and over. Every member verifies her identity before using the app.',
  },
  {
    question: 'How does identity verification work?',
    answer:
      'In the app, tap Verify identity and follow the steps from our partner Veriff: take a photo of your government ID and a short selfie. It usually takes a few minutes. Seluna never stores your ID or selfie images, only the result.',
  },
  {
    question: 'My verification was declined. What can I do?',
    answer:
      'Open your profile and try again with a clear photo of a valid ID in good light. If it still fails, you can request a manual review from the same screen and our team will get back to you.',
  },
  {
    question: 'How do I cancel my subscription?',
    answer:
      'If you subscribed through the App Store or Google Play, cancel in your device subscription settings. Otherwise, cancel from the Subscription section of the app. You keep access until the end of the period you paid for.',
  },
  {
    question: 'How do I report someone or stay safe?',
    answer:
      "Use Report on the member's profile or in the chat, and block them if needed. Always meet in public places, tell a friend your plans and trust your instincts. In an emergency, contact local emergency services first.",
  },
];
