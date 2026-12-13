import { test, expect } from '@playwright/test';
import { STAFF_PIN } from './playwright.config.js';

const money = n => n.toFixed(2);

test('home → menu → builder; layers skipped in the middle are left out of the jar, the receipt and the counter', async ({ page, browser }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Build your parfait,\s*one layer at a time\./);
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();

  await page.getByRole('link', { name: 'Menu', exact: true }).first().click();
  await expect(page).toHaveURL(/\/menu$/);
  await expect(page.getByRole('link', { name: 'Menu', exact: true }).first()).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.pcard')).toHaveCount(1);
  await expect(page.locator('.layerlist li')).toHaveCount(7);

  await page.locator('.pcard').click();
  await expect(page).toHaveURL(/\/build\/strawberry-parfait$/);
  await expect(page.locator('body')).toHaveClass(/\bin\b/);
  await expect(page.locator('.pill')).toHaveText(/empty jar/i);

  // granola in (filmed), skip yogurt, compote in (drawn from here on), skip honey, cloud in, berries in, skip crunch
  const add = async name => {
    await page.locator('.card .pbtn').click();
    await expect(page.locator('.pill')).toHaveText(`Preview · After ${name}`);
    await expect(page.locator('body')).not.toHaveClass(/\bpour\b/);
  };
  const skip = async name => {
    await expect(page.locator('.card .ct span')).toHaveText(name);
    await page.getByRole('button', { name: `Skip ${name.toLowerCase()}` }).click();
  };
  await add('Granola');
  await expect(page.locator('.clip.art')).not.toHaveClass(/\bvis\b/);   // still the footage
  await skip('Greek yogurt');
  await expect(page.locator('.sb').nth(1)).toHaveClass(/skipped/);
  await expect(page.locator('.price span')).toHaveText('4.70');
  await add('Berry compote');
  await expect(page.locator('.clip.art')).toHaveClass(/\bvis\b/);       // the drawn jar took over
  await skip('Honey');
  await add('Yogurt cloud');
  await add('Fresh berries');
  await expect(page.locator('.layers .row')).toHaveCount(4);
  await page.getByRole('button', { name: 'Finish without crunch →' }).click();

  const receipt = page.getByRole('region', { name: 'Your order' });
  await expect(receipt.getByRole('heading', { name: 'Your parfait, composed.' })).toBeVisible();
  await expect(receipt.locator('.rl .rskip')).toHaveCount(3);
  const total = 7.8;   // 3.50 + granola 1.20 + compote 1.10 + cloud 1.20 + berries 0.80
  await expect(receipt.locator('.tot strong')).toHaveText(`$${money(total)}`);
  await receipt.getByRole('button', { name: 'Place order →' }).click();
  await expect(receipt.locator('.serve .lab')).toHaveText(/Order #\d{4}/);
  const number = (await receipt.locator('.serve .lab').textContent()).match(/#(\d+)/)[1];

  const staff = await browser.newPage();
  await staff.goto('/counter');
  await staff.getByLabel('Staff PIN').fill(STAFF_PIN);
  await staff.getByRole('button', { name: /open the counter/i }).click();
  const card = staff.locator('.ocard', { hasText: `#${number}` });
  await expect(card).toContainText('Berry compote');
  await expect(card).toContainText('no greek yogurt, honey, crunch');
  await expect(card).toContainText(`$${money(total)}`);
  await staff.close();
});

test('skipping with the keyboard; an order always has at least one layer', async ({ page }) => {
  await page.goto('/build/strawberry-parfait');
  await expect(page.locator('body')).toHaveClass(/\bin\b/);
  for (let i = 0; i < 6; i++) await page.keyboard.press('s');
  await expect(page.locator('.card .ct span')).toHaveText('The crunch');
  await expect(page.locator('.card .skip')).toHaveCount(0);          // nothing in the jar yet: add it or start over
  await page.keyboard.press('s');
  await expect(page.locator('.receipt')).not.toHaveClass(/\bshow\b/);
  await page.keyboard.press('Space');
  await expect(page.getByRole('region', { name: 'Your order' }).locator('.tot strong')).toHaveText('$4.20');
});

test('unknown pages and products get the branded 404', async ({ page }) => {
  for (const path of ['/no-such-page', '/build/mango-sunrise']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'This glass is empty' })).toBeVisible();
  }
  await page.getByRole('link', { name: 'See the menu' }).click();
  await expect(page).toHaveURL(/\/menu$/);
});

test('/build alone opens the parfait', async ({ page }) => {
  await page.goto('/build');
  await expect(page).toHaveURL(/\/build\/strawberry-parfait$/);
  await expect(page.locator('.pill')).toHaveText(/empty jar/i);
});
