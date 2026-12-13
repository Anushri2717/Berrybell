import { test, expect } from '@playwright/test';
import { STAFF_PIN } from './playwright.config.js';

const LAYERS = ['Granola', 'Greek yogurt', 'Berry compote', 'Honey', 'Yogurt cloud', 'Fresh berries', 'The crunch'];
const TOTALS = ['4.70', '6.10', '7.20', '7.80', '9.00', '9.80', '10.50'];

async function open(page) {
  await page.goto('/build/strawberry-parfait');
  await expect(page.locator('body')).toHaveClass(/\bin\b/);   // load reveal finished
  await expect(page.locator('.pill')).toHaveText(/empty jar/i);
}

/** Adds layers by pressing Space (keyboard path) and checks pill, price and announcements each time. */
async function addLayersWithKeyboard(page, count) {
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Space');
    await expect(page.locator('.pill')).toHaveText(new RegExp(`after ${LAYERS[i]}`, 'i'));
    await expect(page.locator('.price span')).toHaveText(TOTALS[i]);
    await expect(page.locator('[role="status"][aria-live="polite"]').last()).toContainText(`${LAYERS[i]} added. Total $${TOTALS[i]}`);
    await expect(page.locator('body')).not.toHaveClass(/\bpour\b/);
  }
}

test('build with the keyboard, order, and get told when the counter marks it ready', async ({ page, browser }) => {
  await open(page);
  await addLayersWithKeyboard(page, 7);

  const receipt = page.getByRole('region', { name: 'Your order' });
  await expect(receipt).toBeVisible();
  await expect(receipt.locator('.tot strong')).toHaveText('$10.50');
  await expect(receipt.getByRole('button', { name: 'Place order →' })).toBeFocused();   // focus follows the flow
  await expect(page.locator('.layers .row')).toHaveCount(7);

  await page.keyboard.press('Enter');
  await expect(receipt.locator('.serve .lab')).toHaveText(/Order #04\d\d/);
  const number = (await receipt.locator('.serve .lab').textContent()).match(/#(\d+)/)[1];
  await expect(receipt.getByRole('heading', { name: 'Serving…' })).toBeVisible();

  // staff mark it ready on the counter screen
  const staff = await browser.newPage();
  await staff.goto('/counter');
  await staff.getByLabel('Staff PIN').fill(STAFF_PIN);
  await staff.getByRole('button', { name: /open the counter/i }).click();
  const making = staff.getByRole('region', { name: 'Being made' });
  const card = making.locator('.ocard', { hasText: `#${number}` });
  await expect(card).toBeVisible();
  await expect(card).toContainText('$10.50');
  await card.getByRole('button', { name: 'Mark ready' }).click();
  await expect(staff.getByRole('region', { name: 'Ready for pickup' }).locator('.ocard', { hasText: `#${number}` })).toBeVisible();

  // the customer's page picks it up on its next poll
  await expect(receipt.getByRole('heading', { name: 'Ready for pickup' })).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveTitle(new RegExp(`Order #${number} is ready`));

  // build another resets everything
  await receipt.getByRole('button', { name: 'Build another ↺' }).click();
  await expect(page.locator('.price span')).toHaveText('3.50');
  await expect(page.locator('.pill')).toHaveText(/empty jar/i);
  await expect(page.locator('.layers .row')).toHaveCount(0);
  await staff.close();
});

test('finish without the crunch', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 6; i++) {
    await page.locator('.card .pbtn').click();
    await expect(page.locator('.pill')).toHaveText(new RegExp(`after ${LAYERS[i]}`, 'i'));
    await expect(page.locator('body')).not.toHaveClass(/\bpour\b/);
  }
  await page.getByRole('button', { name: 'Finish without crunch →' }).click();
  const receipt = page.getByRole('region', { name: 'Your order' });
  await expect(receipt.locator('.tot strong')).toHaveText('$9.80');
  await expect(receipt.locator('.rl .rskip')).toHaveText(/The crunch\s*skipped/);
});

test('a retried order is never duplicated', async ({ page }) => {
  await open(page);
  // fail the first submission, let the retry through, and record the Idempotency-Key of each attempt
  const keys = [];
  let fail = true;
  await page.route('**/api/orders', async route => {
    keys.push(route.request().headers()['idempotency-key']);
    if (fail) { fail = false; return route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Counter is busy"}' }); }
    return route.continue();
  });
  await addLayersWithKeyboard(page, 7);
  await page.getByRole('button', { name: 'Place order →' }).click();
  await expect(page.getByText('We couldn’t reach the counter: Counter is busy')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.serve .lab')).toHaveText(/Order #04\d\d/);
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBeTruthy();
  expect(keys[1]).toBe(keys[0]);
});

test('Escape starts over and P toggles autoplay', async ({ page }) => {
  await open(page);
  await addLayersWithKeyboard(page, 2);
  await page.keyboard.press('Escape');
  await expect(page.locator('.price span')).toHaveText('3.50');
  await page.keyboard.press('p');
  await expect(page.getByRole('button', { name: 'Pause autoplay' })).toBeVisible();
  await expect(page.locator('.pill')).toHaveText(/after berry compote/i);
  await page.keyboard.press('p');
  await expect(page.getByRole('button', { name: 'Autoplay' })).toBeVisible();
});

test('the counter rejects a wrong PIN', async ({ page }) => {
  await page.goto('/counter');
  await page.getByLabel('Staff PIN').fill('0000');
  await page.getByRole('button', { name: /open the counter/i }).click();
  await expect(page.getByRole('alert')).toHaveText('That PIN isn’t right.');
});
