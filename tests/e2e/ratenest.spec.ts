import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { Pool } from 'pg';

dotenv.config();

const testDbUrl = process.env.TEST_DATABASE_URL;
const runLive = Boolean(process.env.E2E_RUN_LIVE && testDbUrl);

const E2E_ADMIN_EMAIL = 'e2e.admin@ratenest.test';
const E2E_ADMIN_PASS = 'AdminPass!2026';

test.describe('RateNest End-to-End User Journeys (All 3 Roles)', () => {
  let pool: Pool | null = null;

  test.beforeAll(async () => {
    if (!runLive || !testDbUrl) return;
    pool = new Pool({ connectionString: testDbUrl });

    await pool.query('DELETE FROM ratings');
    await pool.query('DELETE FROM stores');
    await pool.query('DELETE FROM users');

    const passwordHash = await bcrypt.hash(E2E_ADMIN_PASS, 10);
    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, address, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'SYSTEM_ADMIN', NOW(), NOW())`,
      [
        crypto.randomUUID(),
        'E2E System Administrator Account',
        E2E_ADMIN_EMAIL,
        passwordHash,
        '100 E2E Plaza, Suite 1',
      ],
    );
  });

  test.afterAll(async () => {
    if (pool) {
      await pool.query('DELETE FROM ratings');
      await pool.query('DELETE FROM stores');
      await pool.query('DELETE FROM users');
      await pool.end();
    }
  });

  test('Public landing page renders branding, CTAs, and has no uncaught errors', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Find better stores\. Share honest ratings\./i }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Create Your Account/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Sign In/i }).first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('Scenario 2: System Administrator creates store and store owner, filters/sorts, and views details', async ({
    page,
  }) => {
    test.skip(!runLive, 'Set E2E_RUN_LIVE=1 with TEST_DATABASE_URL to run live E2E flows');

    await page.goto('/login');
    await page.locator('#login-email').fill(E2E_ADMIN_EMAIL);
    await page.locator('#login-password').fill(E2E_ADMIN_PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText('Total Users')).toBeVisible();
    await expect(page.getByText('Total Stores')).toBeVisible();
    await expect(page.getByText('Total Submitted Ratings')).toBeVisible();

    // Create a Store
    await page.getByRole('link', { name: /Add Store/i }).first().click();
    await expect(page).toHaveURL(/\/admin\/stores\/new/);
    await page.locator('#store-name').fill('Harborview Fresh Market & Bakery');
    await page.locator('#store-email').fill('harborview@stores.test');
    await page.locator('#store-address').fill('42 Pier Avenue, Waterfront District');
    await page.getByRole('button', { name: /Create Store/i }).click();

    await expect(page).toHaveURL(/\/admin\/stores\/[0-9a-f-]+/);
    await expect(
      page.getByRole('heading', { name: 'Harborview Fresh Market & Bakery' }),
    ).toBeVisible();

    // Create a Store Owner and assign Harborview store
    await page.getByRole('link', { name: /Create Store Owner/i }).click();
    await expect(page).toHaveURL(/\/admin\/users\/new/);
    await page.locator('#user-name').fill('Harborview Store Owner Account');
    await page.locator('#user-email').fill('harbor.owner@ratenest.test');
    await page.locator('#user-password').fill('OwnerPass!2026');
    await page.locator('#user-address').fill('42 Pier Avenue, Office 2');
    await page.locator('#user-role').selectOption('STORE_OWNER');
    await page.locator('#user-store').selectOption({ index: 1 });
    await page.getByRole('button', { name: /Create User/i }).click();

    await expect(page).toHaveURL(/\/admin\/users\/[0-9a-f-]+/);
    await expect(page.getByText('Associated Store')).toBeVisible();
    await expect(page.getByText('Harborview Fresh Market & Bakery')).toBeVisible();

    // Verify Stores list & filtering
    await page.getByRole('link', { name: /^Stores$/i }).click();
    await expect(page).toHaveURL(/\/admin\/stores/);
    await page.locator('#filter-store-name').fill('Harborview');
    await expect(page.getByText('Harborview Fresh Market & Bakery')).toBeVisible();

    // Logout
    await page.getByRole('button', { name: /Logout/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('Scenario 1: Normal User registers, logs in, submits & modifies rating, changes password, and logs out', async ({
    page,
  }) => {
    test.skip(!runLive, 'Set E2E_RUN_LIVE=1 with TEST_DATABASE_URL to run live E2E flows');

    const userEmail = 'e2e.shopper@ratenest.test';
    await page.goto('/register');
    await page.locator('#register-name').fill('E2E Normal Shopper Account');
    await page.locator('#register-email').fill(userEmail);
    await page.locator('#register-address').fill('88 Elmwood Street, Apt 4B');
    await page.locator('#register-password').fill('ShopperPass!26');
    await page.locator('#register-confirm-password').fill('ShopperPass!26');
    await page.getByRole('button', { name: /Create Account/i }).click();

    await expect(page).toHaveURL(/\/login/);
    await page.locator('#login-email').fill(userEmail);
    await page.locator('#login-password').fill('ShopperPass!26');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/stores/);
    await expect(
      page.getByText('Harborview Fresh Market & Bakery').first(),
    ).toBeVisible();

    // Submit Rating (4 stars)
    await page.getByRole('button', { name: /Submit Rating/i }).first().click();
    await page.getByRole('radio', { name: 'Rate 4 out of 5 stars' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Submit Rating$/i }).click();
    await expect(page.getByText('4/5').first()).toBeVisible();

    // Modify Rating (5 stars)
    await page.getByRole('button', { name: /Modify Rating/i }).first().click();
    await page.getByRole('radio', { name: 'Rate 5 out of 5 stars' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Update Rating/i }).click();
    await expect(page.getByText('5/5').first()).toBeVisible();

    // Change Password
    await page.getByRole('link', { name: /Change Password/i }).click();
    await expect(page).toHaveURL(/\/account\/password/);
    await page.locator('#current-password').fill('ShopperPass!26');
    await page.locator('#new-password').fill('NewShopper!2026');
    await page.locator('#confirm-new-password').fill('NewShopper!2026');
    await page.getByRole('button', { name: /Update Password/i }).click();
    await expect(page.getByText(/Password updated successfully/i)).toBeVisible();

    // Logout
    await page.getByRole('button', { name: /Logout/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('Scenario 3: Store Owner views dashboard & rating submissions, and verifies mobile layout', async ({
    page,
  }) => {
    test.skip(!runLive, 'Set E2E_RUN_LIVE=1 with TEST_DATABASE_URL to run live E2E flows');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/login');
    await page.locator('#login-email').fill('harbor.owner@ratenest.test');
    await page.locator('#login-password').fill('OwnerPass!2026');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/owner\/dashboard/);
    await expect(page.getByText('Harborview Fresh Market & Bakery').first()).toBeVisible();
    await expect(page.getByText('5.0')).toBeVisible();

    // Verify no horizontal overflow on mobile
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);

    // Navigate to Rating Submissions
    await page.getByRole('link', { name: /View Rating Submissions/i }).click();
    await expect(page).toHaveURL(/\/owner\/ratings/);
    await expect(page.getByText('e2e.shopper@ratenest.test')).toBeVisible();
  });
});
