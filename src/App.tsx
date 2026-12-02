import { useEffect, useState } from 'react';
import type { Difficulty, Draft, SubmitResult } from './api/types';
import Home from './screens/Home';
import Game from './screens/Game';
import Result from './screens/Result';

type Theme = 'light' | 'dark';

export default function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [screen, setScreen] = useState<'home' | 'game' | 'result'>('home');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [relaxed, setRelaxed] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [kept, setKept] = useState<string[]>([]);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  return (
    <div className="app">
      {screen === 'home' && (
        <Home
          theme={theme}
          onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          onStart={(d: Draft, r: boolean) => { setDraft(d); setRelaxed(r); setScreen('game'); }}
        />
      )}
      {screen === 'game' && draft && (
        <Game
          draft={draft}
          relaxed={relaxed}
          onBack={() => setScreen('home')}
          onDone={(res, keptIds) => { setResult(res); setKept(keptIds); setScreen('result'); }}
        />
      )}
      {screen === 'result' && draft && result && (
        <Result
          draft={draft}
          result={result}
          keptIds={kept}
          onHome={() => setScreen('home')}
        />
      )}
    </div>
  );
}

export type { Difficulty };
