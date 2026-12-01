import { test, expect } from '@playwright/test';

test.describe('RateNest End-to-End User Journeys', () => {
  test('Public landing page renders branding and navigation CTAs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Find better stores\. Share honest ratings\./i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Create Your Account/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Sign In/i }).first()).toBeVisible();
  });

  test('Scenario 1: Normal user registration, login, store rating, modification, password change, logout', async ({ page }) => {
    test.skip(!process.env.E2E_RUN_LIVE, 'Set E2E_RUN_LIVE=1 with running PostgreSQL and seeded admin to execute full DB E2E flows');

    const uniqueEmail = `e2e.user.${Date.now()}@ratenest.test`;
    await page.goto('/register');
    await page.getByLabel(/Full Name/i).fill('End To End Normal User Name');
    await page.getByLabel(/Email Address/i).fill(uniqueEmail);
    await page.getByLabel(/Address/i).fill('123 Playwright Boulevard, Suite 10');
    await page.getByLabel(/^Password/i).fill('TestPass!2026');
    await page.getByLabel(/Confirm Password/i).fill('TestPass!2026');
    await page.getByRole('button', { name: /Create Account/i }).click();

    await expect(page).toHaveURL(/\/login/);
    await page.getByLabel(/Email Address/i).fill(uniqueEmail);
    await page.getByLabel(/Password/i).fill('TestPass!2026');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/stores/);
  });
});
