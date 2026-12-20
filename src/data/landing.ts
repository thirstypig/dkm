/* Longer pages for one search each: the two services, and who she works with.
   Copy extends what is already on the site; no new facts about Donyell.
   Public since 2026-12-12 (James's call, before Donyell's approval). Setting
   `published: false` unbuilds a page and drops its links and sitemap entry. */
export interface LandingSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  after?: string;
}

/** Turns a phrase already in the copy into a link. */
export interface CopyLink {
  phrase: string;
  href: string;
}

export interface LandingPage {
  path: string;
  published: boolean;
  /** The search phrase this page targets. */
  keyword: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  lede: string;
  sections: LandingSection[];
  /** Each phrase must appear exactly once in the paragraphs (tests enforce it). */
  links: CopyLink[];
  /** Breadcrumb parent, when not Home. */
  parent?: { name: string; path: string };
  /** schema.org serviceType, on service pages. */
  serviceType?: string;
  /** Preselects this service on /contact/ from the page's inquiry button. */
  service?: 'producing' | 'booking';
  cta: string;
}

const services = { name: 'Services', path: '/services/' };

export const landingPages: LandingPage[] = [
  {
    path: '/services/talent-producing/',
    published: true,
    service: 'producing',
    keyword: 'fractional talent producer',
    title: 'Fractional Talent Producer for Shows and Podcasts',
    description: 'Donyell Kennedy-McCullough works as a fractional talent producer for podcasts, interview shows, and series, running the guest side week over week.',
    eyebrow: 'Services · Talent producing',
    heading: 'Your fractional talent producer',
    lede: 'Donyell runs the guest side of your series week over week, so that every episode features someone your audience cares about, and that guest arrives fully prepared.',
    parent: services,
    serviceType: 'Talent producing',
    sections: [
      {
        heading: 'The problem it solves',
        paragraphs: [
          'A show needs guests for as long as it is on the air. Someone has to decide who comes next, contact their representatives, find a date that works, and prepare them for the conversation, and on a lean production that responsibility usually falls to a producer who already has several others.',
          'The result is familiar: guests are confirmed at the last minute, the host receives the research the night before, and the same few names keep returning. Although the work is continuous, it rarely justifies a full-time hire.',
        ],
      },
      {
        heading: 'What you get each week',
        list: [
          'Guest strategy: who the show needs next, and why',
          'A forward-looking pipeline, weeks ahead of the calendar',
          'Tailored pitches to talent and their representation',
          'Scheduling against your production calendar',
          'A prep document for every booked guest',
          'A shared tracker that shows every pitch, hold, and confirmation',
          'A weekly status call',
        ],
      },
      {
        heading: 'How it works with your team',
        paragraphs: [
          'You keep the creative decisions, while Donyell provides recommendations, explains her reasoning, and manages each approved booking through to the taping. Your team can see where every guest stands at any time without having to ask.',
          'She is credited on the show as Talent Producer and serves as the main point of contact for talent and their representatives. The word “fractional” describes her hours, not her commitment to the production.',
        ],
      },
      {
        heading: 'Why her read matters',
        paragraphs: [
          'Bookings fail in two ways. Either the audience doesn’t care, or the guest doesn’t deliver. Most teams can make a reasonable guess about the first, but the second is difficult to recognize until the guest is already in the room.',
          'Donyell has spent more than fifteen years on the talent side of television, at REVOLT, TV One, BET, and Telepictures. She combines personal relationships with talent, managers, and publicists with an experienced sense of who will remain engaging when the conversation leaves the script.',
        ],
      },
      {
        heading: 'A good fit if',
        list: [
          'You make a podcast, interview show or recurring series with a regular guest slot',
          'You run a creator-led or subscription program that has outgrown booking by direct message',
          'You want a wider range of guests than your own contacts can reach',
        ],
        after: 'If you need talent for a single project, campaign, or event, talent booking is the more appropriate service.',
      },
      {
        heading: 'What isn’t included',
        paragraphs: ['Talent fees, travel, and production costs are the client’s responsibility, and deal negotiation and talent representation are outside the scope of the service.'],
      },
    ],
    links: [
      { phrase: 'REVOLT, TV One, BET, and Telepictures', href: '/about/' },
      { phrase: 'talent booking is the more appropriate service', href: '/services/talent-booking/' },
    ],
    cta: 'Tell her about your show',
  },
  {
    path: '/services/talent-booking/',
    published: true,
    service: 'booking',
    keyword: 'talent booking',
    title: 'Talent Booking for Campaigns, Specials, and Events',
    description: 'Talent booking for a single project: Donyell Kennedy-McCullough sources, vets, and books the right people for specials, campaigns, festivals, and summits.',
    eyebrow: 'Services · Talent booking',
    heading: 'Talent booking for one project',
    lede: 'Your special, campaign, or event depends on the right people saying yes, and Donyell identifies them, vets them, and secures the booking.',
    parent: services,
    serviceType: 'Talent booking',
    sections: [
      {
        heading: 'When to call',
        list: [
          'You know what the project needs, but not who',
          'You know who you want, and your requests aren’t being answered',
          'You’re casting Black talent and want range beyond the obvious names',
          'Your casting team is at its limit and needs extra hands',
        ],
      },
      {
        heading: 'How a project runs',
        paragraphs: [
          'Every project begins with the brief, which establishes the audience, the format, the dates, and what each person needs to contribute. A clear brief makes every later decision easier.',
          'Donyell then develops a focused list, with a reason for every name on it. Once you have chosen, she approaches the talent or their representatives directly, investigates how they work as well as how they look on paper, and coordinates the schedule with you.',
          'You communicate with one person throughout the process, from the initial conversation to the confirmed booking.',
        ],
      },
      {
        heading: 'What gets checked before you commit',
        paragraphs: [
          'A one-sheet and a follower count can’t tell you whether someone prepares, takes direction, or treats a crew well, and agent submissions tell you only whom the agency would like to place. Donyell relies on personal relationships, developed over a career in network television, to find out what those sources leave out.',
          'She also evaluates the group as a whole, because four excellent people can still produce an uninteresting panel, and a campaign can feature a celebrity whom nobody associates with the brand.',
        ],
      },
      {
        heading: 'Projects it suits',
        list: [
          'Television and streaming specials',
          'Brand campaigns and activations',
          'Festivals, summits, and conventions, including hosts, moderators, and panels',
          'Productions casting for a particular story or representation need',
          'Overflow work for casting teams',
        ],
      },
      {
        heading: 'What isn’t included',
        paragraphs: [
          'Talent fees, travel, and production costs are the client’s responsibility. Because Donyell doesn’t negotiate deals or represent talent, her recommendations aren’t influenced by a client list.',
        ],
      },
      {
        heading: 'If the need keeps coming back',
        paragraphs: [
          'Talent booking has a beginning and an end. If you find that you need new guests month after month, ongoing talent producing will serve you better, because the strategy, pipeline, and preparation carry over from one episode to the next.',
        ],
      },
    ],
    links: [
      { phrase: 'a career in network television', href: '/about/' },
      { phrase: 'ongoing talent producing', href: '/services/talent-producing/' },
    ],
    cta: 'Tell her about your project',
  },
  {
    path: '/who-she-works-with/',
    published: true,
    keyword: 'Black talent',
    title: 'Booking Black Talent for Shows, Brands, and Events',
    description: 'Donyell Kennedy-McCullough helps media companies, networks, brands, creators, and casting teams find and book Black talent who fit and deliver.',
    eyebrow: 'Who she works with',
    heading: 'The right guest for your audience',
    lede: 'Some clients serve a Black audience every day, while others need Black talent for a single project and want to do it well. Both depend on the same kind of judgment.',
    sections: [
      {
        heading: 'Black-owned and Black-audience media',
        paragraphs: [
          'Your audience knows the culture, and it recognizes when a booking was made for the name alone. Donyell has spent most of her television career at networks that serve Black viewers, and she books with that audience in mind, choosing familiar faces when they have something new to say and introducing people your viewers will be glad to discover.',
        ],
      },
      {
        heading: 'Faith and gospel media',
        paragraphs: [
          'Sincerity matters more here than chart position. The work involves finding guests whose message suits the program, approaching them with respect for a ministry calendar, and agreeing in advance on how personal the conversation will be.',
        ],
      },
      {
        heading: 'Festivals, summits, and conventions',
        paragraphs: [
          'An event needs more than a headline name, because hosts, moderators, and panels fill most of the hours your audience spends in the room. Donyell considers the lineup as a whole, so that the people on it bring out the best in one another.',
        ],
      },
      {
        heading: 'Networks, brands, and agencies',
        paragraphs: [
          'General-market teams casting Black talent often find that submissions keep bringing the same few names. Donyell offers personal relationships with talent who are hard to reach, a wider range of candidates, and an honest opinion about whether the match is believable.',
        ],
      },
      {
        heading: 'Podcasts and creator-led series',
        paragraphs: [
          'You built the show on your own contacts, and now it needs guests beyond them. A fractional talent producer provides a pipeline, tailored pitches, and a well-prepared guest for every episode without the commitment of a full-time hire.',
        ],
      },
      {
        heading: 'Casting teams',
        paragraphs: [
          'When your team is already at its limit, Donyell can assume responsibility for part of a search, working to your brief and your deadlines while you maintain the relationship with your client.',
        ],
      },
      {
        heading: 'What they have in common',
        paragraphs: [
          'All of these clients are trying to avoid the same two failures: an audience that doesn’t care, and a guest who doesn’t deliver. Preventing both requires someone who knows the talent and understands the audience.',
          'If your organization isn’t described here, send an inquiry anyway. A few lines about your project, your audience, and your dates are enough to begin, and Donyell replies to every inquiry personally.',
        ],
      },
    ],
    links: [
      { phrase: 'most of her television career', href: '/about/' },
      { phrase: 'A fractional talent producer', href: '/services/talent-producing/' },
      { phrase: 'responsibility for part of a search', href: '/services/talent-booking/' },
      { phrase: 'send an inquiry', href: '/contact/' },
    ],
    cta: 'Tell her who you’re trying to reach',
  },
];

export const publishedLanding = landingPages.filter((p) => p.published);
/** The page if it is public, else undefined: use it to decide whether to link. */
// Reads `published` at call time (not the list above), so tests can toggle it.
export const livePage = (path: string) => landingPages.find((p) => p.published && p.path === path);

const CORE_PATHS = ['/about/', '/contact/', '/services/', '/approach/', '/faq/'];
const canLink = (href: string) => CORE_PATHS.includes(href) || livePage(href) !== undefined;

/** Splits a paragraph into plain text and links. Links to unpublished pages stay plain text. */
export function linkParts(text: string, links: CopyLink[]): (string | CopyLink)[] {
  const link = links.find((l) => canLink(l.href) && text.includes(l.phrase));
  if (!link) return text ? [text] : [];
  const at = text.indexOf(link.phrase);
  return [
    ...linkParts(text.slice(0, at), links),
    link,
    ...linkParts(text.slice(at + link.phrase.length), links),
  ];
}
