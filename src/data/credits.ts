/* Credits from public sources (docs/research/2026-12-11-public-credits.md).
   UNVERIFIED by Donyell: `published` stays false, and the page is not built,
   until she confirms the list and how each credit should be worded.
   TV One items come from network press releases naming her as the network's
   talent and casting executive; they are not on-screen credits. */
export interface Credit {
  title: string;
  kind?: string;
  network?: string;
  year?: number;
  role?: string;
  source: string;
}

const TV1 = 'Senior Director of Talent & Casting';

export const credits: { published: boolean; items: Credit[] } = {
  published: false,
  items: [
    { title: 'Lineage', kind: 'Original film', network: 'TV One', year: 2022, role: TV1, source: 'https://www.prweb.com/releases/tv-one-announces-filming-has-wrapped-for-original-film-lineage--806360796.html' },
    { title: 'Stalker', kind: 'Original film', network: 'TV One', year: 2022, role: TV1, source: 'https://tvone.tv/107044/original-thriller-stalker-premieres-on-tv-one-at-pan-african-film-festival-viewers-praise-film/' },
    { title: 'Just Eats with Chef JJ, Season 4', kind: 'Series', network: 'CLEO TV', year: 2022, role: TV1, source: 'https://www.prweb.com/releases/cleo-tv-s-just-eats-with-chef-jj-is-back-with-season-4-premiering-on-wednesday-january-12th-at-9-p-m-et-8c-863549196.html' },
    { title: 'Urban One Honors', kind: 'Awards special', network: 'TV One / CLEO TV', year: 2021, role: TV1, source: 'https://blackamericaweb.com/2021/03/18/erica-campbell-roland-martin-to-host-urban-one-honors-may-16th-on-tv-one/' },
    { title: 'Christmas Dilemma', kind: 'Original film', network: 'TV One', year: 2020, role: TV1, source: 'https://whenwespeaktv.com/events_andmore/watch-the-trailer-for-tv-ones-original-holiday-film-christmas-dilemma' },
    { title: 'Uncensored', kind: 'Docuseries', network: 'TV One', year: 2020, role: TV1, source: 'https://www.thehypemagazine.com/2020/07/28/tv-ones-hit-series-uncensored-premieres-sunday-september-6-at-10-p-m-et/' },
    { title: 'The Bobby DeBarge Story', kind: 'Original film', network: 'TV One', year: 2019, role: TV1, source: 'https://thechocolatevoice.com/tv-one-new-original-film-the-bobby-debarge-story-coming-in-june/' },
    { title: 'Loved to Death', kind: 'Original film', network: 'TV One', year: 2019, role: TV1, source: 'https://www.thehypemagazine.com/2019/02/tv-one-premieres-loved-to-death-at-the-pan-african-film-festival/' },
    { title: 'The D.L. Hughley Show', kind: 'Talk show', network: 'TV One', year: 2019, role: TV1, source: 'https://www.thehypemagazine.com/2019/02/19/tv-one-debuts-upcoming-original-programming/' },
    { title: 'We’re the Campbells', kind: 'Docuseries', network: 'TV One', year: 2018, role: TV1, source: 'https://eurweb.com/were-the-campbells-premieres-tonight-on-tv-one-at-8-7c-starring-warryn-erica-campbell/' },
    { title: 'Behind the Movement', kind: 'Original film', network: 'TV One', year: 2017, role: TV1, source: 'https://tvone.tv/62759/tv-one-announces-production-of-original-film-behind-the-movement-starring-meta-golding-loretta-devine-isaiah-washington-and-roger-guenveur-smith/' },
    { title: 'Downsized', kind: 'Original film', network: 'TV One', year: 2017, role: TV1, source: 'https://philasun.com/entertainment/tv-one-tackles-marriage-family-divorce-new-film-downsized-starring-boris-kodjoe-nicole-ari-parker-sept-16/' },
    { title: 'Jean of the Joneses', kind: 'Film', network: 'TV One', year: 2016, role: TV1, source: 'https://blavity.com/entertainment/trailer-premiere-stella-meghies-dramedy-jean-of-the-joneses' },
    { title: 'Ringside', kind: 'Original film', network: 'TV One', year: 2016, role: TV1, source: 'https://blavity.com/entertainment/promo-poster-tyler-lepley-leads-cast-of-new-tv-one-original-movie-ringside-coming-in-september' },
    { title: 'Bad Dad Rehab', kind: 'Original film', network: 'TV One', year: 2016, role: TV1, source: 'https://rootmagazineonline.com/featured-content/bad-dad-rehab-starring-malik-yoba-kandi-burruss-and-wesley-jonathan-premieres-sunday-july-3-at-7pm-et-on-tv-one/' },
    { title: 'Chasing Waterfalls', kind: 'Original film', network: 'TV One', year: 2016, role: TV1, source: 'https://theindustrycosign.com/chasing-waterfalls-sunday-may-8/' },
    // Named in her 2015 appointment release; role and network not stated.
    { title: 'Being Mary Jane', source: 'https://seattlemedium.com/tv-one-appoints-senior-director-of-casting/' },
    { title: 'Just Keke', source: 'https://seattlemedium.com/tv-one-appoints-senior-director-of-casting/' },
    { title: 'Real Husbands of Hollywood', source: 'https://seattlemedium.com/tv-one-appoints-senior-director-of-casting/' },
    { title: 'Soul Train Awards', source: 'https://seattlemedium.com/tv-one-appoints-senior-director-of-casting/' },
  ],
};
