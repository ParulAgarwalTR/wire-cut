export const countWords = (text: string): number =>
  text.trim() ? text.trim().split(/\s+/).length : 0;

export const formatTime = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = Math.max(0, sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
