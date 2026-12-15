import { DEFAULT_LEGAL_UPDATED, defaultTermsHtml } from './defaultContent';
import { LegalDocumentPage } from './publicShared';

export default function TermsPage() {
  return (
    <LegalDocumentPage
      type="terms"
      eyebrow="Legal"
      title="Terms & Conditions"
      subtitle="The agreement between you and Seluna: who can join, how we keep the community safe, and the rules we all travel by."
      fallbackHtml={defaultTermsHtml}
      fallbackUpdated={DEFAULT_LEGAL_UPDATED}
    />
  );
}
