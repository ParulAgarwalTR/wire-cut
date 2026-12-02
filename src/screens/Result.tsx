import type { Draft, SubmitResult } from '../api/types';

interface Props {
  draft: Draft;
  result: SubmitResult;
  keptIds: string[];
  onHome: () => void;
}

export default function Result({ draft, result, onHome }: Props) {
  const verdict = new Map(result.verdicts.map((v) => [v.id, v]));
  const correct = result.verdicts.filter((v) => v.correct).length;

  return (
    <div className="screen">
      <header className="topbar"><span className="topbar-title">Filed</span></header>
      <main className="content scroll">
        <p className="section">{draft.section}</p>
        <h1 className="headline">{draft.headline}</h1>
        <div className="score-card">
          <span className="count">{result.score}</span><span className="of"> points</span>
          <p className="muted">{correct}/{result.verdicts.length} calls right · {result.wordCount}/{result.wordLimit} words</p>
        </div>
        <ol className="sentences">
          {draft.sentences.map((s, i) => {
            const v = verdict.get(s.id);
            return (
              <li key={s.id} className={`review ${v?.correct ? 'right' : 'wrong'}`}>
                <span className="num">{i + 1}</span>
                <span className="body">
                  <span className="text">{s.text}</span>
                  <span className="wc">
                    {v?.isOpinion ? 'Opinion' : 'Fact'} · you {v?.kept ? 'kept' : 'cut'} it · {v?.correct ? 'correct' : 'wrong call'}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </main>
      <footer className="footer"><button className="primary" onClick={onHome}>Back to start</button></footer>
    </div>
  );
}
