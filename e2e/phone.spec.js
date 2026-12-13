import { test, expect } from '@playwright/test';

test('phones play the local 720p clips for real', async ({ page }) => {
  await page.goto('/build/strawberry-parfait');
  await expect(page.locator('body')).toHaveClass(/\bin\b/);

  const first = page.locator('video.clip').first();
  await expect(first).toHaveAttribute('src', '/clips/720/1.mp4');
  await expect(first).toHaveAttribute('poster', '/clips/poster.jpg');

  // the next clip is warmed one step ahead, not all seven at once
  await expect.poll(() => page.locator('video.clip').evaluateAll(vs => vs.map(v => v.preload))).toEqual(
    expect.arrayContaining(['auto'])
  );
  const preloads = await page.locator('video.clip').evaluateAll(vs => vs.map(v => v.preload));
  expect(preloads.slice(3).every(p => p === 'none')).toBe(true);

  await page.locator('.card .pbtn').tap();
  await expect(page.locator('body')).toHaveClass(/\bpour\b/);
  await expect(page.locator('.pill')).toHaveText(/after granola/i, { timeout: 20_000 });

  // it actually played to the 4 s rest frame
  const t = await first.evaluate(v => v.currentTime);
  expect(t).toBeGreaterThanOrEqual(3.9);
  await expect(page.locator('.price span')).toHaveText('4.70');
});
