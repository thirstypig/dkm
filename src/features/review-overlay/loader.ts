/*
 * Public entry for the reviewer-only overlay, loaded on every page from
 * src/layouts/Base.astro. For a normal visitor it reads one URL param and one
 * localStorage key, then stops: the overlay is a separate chunk, fetched only
 * after a reviewer has opened any page with ?review.
 */
import { FLAG_KEY, store } from './keys';

const loadOverlay = () => import('./overlay').then((m) => m.start());

export async function initReview(load: () => Promise<unknown> = loadOverlay): Promise<boolean> {
  const url = new URL(location.href);
  if (url.searchParams.has('review')) {
    store.set(FLAG_KEY, '1');
    url.searchParams.delete('review');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  }
  if (store.get(FLAG_KEY) !== '1') return false;
  console.info('[dkm-review] review mode on');
  await load();
  return true;
}
