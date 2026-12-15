import { useMemo, useState, type ReactNode } from 'react';
import { Collapse, Input, Skeleton } from 'antd';
import {
  DeleteOutlined,
  FileProtectOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useGetFaqsQuery } from '@/api/faqApi';
import { useGetLegalQuery } from '@/api/legalApi';
import { DEFAULT_FAQS } from './defaultContent';
import { PublicHero, isBlankHtml, prepareHtml, usePageMeta, useSupportInfo } from './publicShared';

function InfoCard({
  icon,
  title,
  children,
  tone = 'var(--primary)',
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  tone?: string;
}) {
  return (
    <div className="seluna-card flex h-full flex-col !p-6">
      <div
        className="mb-4 flex h-11 w-11 items-center justify-center rounded-[12px] border border-border-strong bg-surface-3 text-[20px]"
        style={{ color: tone }}
      >
        {icon}
      </div>
      <h2 className="m-0 text-[17px] font-semibold text-text">{title}</h2>
      <div className="mt-2 flex-1 text-[14px] leading-relaxed text-muted">{children}</div>
    </div>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
        style={{ background: 'var(--primary-gradient)', color: 'var(--on-primary)' }}
      >
        {n}
      </span>
      <span className="pt-1 text-[15px] leading-relaxed text-muted">{children}</span>
    </li>
  );
}

export default function SupportPage() {
  usePageMeta(
    'Help & Support',
    'Get help with Seluna: contact support, identity verification, subscriptions, safety and deleting your account.',
  );
  const support = useSupportInfo();
  const { data: faqData, isLoading: faqLoading } = useGetFaqsQuery();
  const { data: helpHtml } = useGetLegalQuery('help');
  const [query, setQuery] = useState('');

  const faqs = useMemo(() => {
    const list = faqData?.data.length ? faqData.data : DEFAULT_FAQS.map((f, i) => ({ _id: `default-${i}`, ...f }));
    const q = query.trim().toLowerCase();
    return q ? list.filter((f) => `${f.question} ${f.answer}`.toLowerCase().includes(q)) : list;
  }, [faqData, query]);

  const help = useMemo(() => (isBlankHtml(helpHtml) ? null : prepareHtml(helpHtml ?? '').html), [helpHtml]);
  const mail = support.email ? `mailto:${support.email}?subject=${encodeURIComponent('Seluna support')}` : null;

  return (
    <>
      <PublicHero
        eyebrow="Help & Support"
        title="How can we help?"
        subtitle="We're here for you, whether you have a question about your account, verification, subscriptions or safety."
      />

      <div className="mx-auto max-w-6xl space-y-14 px-5 pb-20 sm:px-8">
        {/* Contact + quick topics */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-label="Contact">
          <InfoCard icon={<MailOutlined />} title="Email our team">
            {support.email ? (
              <>
                Write to{' '}
                <a href={mail!} className="font-semibold">
                  {support.email}
                </a>
                . We reply {support.responseTime}.
              </>
            ) : (
              <>Send us a message from the Help &amp; Support screen in the app. We reply {support.responseTime}.</>
            )}
          </InfoCard>
          <InfoCard icon={<SafetyCertificateOutlined />} title="Verification">
            Seluna is women-only. Every member confirms she is 18+ with a government ID and a selfie through Veriff. We
            never store your ID or selfie images.
          </InfoCard>
          <InfoCard icon={<WarningOutlined />} title="Safety & reporting" tone="var(--warning)">
            Report or block a member from her profile or the chat, and our team will review it. In an emergency, contact
            your local emergency services first.
          </InfoCard>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="public-eyebrow">FAQ</span>
              <h2 id="faq" className="m-0 mt-4 text-[28px] font-bold text-text">
                Frequently asked questions
              </h2>
            </div>
            <Input
              allowClear
              size="large"
              prefix={<SearchOutlined />}
              placeholder="Search questions"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="md:max-w-xs"
              aria-label="Search questions"
            />
          </div>
          <div className="seluna-card !p-2 sm:!p-3">
            {faqLoading ? (
              <div className="p-4">
                <Skeleton active paragraph={{ rows: 6 }} />
              </div>
            ) : faqs.length ? (
              <Collapse
                accordion
                bordered={false}
                expandIconPosition="end"
                className="!bg-transparent"
                items={faqs.map((f) => ({
                  key: f._id,
                  label: <span className="text-[15px] font-semibold text-text">{f.question}</span>,
                  children: <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-muted">{f.answer}</p>,
                }))}
              />
            ) : (
              <p className="m-0 p-6 text-center text-muted">
                No questions match "{query}". {support.email ? 'Email us and we will help.' : ''}
              </p>
            )}
          </div>
        </section>

        {/* Extra help content written by the team */}
        {help && (
          <section className="seluna-card !px-6 !py-8 sm:!px-10" aria-label="More help">
            <div className="legal-prose" dangerouslySetInnerHTML={{ __html: help }} />
          </section>
        )}

        {/* Account deletion (App Store / Google Play requirement) */}
        <section id="delete-account" className="seluna-card !px-6 !py-8 sm:!px-10" aria-labelledby="delete-title">
          <div className="flex flex-col gap-8 lg:flex-row">
            <div className="lg:w-2/5">
              <div
                className="mb-4 flex h-11 w-11 items-center justify-center rounded-[12px] border border-border-strong bg-surface-3 text-[20px]"
                style={{ color: 'var(--danger)' }}
              >
                <DeleteOutlined />
              </div>
              <h2 id="delete-title" className="m-0 text-[24px] font-bold text-text">
                Delete your account
              </h2>
              <p className="mb-0 mt-3 text-[15px] leading-relaxed text-muted">
                You can delete your Seluna account and its data at any time. Deletion is permanent: your profile, photos,
                trips, events, connections and messages are removed and can't be recovered.
              </p>
            </div>
            <div className="space-y-6 lg:w-3/5">
              <div>
                <h3 className="m-0 mb-4 text-[16px] font-semibold text-text">In the app</h3>
                <ol className="m-0 list-none space-y-4 p-0">
                  <Step n={1}>Open Seluna and sign in.</Step>
                  <Step n={2}>
                    Go to your <strong className="text-text">Profile</strong>, then{' '}
                    <strong className="text-text">Settings</strong>.
                  </Step>
                  <Step n={3}>
                    Tap <strong className="text-text">Delete account</strong> and confirm.
                  </Step>
                </ol>
              </div>
              <div className="rounded-[14px] border border-border bg-surface-2 p-5 text-[14px] leading-relaxed text-muted">
                <strong className="text-text">Can't access the app?</strong>{' '}
                {support.email ? (
                  <>
                    Email{' '}
                    <a href={`mailto:${support.email}?subject=${encodeURIComponent('Delete my Seluna account')}`}>
                      {support.email}
                    </a>{' '}
                    from the address you signed up with and ask us to delete your account.
                  </>
                ) : (
                  <>Contact our support team from the address you signed up with and ask us to delete your account.</>
                )}{' '}
                We delete your personal data within 30 days, except records we must keep by law (such as payment
                records). App Store or Google Play subscriptions must be cancelled in your store settings.
              </div>
            </div>
          </div>
        </section>

        {/* Legal links */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Legal">
          <Link to="/terms" className="seluna-card group flex items-center gap-4 !p-5 hover:!border-border-strong">
            <FileProtectOutlined className="text-[22px]" style={{ color: 'var(--primary)' }} />
            <div>
              <p className="m-0 font-semibold text-text">Terms &amp; Conditions</p>
              <p className="m-0 text-[13px] text-muted">The rules we all travel by</p>
            </div>
          </Link>
          <Link to="/privacy" className="seluna-card group flex items-center gap-4 !p-5 hover:!border-border-strong">
            <SafetyCertificateOutlined className="text-[22px]" style={{ color: 'var(--primary)' }} />
            <div>
              <p className="m-0 font-semibold text-text">Privacy Policy</p>
              <p className="m-0 text-[13px] text-muted">How we protect your information</p>
            </div>
          </Link>
        </section>
      </div>
    </>
  );
}
