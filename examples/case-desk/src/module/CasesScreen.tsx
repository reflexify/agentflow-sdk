import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { Case, CasesApi } from './cases-api.js';
import { AlertIcon, FlagIcon, InboxIcon, PlusIcon, StatusIcon } from './icons.js';
import { LazyTooltip, useToasts, type ThemeMode } from './kit.js';
import { NewCaseDialog, todayIso } from './NewCaseDialog.js';
import { errorText, TEXT, type Lang } from './text.js';

/** The list's query key: the entity, then the request the API makes for it (every case, newest first). */
const CASES = ['case', 'query', { sort: 'created_at', dir: 'desc' }] as const;

type Text = (typeof TEXT)[Lang];

const dayFormat = (lang: Lang, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { ...options, timeZone: 'UTC' });

/** A day as AgentFlow's date picker shows it, the year only when it is not this one. A day has no time zone. */
function formatDay(day: string, t: Text, today: string, lang: Lang): string {
  if (day === today) return t.today;
  const options: Intl.DateTimeFormatOptions = lang === 'vi'
    ? { day: '2-digit', month: '2-digit', year: 'numeric' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  const parts = dayFormat(lang, options).formatToParts(new Date(`${day}T00:00:00Z`));
  if (day.slice(0, 4) !== today.slice(0, 4)) return parts.map((p) => p.value).join('');
  // Without its year, Vietnamese day and month alone format as 02-10; dropping the year keeps the picker's 02/10.
  const year = parts.findIndex((p) => p.type === 'year');
  return parts.filter((_, i) => i !== year && i !== year - 1).map((p) => p.value).join('').trim();
}

const fullDay = (day: string, lang: Lang) => dayFormat(lang, { dateStyle: 'full' }).format(new Date(`${day}T00:00:00Z`));

interface Props {
  api: CasesApi;
  lang: Lang;
  locale: string;
  theme: ThemeMode;
}

/** The list of cases, with a "New case" dialog. */
export function CasesScreen({ api, lang, locale, theme }: Props) {
  const t = TEXT[lang];
  const [creating, setCreating] = useState(false);
  const toasts = useToasts({ locale, theme });
  const queries = useQueryClient();
  // The query passes its signal on, so a read nobody waits for any more is cancelled, and only the newest read lands.
  const cases = useQuery({ queryKey: CASES, queryFn: ({ signal }) => api.list(signal) });
  // Offline, a read waits paused until the connection returns: say so, rather than draw Loading until then.
  const paused = !cases.data && cases.fetchStatus === 'paused';

  const created = async (made: Case) => {
    toasts.show('success', t.created);
    // A read still in flight may have started before the create: cancel it, so its answer cannot land over the case.
    await queries.cancelQueries({ queryKey: CASES });
    if (queries.getQueryData(CASES)) {
      // Add the case from the create's own answer. Reading the list again now could leave it out: the record query
      // reads an index that trails the store by a second or two. Each create adds to the list as it is then, so two
      // that land together both show.
      queries.setQueryData<Case[]>(CASES, (now) => now && [made, ...now]);
    } else {
      // The list has no answer yet (its first read was cancelled above, or failed): read it again.
      void queries.invalidateQueries({ queryKey: CASES });
    }
  };

  const today = todayIso();

  return (
    <div className="screen">
      <header className="head">
        <h1>{t.heading}</h1>
        {cases.data && cases.data.length > 0 && <span className="count">{t.count(cases.data.length, locale)}</span>}
        <span className="grow" />
        <button type="button" className="af-button primary" onClick={() => setCreating(true)}>
          <PlusIcon />{t.newCase}
        </button>
      </header>

      {cases.isPending && !paused && (
        <div className="panel" aria-busy="true">
          <span className="sr-only" role="status">{t.loading}</span>
          <div className="skeleton" aria-hidden="true">
            {[60, 45, 70, 50].map((w) => (
              <div className="skeleton-row" key={w}>
                <span className="af-skeleton" style={{ width: `${w}%` }} />
                <span className="af-skeleton pill-shape" />
              </div>
            ))}
          </div>
        </div>
      )}

      {((cases.isError && !cases.data) || paused) && (
        <div className="state" role="alert">
          <span className="state-icon danger"><AlertIcon /></span>
          <h2>{t.loadFailed}</h2>
          <p>{paused ? t.offline : errorText(cases.error, t, t.retryHint)}</p>
          <button type="button" className="af-button secondary" onClick={() => void cases.refetch()}>{t.retry}</button>
        </div>
      )}

      {cases.data && cases.data.length === 0 && (
        <div className="state">
          <span className="state-icon"><InboxIcon /></span>
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyBody}</p>
        </div>
      )}

      {cases.data && cases.data.length > 0 && (
        <div className="panel">
          <table className="af-table">
            <caption className="sr-only">{t.caption}</caption>
            <thead>
              <tr>
                <th scope="col">{t.colTitle}</th>
                <th scope="col" className="col-status">{t.colStatus}</th>
                <th scope="col" className="col-opened">{t.colOpened}</th>
              </tr>
            </thead>
            <tbody>
              {cases.data.map((c) => {
                const opened = c.openedOn && (
                  <>
                    <LazyTooltip text={fullDay(c.openedOn, lang)} locale={locale} theme={theme}>
                      <time dateTime={c.openedOn} aria-hidden="true">{formatDay(c.openedOn, t, today, lang)}</time>
                    </LazyTooltip>
                    <span className="sr-only">{fullDay(c.openedOn, lang)}</span>
                  </>
                );
                return (
                  <tr key={c.id} data-urgent={c.urgent || undefined}>
                    <td>
                      <span className="title">
                        <span className="title-text">{c.title}</span>
                        {c.urgent && <span className="tag" data-tone="danger"><FlagIcon />{t.urgent}</span>}
                      </span>
                      {opened && <span className="meta">{opened}</span>}
                    </td>
                    <td className="col-status">
                      <span className="pill" data-status={c.status}><StatusIcon status={c.status} />{t.status[c.status]}</span>
                    </td>
                    <td className="col-opened">{opened}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <NewCaseDialog open={creating} api={api} lang={lang} locale={locale} theme={theme}
        onCreated={(made) => void created(made)} onClose={() => setCreating(false)} />
      {toasts.region}
    </div>
  );
}
