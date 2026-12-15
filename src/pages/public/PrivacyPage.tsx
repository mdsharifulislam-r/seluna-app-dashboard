import { DEFAULT_LEGAL_UPDATED, defaultPrivacyHtml } from './defaultContent';
import { LegalDocumentPage } from './publicShared';

export default function PrivacyPage() {
  return (
    <LegalDocumentPage
      type="privacy"
      eyebrow="Privacy"
      title="Privacy Policy"
      subtitle="What we collect, why we collect it, who we share it with, and the control you have over your information."
      fallbackHtml={defaultPrivacyHtml}
      fallbackUpdated={DEFAULT_LEGAL_UPDATED}
    />
  );
}
