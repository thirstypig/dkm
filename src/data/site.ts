/* Single source for names, links and the form endpoint. */

export type NavKey = 'home' | 'services' | 'approach' | 'about' | 'contact';

export interface Social {
  label: 'Instagram' | 'Threads' | 'LinkedIn' | 'IMDb';
  href: string;
  handle: string;
}

export const site = {
  url: 'https://dkm.pasadenaworks.com',
  name: 'Donyell Kennedy-McCullough',
  titleLine: 'SVP, Artist & Talent Relations Strategy and Casting',
  location: 'Los Angeles',

  /* Formspree form ID (the part after https://formspree.io/f/). James creates
     the form in his Formspree account and sets the destination email there.
     Empty = the contact form renders a "not connected yet" notice instead of
     pretending to send. */
  formspreeId: 'mrpqboyz',

  /* GA4 measurement ID (property "DKM - Donyell Kennedy-McCullough", in the
     Thirsty Pig Analytics account). Public by design; loads only on consent. */
  gaMeasurementId: 'G-FDQC78PS0V',
  /* dkm-review Worker for the reviewer-only feedback overlay
     (src/features/review-overlay, worker/). Public by design: every request
     needs the REVIEW_KEY passphrase, which never ships in the site. */
  reviewApi: 'https://dkm-review.jimmyc316.workers.dev',

  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/donyellkennedymccullough/', handle: '@donyellkennedymccullough' },
    { label: 'Threads', href: 'https://www.threads.com/@donyellkennedymccullough', handle: '@donyellkennedymccullough' },
    /* Clean channel URL — the copy on her Instagram is wrapped in an
       l.instagram.com redirect carrying fbclid tracking. */
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/donyellkennedymccullough/', handle: 'Donyell Kennedy-McCullough' },
    { label: 'IMDb', href: 'https://www.imdb.com/name/nm0448002/', handle: 'Donyell Kennedy McCullough' },
  ] satisfies Social[],

  nav: [
    { key: 'services', href: '/services/', label: 'Services' },
    { key: 'approach', href: '/approach/', label: 'Approach' },
    { key: 'about', href: '/about/', label: 'About' },
    { key: 'contact', href: '/contact/', label: 'Contact' },
  ] satisfies { key: NavKey; href: string; label: string }[],
};
