import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { DailyInfo, Difficulty, Draft } from '../api/types';
import { formatDate } from '../utils';

interface Props {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onStart: (draft: Draft, relaxed: boolean) => void;
}

export default function Home({ theme, onToggleTheme, onStart }: Props) {
  const [daily, setDaily] = useState<DailyInfo | null>(null);
  const [selected, setSelected] = useState<Difficulty>('easy');
  const [relaxed, setRelaxed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getDaily().then(setDaily).catch((e) => setError(e.message));
  }, []);

  const start = async () => {
    setLoading(true);
    setError('');
    try {
      onStart(await api.getDraft(selected), relaxed);
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  };

  return (
    <div className="screen">
      <header className="topbar topbar-end">
        <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle dark mode">
          {theme === 'light' ? '☾' : '☀'}
        </button>
      </header>

      <main className="content">
        <h1 className="logo">Wire Cut</h1>
        <p className="edition">The Daily Edit</p>
        {daily && <p className="date">{formatDate(daily.date)}</p>}
        <p className="tagline">One messy draft a day. Cut it down to a clean wire report before the deadline.</p>

        <h2 className="label">Choose today’s draft</h2>
        <div role="radiogroup" className="options">
          {daily?.difficulties.map((d) => (
            <button
              key={d.id}
              role="radio"
              aria-checked={selected === d.id}
              className={`option ${selected === d.id ? 'selected' : ''}`}
              onClick={() => setSelected(d.id)}
            >
              <span className="radio">{selected === d.id ? '✓' : ''}</span>
              <span>
                <strong>{d.label}</strong>
                <span className="muted">{d.sentenceCount} sentences, {d.wordLimit}-word limit</span>
                <span className="muted">{d.blurb}</span>
              </span>
            </button>
          ))}
        </div>

        <label className="relaxed">
          <span>
            <strong>Relaxed mode</strong>
            <span className="muted">No clock. Just practise your editing.</span>
          </span>
          <input type="checkbox" role="switch" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} />
          <span className="switch" aria-hidden />
        </label>
        {error && <p className="error">{error}</p>}
      </main>

      <footer className="footer">
        <button className="primary" disabled={!daily || loading} onClick={start}>
          {loading ? 'Loading…' : 'Start editing'}
        </button>
      </footer>
    </div>
  );
}
