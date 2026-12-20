/* /contact/?service=producing|booking preselects that option, so a visitor who
   came from a service page doesn't have to pick it again. Option text (what
   Formspree receives) never changes; options are matched by data-service. */
const KEYS = ['producing', 'booking'] as const;

export function preselectService(select: HTMLSelectElement, search: string): void {
  const key = new URLSearchParams(search).get('service');
  if (!key || !(KEYS as readonly string[]).includes(key)) return;
  const option = Array.from(select.options).find((o) => o.dataset.service === key);
  if (!option) return;
  option.selected = true;
  console.info(`[dkm] service preselected: ${key}`);
}
