import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../server/src/generated/prisma/client.js';

dotenv.config();

const testDbUrl = process.env.TEST_DATABASE_URL;
const runLive = Boolean(process.env.E2E_RUN_LIVE && testDbUrl);

const E2E_ADMIN_EMAIL = 'e2e.admin@ratenest.test';
const E2E_ADMIN_PASS = 'AdminPass!2026';

test.describe('RateNest End-to-End User Journeys (All 3 Roles)', () => {
  let pool: Pool | null = null;
  let prisma: PrismaClient | null = null;

  test.beforeAll(async () => {
    if (!runLive || !testDbUrl) return;
    pool = new Pool({ connectionString: testDbUrl });
    prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

    await prisma.rating.deleteMany();
    await prisma.store.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash(E2E_ADMIN_PASS, 10);
    await prisma.user.create({
      data: {
        name: 'E2E System Administrator Account',
        email: E2E_ADMIN_EMAIL,
        passwordHash,
        address: '100 E2E Plaza, Suite 1',
        role: 'SYSTEM_ADMIN',
      },
    });
  });

  test.afterAll(async () => {
    if (prisma) {
      await prisma.rating.deleteMany();
      await prisma.store.deleteMany();
      await prisma.user.deleteMany();
      await prisma.$disconnect();
    }
    if (pool) {
      await pool.end();
    }
  });

  test('Public landing page renders branding, CTAs, and has no console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Find better stores\. Share honest ratings\./i }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Create Your Account/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Sign In/i }).first()).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test('Scenario 2: System Administrator creates store, normal user, and store owner, filters/sorts, and views details', async ({
    page,
  }) => {
    test.skip(!runLive, 'Set E2E_RUN_LIVE=1 with TEST_DATABASE_URL to run live E2E flows');

    await page.goto('/login');
    await page.getByLabel(/Email Address/i).fill(E2E_ADMIN_EMAIL);
    await page.getByLabel(/Password/i).fill(E2E_ADMIN_PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText('Total Users')).toBeVisible();
    await expect(page.getByText('Total Stores')).toBeVisible();
    await expect(page.getByText('Total Submitted Ratings')).toBeVisible();

    // Create a Store
    await page.getByRole('link', { name: /Add Store/i }).first().click();
    await expect(page).toHaveURL(/\/admin\/stores\/new/);
    await page.getByLabel(/Store Name/i).fill('Harborview Fresh Market & Bakery');
    await page.getByLabel(/Store Email/i).fill('harborview@stores.test');
    await page.getByLabel(/Address/i).fill('42 Pier Avenue, Waterfront District');
    await page.getByRole('button', { name: /Create Store/i }).click();

    await expect(page).toHaveURL(/\/admin\/stores\/[0-9a-f-]+/);
    await expect(page.getByText('Harborview Fresh Market & Bakery')).toBeVisible();

    // Create a Store Owner and assign Harborview store
    await page.getByRole('link', { name: /Create Store Owner/i }).click();
    await expect(page).toHaveURL(/\/admin\/users\/new/);
    await page.getByLabel(/Full Name/i).fill('Harborview Store Owner Account');
    await page.getByLabel(/Email Address/i).fill('harbor.owner@ratenest.test');
    await page.getByLabel(/^Password/i).fill('OwnerPass!2026');
    await page.getByLabel(/Address/i).fill('42 Pier Avenue, Office 2');
    await page.getByLabel(/^Role/i).selectOption('STORE_OWNER');
    await page.getByLabel(/Assigned Store/i).selectOption({ index: 1 });
    await page.getByRole('button', { name: /Create User/i }).click();

    await expect(page).toHaveURL(/\/admin\/users\/[0-9a-f-]+/);
    await expect(page.getByText('Associated Store')).toBeVisible();
    await expect(page.getByText('Harborview Fresh Market & Bakery')).toBeVisible();

    // Verify Stores list & sorting/filtering
    await page.getByRole('link', { name: /^Stores$/i }).click();
    await expect(page).toHaveURL(/\/admin\/stores/);
    await page.getByLabel(/Search by Name/i).fill('Harborview');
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
    await page.getByLabel(/Full Name/i).fill('E2E Normal Shopper Account');
    await page.getByLabel(/Email Address/i).fill(userEmail);
    await page.getByLabel(/Address/i).fill('88 Elmwood Street, Apt 4B');
    await page.getByLabel(/^Password/i).fill('ShopperPass!26');
    await page.getByLabel(/Confirm Password/i).fill('ShopperPass!26');
    await page.getByRole('button', { name: /Create Account/i }).click();

    await expect(page).toHaveURL(/\/login/);
    await page.getByLabel(/Email Address/i).fill(userEmail);
    await page.getByLabel(/Password/i).fill('ShopperPass!26');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/stores/);
    await expect(page.getByText('Harborview Fresh Market & Bakery')).toBeVisible();

    // Submit Rating (4 stars)
    await page.getByRole('button', { name: /Submit Rating/i }).first().click();
    await page.getByRole('radio', { name: 'Rate 4 out of 5 stars' }).click();
    await page.getByRole('button', { name: /^Submit Rating$/i }).click();
    await expect(page.getByText('4/5')).toBeVisible();

    // Modify Rating (5 stars)
    await page.getByRole('button', { name: /Modify Rating/i }).first().click();
    await page.getByRole('radio', { name: 'Rate 5 out of 5 stars' }).click();
    await page.getByRole('button', { name: /Update Rating/i }).click();
    await expect(page.getByText('5/5')).toBeVisible();

    // Change Password
    await page.getByRole('link', { name: /Change Password/i }).click();
    await expect(page).toHaveURL(/\/account\/password/);
    await page.getByLabel(/Current Password/i).fill('ShopperPass!26');
    await page.getByLabel(/^New Password/i).fill('NewShopper!2026');
    await page.getByLabel(/Confirm New Password/i).fill('NewShopper!2026');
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
    await page.getByLabel(/Email Address/i).fill('harbor.owner@ratenest.test');
    await page.getByLabel(/Password/i).fill('OwnerPass!2026');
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
