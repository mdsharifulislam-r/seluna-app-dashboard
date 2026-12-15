import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Skeleton } from 'antd';
import { useGetFaqsQuery } from '@/api/faqApi';
import { useGetLegalQuery } from '@/api/legalApi';
import type { LegalType } from '@/api/types';
import { MoonIcon } from '@/components/Logo';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const BLOCKED_TAGS = 'script,style,iframe,object,embed,form,input,button,textarea,select,link,meta,base';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'section';

/**
 * Cleans admin-written HTML for public display (drops scripts, event handlers and
 * javascript: links), gives headings ids and returns a table of contents.
 */
export function prepareHtml(html: string): { html: string; toc: TocItem[] } {
  if (typeof window === 'undefined' || !html) return { html: html || '', toc: [] };
  const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
  const root = doc.getElementById('root');
  if (!root) return { html: '', toc: [] };

  root.querySelectorAll(BLOCKED_TAGS).forEach((el) => el.remove());
  root.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || name === 'style' || name === 'srcdoc') el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'src') && (value.startsWith('javascript:') || value.startsWith('data:text'))) {
        el.removeAttribute(attr.name);
      }
    }
    if (el.tagName === 'A' && /^https?:/i.test(el.getAttribute('href') ?? '')) {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // TipTap documents often use h1 for sections; show them as h2 under the page title
  root.querySelectorAll('h1').forEach((h1) => {
    const h2 = doc.createElement('h2');
    h2.innerHTML = h1.innerHTML;
    h1.replaceWith(h2);
  });

  const used = new Set<string>();
  const toc: TocItem[] = [];
  root.querySelectorAll('h2, h3').forEach((h) => {
    const text = (h.textContent ?? '').trim();
    if (!text) return;
    let id = slugify(text);
    for (let i = 2; used.has(id); i++) id = `${slugify(text)}-${i}`;
    used.add(id);
    h.id = id;
    toc.push({ id, text, level: h.tagName === 'H3' ? 3 : 2 });
  });

  return { html: root.innerHTML, toc };
}

/** True when the editor content is empty (e.g. "<p></p>"). */
export const isBlankHtml = (html?: string | null) => !html || !html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();

/** Support email: backend EMAIL_SUPPORT (via /faq meta), else VITE_SUPPORT_EMAIL. */
export function useSupportInfo() {
  const { data } = useGetFaqsQuery();
  return {
    email: data?.support.email || import.meta.env.VITE_SUPPORT_EMAIL || null,
    responseTime: data?.support.responseTime || 'within 24 hours',
  };
}

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${title} · Seluna`;
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const created = !tag;
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.appendChild(tag);
    }
    const prevDesc = tag.content;
    tag.content = description;
    return () => {
      document.title = prevTitle;
      if (created) tag?.remove();
      else if (tag) tag.content = prevDesc;
    };
  }, [title, description]);
}

/** Highlights the TOC entry for the section currently in view. */
function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  useEffect(() => {
    if (!ids.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -65% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

export function PublicHero({
  eyebrow,
  title,
  subtitle,
  meta,
}: {
  eyebrow: string;
  title: string;
  subtitle: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="public-hero-glow" />
      <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-16 text-center sm:px-8 sm:pt-20">
        <div
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-[18px] border border-border-strong shadow-glow"
          style={{ background: 'linear-gradient(160deg, #2A2019 0%, #17110D 100%)' }}
        >
          <MoonIcon size={32} strokeWidth={1.4} />
        </div>
        <span className="public-eyebrow">{eyebrow}</span>
        <h1 className="public-title mt-5">{title}</h1>
        <p className="mx-auto mb-0 mt-4 max-w-2xl text-[16px] leading-relaxed text-muted">{subtitle}</p>
        {meta && <div className="mt-5 text-[13px] text-subtle">{meta}</div>}
      </div>
    </section>
  );
}

/**
 * Shared Terms / Privacy page: admin content from the dashboard (Legal pages),
 * falling back to Seluna's default document while nothing is published.
 */
export function LegalDocumentPage({
  type,
  eyebrow,
  title,
  subtitle,
  fallbackHtml,
  fallbackUpdated,
}: {
  type: LegalType;
  eyebrow: string;
  title: string;
  subtitle: string;
  fallbackHtml: (email: string | null) => string;
  fallbackUpdated: string;
}) {
  usePageMeta(title, subtitle);
  const { data, isLoading, isError } = useGetLegalQuery(type);
  const support = useSupportInfo();

  const usingFallback = !isLoading && (isError || isBlankHtml(data));
  const { html, toc } = useMemo(
    () => prepareHtml(usingFallback ? fallbackHtml(support.email) : (data ?? '')),
    [usingFallback, data, fallbackHtml, support.email],
  );
  const ids = useMemo(() => toc.filter((t) => t.level === 2).map((t) => t.id), [toc]);
  const active = useActiveHeading(ids);

  return (
    <>
      <PublicHero
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        meta={usingFallback ? `Last updated ${fallbackUpdated}` : undefined}
      />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 pb-20 sm:px-8 lg:grid-cols-[240px_1fr]">
        <aside className="no-print hidden lg:block">
          {toc.length > 1 && (
            <nav className="sticky top-24" aria-label="On this page">
              <p className="caption mb-3 mt-0 uppercase tracking-[0.12em]">On this page</p>
              {toc
                .filter((t) => t.level === 2)
                .map((t) => (
                  <a key={t.id} href={`#${t.id}`} className={`toc-link ${active === t.id ? 'active' : ''}`}>
                    {t.text}
                  </a>
                ))}
            </nav>
          )}
        </aside>
        <article className="seluna-card !px-6 !py-8 sm:!px-10 sm:!py-12">
          {isLoading ? (
            <Skeleton active paragraph={{ rows: 14 }} />
          ) : (
            <div className="legal-prose" dangerouslySetInnerHTML={{ __html: html }} />
          )}
          {!isLoading && (
            <div className="mt-10 rounded-[14px] border border-border bg-surface-2 p-5 text-[14px] text-muted">
              Questions about this document? Visit{' '}
              <a href="/support" className="font-semibold">
                Help &amp; Support
              </a>
              {support.email && (
                <>
                  {' '}
                  or email{' '}
                  <a href={`mailto:${support.email}`} className="font-semibold">
                    {support.email}
                  </a>
                </>
              )}
              .
            </div>
          )}
        </article>
      </div>
    </>
  );
}
