// @vitest-environment happy-dom
// ?service= on /contact/ preselects the matching option (design review item 5).
import { describe, it, expect } from 'vitest';
import { preselectService } from '../src/scripts/service-preselect';

const SELECT = `<select id="f-service" name="service">
  <option data-service="producing">Talent Producing (ongoing series)</option>
  <option data-service="booking">Talent Booking (single project)</option>
  <option data-service="unsure">Not sure yet</option>
</select>`;

function makeSelect(): HTMLSelectElement {
  document.body.innerHTML = `<form>${SELECT}</form>`;
  return document.querySelector('select')!;
}

describe('service preselect on Contact', () => {
  it('?service=booking selects Talent Booking', () => {
    const s = makeSelect();
    preselectService(s, '?service=booking');
    expect(s.selectedOptions[0].dataset.service).toBe('booking');
  });

  it('?service=producing selects Talent Producing', () => {
    const s = makeSelect();
    s.selectedIndex = 2;
    preselectService(s, '?service=producing');
    expect(s.selectedOptions[0].dataset.service).toBe('producing');
  });

  it('an unknown value or no query string leaves the default', () => {
    const s = makeSelect();
    preselectService(s, '?service=nope');
    expect(s.selectedIndex).toBe(0);
    preselectService(s, '');
    expect(s.selectedIndex).toBe(0);
  });

  it('still submits the visible option text, as Formspree gets today', () => {
    const s = makeSelect();
    preselectService(s, '?service=booking');
    expect(new FormData(s.form!).get('service')).toBe('Talent Booking (single project)');
  });
});
