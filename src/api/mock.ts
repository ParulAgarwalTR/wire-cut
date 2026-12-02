import type { DailyInfo, Difficulty, Draft, SubmitRequest, SubmitResult } from './types';
import { countWords } from '../utils';

// Mock data only. The real API should keep `opinion` flags server-side.
interface MockSentence { id: string; text: string; opinion: boolean }
interface MockDraft extends Omit<Draft, 'sentences'> { sentences: MockSentence[] }

const s = (n: number, text: string, opinion = false): MockSentence => ({ id: `s${n}`, text, opinion });

const DRAFTS: Record<Difficulty, MockDraft> = {
  easy: {
    id: 'easy-demo',
    difficulty: 'easy',
    section: 'Business',
    headline: 'Halden Cycles to open second factory in Portugal',
    wordLimit: 70,
    timeLimitSeconds: 120,
    sentences: [
      s(1, 'Halden Cycles, a Dutch bicycle maker, said on Tuesday it will open a second factory.'),
      s(2, 'It is a stunning, long-overdue move that proves the company has finally woken up.', true),
      s(3, 'The new factory will be built in Porto, Portugal.'),
      s(4, 'Production is due to start in early 2028, the company said in a statement.'),
      s(5, 'Frankly, nobody should be surprised that bosses chose the sunniest, most pleasant city.', true),
      s(6, 'The plant is expected to employ 600 people.'),
      s(7, 'Halden said it will invest 90 million euros in the site over three years.'),
      s(8, 'Critics will no doubt moan, but they are simply wrong about the whole plan.', true),
      s(9, 'The company sold 410,000 bicycles last year, up 8% from the year before.'),
      s(10, 'Its shares rose 3% in Amsterdam trading after the announcement.'),
    ],
  },
  medium: {
    id: 'medium-demo',
    difficulty: 'medium',
    section: 'Politics',
    headline: 'City council approves new tram line',
    wordLimit: 68,
    timeLimitSeconds: 110,
    sentences: [
      s(1, 'The city council voted 14-9 on Monday to approve a new tram line.'),
      s(2, 'The line will run 7 kilometres from the central station to the airport.'),
      s(3, 'Construction, a sensible and overdue step, is set to begin next spring.', true),
      s(4, 'The project will cost an estimated 310 million euros.'),
      s(5, 'Opponents say the money would be better spent on buses, which is plainly true.', true),
      s(6, 'Supporters argue the line will cut road traffic by 12%.'),
      s(7, 'The mayor called the vote a victory for ordinary commuters.'),
      s(8, 'Funding will come partly from a national transport grant.'),
      s(9, 'Services are expected to start in 2030.'),
      s(10, 'A public consultation drew more than 4,000 responses.'),
      s(11, 'It is a bold plan that only a fool would reject.', true),
    ],
  },
  hard: {
    id: 'hard-demo',
    difficulty: 'hard',
    section: 'Science',
    headline: 'Researchers report progress on cheaper batteries',
    wordLimit: 62,
    timeLimitSeconds: 100,
    sentences: [
      s(1, 'Researchers at a Swiss institute said they had built a battery using sodium instead of lithium.'),
      s(2, 'The prototype held its charge through 2,000 cycles in lab tests.'),
      s(3, 'Sodium is far cheaper than lithium, which makes the result especially exciting.', true),
      s(4, 'The findings were published on Wednesday in a peer-reviewed journal.'),
      s(5, 'Lead author Dr. Anna Weiss said the work was still at an early stage.'),
      s(6, 'Independent experts said the energy density remains lower than current lithium cells.'),
      s(7, 'That is a serious hurdle, though one likely to be overcome soon.', true),
      s(8, 'The team plans to test larger cells next year.'),
      s(9, 'Two car makers have expressed interest, according to the institute.'),
      s(10, 'The research was funded by a government grant of 4 million francs.'),
      s(11, 'Sceptics who dismiss sodium batteries are clinging to outdated ideas.', true),
      s(12, 'No commercial launch date has been set.'),
    ],
  },
};

const delay = <T,>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(v), ms));

export const mockApi = {
  getDaily(): Promise<DailyInfo> {
    const info = (id: Difficulty, label: string, blurb: string) => ({
      id, label, blurb,
      sentenceCount: DRAFTS[id].sentences.length,
      wordLimit: DRAFTS[id].wordLimit,
    });
    return delay({
      date: new Date().toISOString(),
      difficulties: [
        info('easy', 'Easy', 'Opinion lines are easy to spot.'),
        info('medium', 'Medium', 'Some sentences mix fact with opinion.'),
        info('hard', 'Hard', 'Subtle wording and tempting context.'),
      ],
    });
  },

  getDraft(difficulty: Difficulty): Promise<Draft> {
    const d = DRAFTS[difficulty];
    return delay({ ...d, sentences: d.sentences.map(({ id, text }) => ({ id, text })) });
  },

  submit(req: SubmitRequest): Promise<SubmitResult> {
    const d = Object.values(DRAFTS).find((x) => x.id === req.draftId)!;
    const kept = new Set(req.keptSentenceIds);
    const verdicts = d.sentences.map((x) => ({
      id: x.id,
      kept: kept.has(x.id),
      isOpinion: x.opinion,
      correct: kept.has(x.id) !== x.opinion,
    }));
    const wordCount = d.sentences.filter((x) => kept.has(x.id)).reduce((n, x) => n + countWords(x.text), 0);
    const accuracy = verdicts.filter((v) => v.correct).length / verdicts.length;
    const timeBonus = req.secondsLeft ? Math.round((req.secondsLeft / d.timeLimitSeconds) * 20) : 0;
    return delay({
      score: Math.round(accuracy * 80) + timeBonus,
      wordCount,
      wordLimit: d.wordLimit,
      verdicts,
    });
  },
};
