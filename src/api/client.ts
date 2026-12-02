import type { DailyInfo, Difficulty, Draft, SubmitRequest, SubmitResult } from './types';
import { mockApi } from './mock';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const BASE = import.meta.env.VITE_API_URL ?? '/api';

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

// TODO: adjust these endpoints once the real API contract is available.
export const api = {
  getDaily: (): Promise<DailyInfo> => (USE_MOCK ? mockApi.getDaily() : http('/daily')),
  getDraft: (d: Difficulty): Promise<Draft> =>
    USE_MOCK ? mockApi.getDraft(d) : http(`/drafts/today?difficulty=${d}`),
  submit: (req: SubmitRequest): Promise<SubmitResult> =>
    USE_MOCK
      ? mockApi.submit(req)
      : http(`/drafts/${req.draftId}/submit`, { method: 'POST', body: JSON.stringify(req) }),
};
