import { test, expect } from './fixtures';

const FORMSPREE = /https:\/\/formspree\.io\/f\//;

async function fill(page: import('@playwright/test').Page) {
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Tell her about it').fill('A season of guests for our show.');
}

test('an inquiry sends and shows the thank-you message', async ({ page }) => {
  let sent = 0;
  await page.route(FORMSPREE, (r) => { sent++; return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await page.goto('/contact/');
  await fill(page);
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.locator('.form-status')).toContainText('Thank you');
  await expect(page.getByLabel('Name')).toHaveValue('');
  expect(sent).toBe(1);
});

test('a failed send shows the error and keeps what they typed', async ({ page }) => {
  await page.route(FORMSPREE, (r) => r.fulfill({ status: 500, body: '{}' }));
  await page.goto('/contact/');
  await fill(page);
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.locator('.form-status')).toContainText('Something went wrong');
  await expect(page.getByLabel('Tell her about it')).toHaveValue('A season of guests for our show.');
});

test('a service page inquiry button preselects that service', async ({ page }) => {
  await page.goto('/services/talent-booking/');
  await page.getByRole('link', { name: 'Start an inquiry' }).first().click();
  await expect(page).toHaveURL(/\/contact\/\?service=booking$/);
  await expect(page.getByLabel('I’m interested in')).toHaveValue('Talent Booking (single project)');
});
