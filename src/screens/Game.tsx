import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client';
import type { Draft, SubmitResult } from '../api/types';
import { countWords, formatTime } from '../utils';

interface Props {
  draft: Draft;
  relaxed: boolean;
  onBack: () => void;
  onDone: (result: SubmitResult, keptIds: string[]) => void;
}

const LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const;

export default function Game({ draft, relaxed, onBack, onDone }: Props) {
  const allIds = useMemo(() => draft.sentences.map((s) => s.id), [draft]);
  const [kept, setKept] = useState<Set<string>>(new Set(allIds));
  const [secondsLeft, setSecondsLeft] = useState(draft.timeLimitSeconds);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submitted = useRef(false);

  const words = draft.sentences.reduce((n, s) => (kept.has(s.id) ? n + countWords(s.text) : n), 0);
  const over = Math.max(0, words - draft.wordLimit);
  const ok = over === 0 && kept.size > 0;
  const timeUp = !relaxed && secondsLeft <= 0;

  useEffect(() => {
    if (relaxed) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [relaxed]);

  const submit = async () => {
    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      const ids = [...kept];
      const res = await api.submit({
        draftId: draft.id,
        keptSentenceIds: ids,
        secondsLeft: relaxed ? null : secondsLeft,
        relaxed,
      });
      onDone(res, ids);
    } catch (e) {
      submitted.current = false;
      setSubmitting(false);
      setError((e as Error).message);
    }
  };

  // Deadline hit: auto-submit whatever is kept.
  useEffect(() => { if (timeUp) submit(); /* eslint-disable-next-line */ }, [timeUp]);

  const toggle = (id: string) => {
    if (submitting || timeUp) return;
    setKept((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const pct = Math.min(100, (words / (draft.wordLimit * 1.5)) * 100);
  const limitPct = (draft.wordLimit / (draft.wordLimit * 1.5)) * 100;

  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" onClick={onBack} aria-label="Back">‹</button>
        <span className="topbar-title">{LABELS[draft.difficulty]}</span>
        {!relaxed && (
          <span className={`timer ${secondsLeft <= 15 ? 'urgent' : ''}`} aria-live="off">
            ◷ {formatTime(secondsLeft)}
          </span>
        )}
      </header>

      <section className="counter">
        <div className="counter-row">
          <div><span className="count">{words}</span><span className="of"> / {draft.wordLimit} words</span></div>
          <span className={`status ${ok ? 'good' : 'bad'}`} role="status">
            {over > 0 ? `⚠ ${over} over. Cut more.` : ok ? '✓ Within limit' : 'Keep something'}
          </span>
        </div>
        <div className="bar" aria-hidden>
          <div className="bar-fill" style={{ width: `${Math.min(pct, limitPct)}%` }} />
          {pct > limitPct && <div className="bar-over" style={{ left: `${limitPct}%`, width: `${pct - limitPct}%` }} />}
          <div className="bar-limit" style={{ left: `${limitPct}%` }}><span>Limit</span></div>
        </div>
      </section>

      <main className="content scroll">
        <p className="section">{draft.section}</p>
        <h1 className="headline">{draft.headline}</h1>
        <p className="hint">Tap a sentence to cut it or keep it. The headline is free.</p>

        <ol className="sentences">
          {draft.sentences.map((s, i) => {
            const on = kept.has(s.id);
            return (
              <li key={s.id}>
                <button className={`sentence ${on ? '' : 'cut'}`} aria-pressed={on} onClick={() => toggle(s.id)}>
                  <span className="num">{i + 1}</span>
                  <span className="body">
                    <span className="text">{s.text}</span>
                    <span className="wc">{countWords(s.text)} words</span>
                  </span>
                  <span className="check">{on ? '✓' : ''}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {error && <p className="error">{error}</p>}
      </main>

      <footer className="footer row">
        <button className="secondary" onClick={() => setKept(new Set(allIds))} disabled={submitting}>Reset</button>
        <button className={`primary ${ok ? '' : 'dashed'}`} disabled={!ok || submitting} onClick={submit}>
          {submitting ? 'Filing…' : ok ? 'File story' : kept.size === 0 ? 'Keep at least one sentence' : `Cut ${over} more words`}
        </button>
      </footer>
    </div>
  );
}
