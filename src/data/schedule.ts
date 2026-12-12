/* When a blog post is public: approved (`draft: false`) and its date has come,
   in Los Angeles time. Shared by the site build and scripts/due-posts.ts. */
export interface Scheduled {
  /** YYYY-MM-DD */
  date: string;
  draft: boolean;
}

/** Today's date in Los Angeles, YYYY-MM-DD. */
export const laDate = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);

export const isLive = (post: Scheduled, today: string = laDate()): boolean =>
  !post.draft && post.date <= today;

export const isFirstTuesday = (date: string): boolean => {
  const d = new Date(`${date}T12:00:00Z`);
  return d.getUTCDay() === 2 && d.getUTCDate() <= 7;
};
