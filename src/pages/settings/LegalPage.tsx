import { useEffect, useState } from 'react';
import { App, Button, Skeleton, Tabs } from 'antd';
import { ExportOutlined, SaveOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { useGetLegalQuery, useSaveLegalMutation } from '@/api/legalApi';
import type { LegalType } from '@/api/types';
import { ErrorState } from '@/components/ErrorState';
import { RichTextEditor } from '@/components/RichTextEditor';
import { getErrorMessage } from '@/utils/errors';

const TABS: { key: LegalType; label: string; hint: string }[] = [
  { key: 'terms', label: 'Terms & Conditions', hint: 'The rules members agree to when they use Seluna.' },
  { key: 'privacy', label: 'Privacy Policy', hint: 'How Seluna collects, uses and protects member data.' },
  {
    key: 'community-guideline',
    label: 'Community Guidelines',
    hint: 'How members should treat each other on trips and events.',
  },
  {
    key: 'help',
    label: 'Support info',
    hint: 'Extra help text shown on the public support page (/support), e.g. safety tips or office hours. FAQs are managed under FAQs.',
  },
];

/** Public pages that render these documents (for App Store / Google Play). */
const PUBLIC_PATH: Partial<Record<LegalType, string>> = {
  terms: '/terms',
  privacy: '/privacy',
  help: '/support',
};

function LegalEditor({ type, hint }: { type: LegalType; hint: string }) {
  const { message } = App.useApp();
  const { data, isLoading, isError, error, refetch } = useGetLegalQuery(type);
  const [save, { isLoading: saving }] = useSaveLegalMutation();
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (data !== undefined) setDraft(data);
  }, [data]);

  const dirty = data !== undefined && draft !== data;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const onSave = async () => {
    try {
      await save({ type, content: draft }).unwrap();
      message.success('Saved. Members will see the update right away.');
    } catch (err) {
      message.error(getErrorMessage(err));
    }
  };

  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-[13px] text-muted">{hint}</p>
        <div className="flex items-center gap-3">
          {dirty && <span className="text-[12px] text-warning">Unsaved changes</span>}
          {PUBLIC_PATH[type] && (
            <Button icon={<ExportOutlined />} href={PUBLIC_PATH[type]} target="_blank">
              Public page
            </Button>
          )}
          <Button onClick={() => setDraft(data ?? '')} disabled={!dirty || saving}>
            Discard
          </Button>
          <Button type="primary" icon={<SaveOutlined />} loading={saving} disabled={!dirty} onClick={onSave}>
            Save
          </Button>
        </div>
      </div>
      {isLoading ? (
        <div className="rounded-[14px] border border-border bg-surface-2 p-5">
          <Skeleton active paragraph={{ rows: 12 }} />
        </div>
      ) : (
        <RichTextEditor
          value={draft}
          onChange={setDraft}
          placeholder="Write the content members will see in the app…"
          ariaLabel={type}
        />
      )}
    </div>
  );
}

export default function LegalPage() {
  const [params, setParams] = useSearchParams();
  const active = (TABS.find((t) => t.key === params.get('tab'))?.key ?? 'terms') as LegalType;

  return (
    <section className="seluna-card">
      <Tabs
        activeKey={active}
        onChange={(k) => setParams({ tab: k }, { replace: true })}
        destroyInactiveTabPane
        items={TABS.map((t) => ({ key: t.key, label: t.label, children: <LegalEditor type={t.key} hint={t.hint} /> }))}
      />
    </section>
  );
}
