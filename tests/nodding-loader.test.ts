// @vitest-environment happy-dom
// The reviewer-only loader for Nodding: public visitors never contact Nodding.
import { describe, it, expect, beforeEach } from 'vitest';
import { initReview, NODDING_SRC, REVIEW_KEY, SESSION_KEY } from '../src/features/nodding/loader';

const tag = () => document.querySelector<HTMLScriptElement>(`script[src="${NODDING_SRC}"]`);
const go = (url: string) => history.replaceState(null, '', url);

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  localStorage.clear();
  go('/');
});

describe('Nodding loader', () => {
  it('adds nothing for a normal visitor', () => {
    go('/about/');
    expect(initReview()).toBe(false);
    expect(tag()).toBeNull();
    expect(document.querySelector('meta[name^="nodding-"]')).toBeNull();
  });

  it('?review adds the Nodding tag for site "dkm", remembers it and tidies the URL', () => {
    go('/about/?review&x=1#top');
    expect(initReview()).toBe(true);
    expect(tag()!.dataset.site).toBe('dkm');
    expect(document.querySelector<HTMLMetaElement>('meta[name="nodding-release"]')!.content).toMatch(/^Version \d+\.\d+/);
    expect(localStorage.getItem(REVIEW_KEY)).toBe('1');
    expect(location.pathname + location.search + location.hash).toBe('/about/?x=1#top');
    document.head.innerHTML = '';
    go('/services/');
    expect(initReview()).toBe(true);
    expect(tag()).not.toBeNull();
  });

  it('?review=off turns it off', () => {
    localStorage.setItem(REVIEW_KEY, '1');
    go('/?review=off');
    expect(initReview()).toBe(false);
    expect(tag()).toBeNull();
    expect(localStorage.getItem(REVIEW_KEY)).toBeNull();
  });

  it('?review=off also turns it off for someone signed in, and forgets the sign-in here', () => {
    localStorage.setItem(REVIEW_KEY, '1');
    localStorage.setItem(SESSION_KEY, 'S'.repeat(43));
    go('/?review=off');
    expect(initReview()).toBe(false);
    expect(tag()).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('loads for someone already signed in to Nodding', () => {
    localStorage.setItem(SESSION_KEY, 'S'.repeat(43));
    expect(initReview()).toBe(true);
    expect(tag()).not.toBeNull();
  });

  it('loads when the page is opened from the sign-in email, even in a new browser', () => {
    go('/about/#nodding-login=' + 'T'.repeat(43));
    expect(initReview()).toBe(true);
    expect(tag()).not.toBeNull();
  });

  it('adds the tag only once', () => {
    go('/?review');
    initReview();
    initReview();
    expect(document.querySelectorAll(`script[src="${NODDING_SRC}"]`)).toHaveLength(1);
  });
});
