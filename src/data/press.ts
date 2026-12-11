/* Press from public sources (docs/research/2026-12-11-public-credits.md).
   UNVERIFIED by Donyell: `published` stays false, and the page is not built,
   until she confirms it. */
export interface PressItem {
  title: string;
  outlet: string;
  year: number;
  kind: 'Announcement' | 'Podcast' | 'Article';
  source: string;
}

export const press: { published: boolean; items: PressItem[] } = {
  published: false,
  items: [
    { title: 'REVOLT appoints four trailblazing women into leadership roles', outlet: 'REVOLT', year: 2023, kind: 'Announcement', source: 'https://www.revolt.tv/article/2023-04-05/292750/revolt-appoints-four-trailblazing-women-into-leadership-roles' },
    { title: 'REVOLT Appoints Four Trailblazing Women into Executive Roles', outlet: 'PR Newswire', year: 2023, kind: 'Announcement', source: 'https://prnewswire.com/news-releases/revolt-appoints-four-trailblazing-women-into-executive-roles-301786777.html' },
    { title: 'Donyell McCullough', outlet: 'Laws of Entertainment podcast', year: 2016, kind: 'Podcast', source: 'https://lawsofentertainment.libsyn.com/donyell-mccullough' },
    { title: 'TV One Appoints Senior Director of Casting', outlet: 'The Seattle Medium', year: 2015, kind: 'Announcement', source: 'https://seattlemedium.com/tv-one-appoints-senior-director-of-casting/' },
    { title: 'Executive Moves: TV One', outlet: 'Cynopsis', year: 2015, kind: 'Announcement', source: 'https://www.cynopsis.com/072815-cynopsis-classified-advantage/' },
  ],
};
