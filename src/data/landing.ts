/* Longer pages for one search each: the two services, and who she works with.
   Copy extends what is already on the site; no new facts about Donyell.
   UNAPPROVED: each page's `published` stays false, and the page is not built,
   linked or in the sitemap, until Donyell approves it. */
export interface LandingSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  after?: string;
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
  /** Breadcrumb parent, when not Home. */
  parent?: { name: string; path: string };
  /** schema.org serviceType, on service pages. */
  serviceType?: string;
  cta: string;
}

const services = { name: 'Services', path: '/services/' };

export const landingPages: LandingPage[] = [
  {
    path: '/services/talent-producing/',
    published: false,
    keyword: 'fractional talent producer',
    title: 'Fractional Talent Producer for Shows and Podcasts',
    description: 'Donyell Kennedy-McCullough works as a fractional talent producer for podcasts, interview shows and series, running the guest side week over week.',
    eyebrow: 'Services · Talent producing',
    heading: 'Your fractional talent producer',
    lede: 'Donyell runs the guest side of your series week over week, so the chair is filled with someone your audience cares about, and that guest arrives ready.',
    parent: services,
    serviceType: 'Talent producing',
    sections: [
      {
        heading: 'The problem it solves',
        paragraphs: [
          'A show needs guests for as long as it’s on. Someone has to decide who comes next, reach their representation, find a date that works, and prepare them. On a lean production that job lands on a producer who already has several others.',
          'The result is familiar: guests confirmed at the last minute, a host who gets the research the night before, and the same few names coming around again. The work is continuous, and it still rarely justifies a full-time hire.',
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
          'A shared tracker that shows every pitch, hold and confirmation',
          'A weekly status call',
        ],
      },
      {
        heading: 'How it works with your team',
        paragraphs: [
          'You keep the creative decisions. Donyell brings recommendations and her reasons for them, you say yes or no, and she carries it through to the taping. Your team can see where every guest stands at any time, without having to ask.',
          'She’s credited on the show as Talent Producer. “Fractional” describes the time, not the commitment: she’s a regular part of the production.',
        ],
      },
      {
        heading: 'Why her read matters',
        paragraphs: [
          'Bookings fail in two ways. Either the audience doesn’t care, or the guest doesn’t deliver. Most teams can make a reasonable guess at the first. The second is hard to see until the guest is in the room.',
          'Donyell has spent more than fifteen years on the talent side of television, at REVOLT, TV One, BET and Telepictures. She has direct relationships with talent, managers and publicists, and a trained sense of who will hold up when the conversation leaves the script.',
        ],
      },
      {
        heading: 'A good fit if',
        list: [
          'You make a podcast, interview show or recurring series with a regular guest slot',
          'You run a creator-led or subscription program that has outgrown booking by direct message',
          'You want a wider range of guests than your own contacts can reach',
        ],
        after: 'If you need talent for one project, campaign or event, talent booking is the better fit.',
      },
      {
        heading: 'What isn’t included',
        paragraphs: ['Talent fees, travel and production costs are the client’s. Deal negotiation and talent representation are outside the scope.'],
      },
    ],
    cta: 'Tell her about your show',
  },
  {
    path: '/services/talent-booking/',
    published: false,
    keyword: 'talent booking',
    title: 'Talent Booking for Campaigns, Specials and Events',
    description: 'Talent booking for a single project: Donyell Kennedy-McCullough sources, vets and books the right people for specials, campaigns, festivals and summits.',
    eyebrow: 'Services · Talent booking',
    heading: 'Talent booking for one project',
    lede: 'You have a special, a campaign or an event, and it depends on the right people saying yes. Donyell finds them, vets them and books them.',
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
          'It starts with the brief: the audience, the format, the dates, and what each person needs to do for the project. A clear brief makes every later decision quicker.',
          'Donyell then builds a focused list, with a reason for every name on it. Once you’ve chosen, she approaches the talent or their representation directly, checks how they work as well as how they look on paper, and settles the schedule with you.',
          'You deal with one person from the first conversation to the confirmed booking.',
        ],
      },
      {
        heading: 'What gets checked before you commit',
        paragraphs: [
          'A one-sheet and a follower count can’t tell you whether someone prepares, takes direction or treats a crew well. Agent submissions tell you who the agency would like to place. Donyell draws on relationships built over a career in network television to find out what those don’t say.',
          'She also looks at the group as a whole. Four excellent people can still make a flat panel, and a campaign can feature a famous face that nobody connects with the brand.',
        ],
      },
      {
        heading: 'Projects it suits',
        list: [
          'Television and streaming specials',
          'Brand campaigns and activations',
          'Festivals, summits and conventions, including hosts, moderators and panels',
          'Productions casting for a particular story or representation need',
          'Overflow work for casting teams',
        ],
      },
      {
        heading: 'What isn’t included',
        paragraphs: [
          'Talent fees, travel and production costs are the client’s. Donyell doesn’t negotiate deals or represent talent, so her recommendations aren’t tied to a client list.',
        ],
      },
      {
        heading: 'If the need keeps coming back',
        paragraphs: [
          'Talent booking has a beginning and an end. If you find yourself needing new guests month after month, ongoing talent producing will serve you better, because strategy, pipeline and prep carry over from one episode to the next.',
        ],
      },
    ],
    cta: 'Tell her about your project',
  },
  {
    path: '/who-she-works-with/',
    published: false,
    keyword: 'Black talent',
    title: 'Booking Black Talent for Shows, Brands and Events',
    description: 'Donyell Kennedy-McCullough helps media companies, networks, brands, creators and casting teams find and book Black talent who fit and deliver.',
    eyebrow: 'Who she works with',
    heading: 'The right guest for your audience',
    lede: 'Some clients serve a Black audience every day. Others need Black talent for one project and want to do it well. The judgment they need is the same.',
    sections: [
      {
        heading: 'Black-owned and Black-audience media',
        paragraphs: [
          'Your audience knows the culture, and they can tell when a booking was made for the name alone. Donyell has worked inside networks built for Black viewers, and she books with that audience in mind: familiar faces when they have something new to say, and people your viewers will be glad to discover.',
        ],
      },
      {
        heading: 'Faith and gospel media',
        paragraphs: [
          'Sincerity counts here more than chart position. The work is finding guests whose message matches the program, approaching them with respect for a ministry calendar, and agreeing in advance on how personal the conversation will be.',
        ],
      },
      {
        heading: 'Festivals, summits and conventions',
        paragraphs: [
          'An event needs more than a headline name. Hosts, moderators and panels fill most of the hours your audience is in the room. Donyell looks at the lineup as a whole, so the people on it make each other better.',
        ],
      },
      {
        heading: 'Networks, brands and agencies',
        paragraphs: [
          'General-market teams casting Black talent often find that submissions keep bringing the same few names. Donyell offers direct relationships, a wider range, and an honest view of whether the match is believable to the people you hope to reach.',
        ],
      },
      {
        heading: 'Podcasts and creator-led series',
        paragraphs: [
          'You built the show on your own contacts, and now it needs guests beyond them. A fractional talent producer gives you a pipeline, tailored pitches and a prepared guest for every episode, without a full-time hire.',
        ],
      },
      {
        heading: 'Casting teams',
        paragraphs: [
          'When your team is at its limit, Donyell can take on part of a search. She works to your brief and your deadlines, and you keep the relationship with your client.',
        ],
      },
      {
        heading: 'What they have in common',
        paragraphs: [
          'Every one of these clients is trying to avoid the same two failures: an audience that doesn’t care, and a guest who doesn’t deliver. Preventing both takes someone who knows the talent and understands the audience.',
          'If you don’t see yourself here, write anyway. A few lines about your project, your audience and your dates are enough to start, and Donyell replies personally.',
        ],
      },
    ],
    cta: 'Tell her who you’re trying to reach',
  },
];

export const publishedLanding = landingPages.filter((p) => p.published);
/** The page if it is public, else undefined: use it to decide whether to link. */
export const livePage = (path: string) => publishedLanding.find((p) => p.path === path);
