import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
process.env.NODE_ENV = 'test';

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { createApp } from '../../src/app.js';
import { prisma, pool } from '../../src/lib/prisma.js';

const hasTestDb = Boolean(process.env.TEST_DATABASE_URL);

describe.skipIf(!hasTestDb)('RateNest Backend Integration Tests (Isolated Test DB)', () => {
  const app = createApp();
  let adminCookie: string[] = [];
  let userCookie: string[] = [];
  let ownerCookie: string[] = [];
  let otherOwnerCookie: string[] = [];

  let createdStoreId = '';
  let secondStoreId = '';
  let normalUserId = '';

  const adminEmail = 'sysadmin.integration@ratenest.test';
  const adminPassword = 'AdminPass!2026';

  beforeAll(async () => {
    // Clean isolated test database tables
    await prisma.rating.deleteMany();
    await prisma.store.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        name: 'System Administrator Test Account',
        email: adminEmail,
        passwordHash,
        address: '100 Admin Plaza',
        role: 'SYSTEM_ADMIN',
      },
    });
  });

  afterAll(async () => {
    await prisma.rating.deleteMany();
    await prisma.store.deleteMany();
    await prisma.user.deleteMany();
    await pool.end();
  });

  it('1-3. Registers normal user (including 2-60 char names like "Sujal Sunil Kadam") and ignores role tampering', async () => {
    const shortValid = await request(app).post('/api/auth/register').send({
      name: 'Sujal Sunil Kadam',
      email: 'sujal.kadam.reg@ratenest.test',
      address: '100 Main Street',
      password: 'UserPass!2026',
    });
    expect(shortValid.status).toBe(201);
    expect(shortValid.body.user.name).toBe('Sujal Sunil Kadam');
    expect(shortValid.body.user.role).toBe('NORMAL_USER');

    const oneCharRejected = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'too.short@ratenest.test',
      address: '100 Main Street',
      password: 'UserPass!2026',
    });
    expect(oneCharRejected.status).toBe(400);

    const whitespaceRejected = await request(app).post('/api/auth/register').send({
      name: '     ',
      email: 'ws@ratenest.test',
      address: '100 Main Street',
      password: 'UserPass!2026',
    });
    expect(whitespaceRejected.status).toBe(400);

    const res1 = await request(app).post('/api/auth/register').send({
      name: 'Normal User Integration Test',
      email: 'normal.user@ratenest.test',
      address: '101 Maple Street',
      password: 'UserPass!2026',
      role: 'SYSTEM_ADMIN',
    });
    expect(res1.status).toBe(201);
    expect(res1.body.user.role).toBe('NORMAL_USER');
    normalUserId = res1.body.user.id;

    const res2 = await request(app).post('/api/auth/register').send({
      name: 'Second User Integration Test',
      email: 'tamper.owner@ratenest.test',
      address: '102 Maple Street',
      password: 'UserPass!2026',
      role: 'STORE_OWNER',
    });
    expect(res2.status).toBe(201);
    expect(res2.body.user.role).toBe('NORMAL_USER');
  });

  it('4-5. Rejects invalid login and logs in valid users with session cookies', async () => {
    const bad = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: 'WrongPassword!',
    });
    expect(bad.status).toBe(401);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: adminPassword,
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('SYSTEM_ADMIN');
    adminCookie = adminLogin.headers['set-cookie'] as unknown as string[];

    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'normal.user@ratenest.test',
      password: 'UserPass!2026',
    });
    expect(userLogin.status).toBe(200);
    userCookie = userLogin.headers['set-cookie'] as unknown as string[];
  });

  it('23. Denies normal user access to admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Cookie', userCookie);
    expect(res.status).toBe(403);
  });

  it('8-12. Admin creates stores, users, store owners, and prevents duplicate owner assignment', async () => {
    const store1 = await request(app)
      .post('/api/admin/stores')
      .set('Cookie', adminCookie)
      .send({
        name: 'Alpha Neighbourhood Grocery Store',
        email: 'alpha@stores.test',
        address: '10 Market Street, Downtown',
      });
    expect(store1.status).toBe(201);
    createdStoreId = store1.body.store.id;

    const store2 = await request(app)
      .post('/api/admin/stores')
      .set('Cookie', adminCookie)
      .send({
        name: 'Beta Artisanal Coffee Roasters',
        email: 'beta@stores.test',
        address: '20 River Road, Midtown',
      });
    expect(store2.status).toBe(201);
    secondStoreId = store2.body.store.id;

    const newNormal = await request(app)
      .post('/api/admin/users')
      .set('Cookie', adminCookie)
      .send({
        name: 'Admin Created Normal User 1',
        email: 'created.normal@ratenest.test',
        password: 'UserPass!2026',
        address: '300 Oak Lane',
        role: 'NORMAL_USER',
      });
    expect(newNormal.status).toBe(201);

    const newAdmin = await request(app)
      .post('/api/admin/users')
      .set('Cookie', adminCookie)
      .send({
        name: 'Admin Created Secondary Admin',
        email: 'created.admin@ratenest.test',
        password: 'AdminPass!2026',
        address: '301 Oak Lane',
        role: 'SYSTEM_ADMIN',
      });
    expect(newAdmin.status).toBe(201);

    const owner1 = await request(app)
      .post('/api/admin/users')
      .set('Cookie', adminCookie)
      .send({
        name: 'Primary Store Owner Account 1',
        email: 'owner1@ratenest.test',
        password: 'OwnerPass!2026',
        address: '10 Market Street',
        role: 'STORE_OWNER',
        storeId: createdStoreId,
      });
    expect(owner1.status).toBe(201);

    // Duplicate owner assignment to same store must fail with 409
    const dupOwner = await request(app)
      .post('/api/admin/users')
      .set('Cookie', adminCookie)
      .send({
        name: 'Duplicate Store Owner Attempt',
        email: 'owner.dup@ratenest.test',
        password: 'OwnerPass!2026',
        address: '10 Market Street',
        role: 'STORE_OWNER',
        storeId: createdStoreId,
      });
    expect(dupOwner.status).toBe(409);

    const owner2 = await request(app)
      .post('/api/admin/users')
      .set('Cookie', adminCookie)
      .send({
        name: 'Secondary Store Owner Account 2',
        email: 'owner2@ratenest.test',
        password: 'OwnerPass!2026',
        address: '20 River Road',
        role: 'STORE_OWNER',
        storeId: secondStoreId,
      });
    expect(owner2.status).toBe(201);
  });

  it('13-16. Supports store search, admin filtering, sorting, and pagination', async () => {
    const searchRes = await request(app)
      .get('/api/stores?search=River')
      .set('Cookie', userCookie);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.items.length).toBe(1);
    expect(searchRes.body.items[0].name).toContain('Beta');

    const adminFilter = await request(app)
      .get('/api/admin/users?role=STORE_OWNER&sortBy=name&sortOrder=asc&page=1&limit=1')
      .set('Cookie', adminCookie);
    expect(adminFilter.status).toBe(200);
    expect(adminFilter.body.items.length).toBe(1);
    expect(adminFilter.body.total).toBe(2);
    expect(adminFilter.body.totalPages).toBe(2);
  });

  it('17-20. Submits, modifies, prevents duplicate ratings, and computes accurate average', async () => {
    const r1 = await request(app)
      .put(`/api/stores/${createdStoreId}/my-rating`)
      .set('Cookie', userCookie)
      .send({ score: 4 });
    expect(r1.status).toBe(200);
    expect(r1.body.storeStats.averageRating).toBe(4);
    expect(r1.body.storeStats.ratingCount).toBe(1);

    // Modify existing rating -> no duplicate record created
    const r2 = await request(app)
      .put(`/api/stores/${createdStoreId}/my-rating`)
      .set('Cookie', userCookie)
      .send({ score: 5 });
    expect(r2.status).toBe(200);
    expect(r2.body.storeStats.averageRating).toBe(5);
    expect(r2.body.storeStats.ratingCount).toBe(1);

    const countInDb = await prisma.rating.count({
      where: { userId: normalUserId, storeId: createdStoreId },
    });
    expect(countInDb).toBe(1);
  });

  it('21-22, 24. Store owner sees only their own store ratings and is denied admin routes', async () => {
    const loginOwner1 = await request(app).post('/api/auth/login').send({
      email: 'owner1@ratenest.test',
      password: 'OwnerPass!2026',
    });
    ownerCookie = loginOwner1.headers['set-cookie'] as unknown as string[];

    const loginOwner2 = await request(app).post('/api/auth/login').send({
      email: 'owner2@ratenest.test',
      password: 'OwnerPass!2026',
    });
    otherOwnerCookie = loginOwner2.headers['set-cookie'] as unknown as string[];

    const dash1 = await request(app).get('/api/owner/dashboard').set('Cookie', ownerCookie);
    expect(dash1.status).toBe(200);
    expect(dash1.body.store.averageRating).toBe(5);
    expect(dash1.body.store.totalRatings).toBe(1);

    const ratings2 = await request(app).get('/api/owner/ratings').set('Cookie', otherOwnerCookie);
    expect(ratings2.status).toBe(200);
    expect(ratings2.body.items.length).toBe(0);

    const adminDenied = await request(app)
      .get('/api/admin/users')
      .set('Cookie', ownerCookie);
    expect(adminDenied.status).toBe(403);
  });

  it('25. Admin dashboard returns accurate live counts', async () => {
    const dash = await request(app).get('/api/admin/dashboard').set('Cookie', adminCookie);
    expect(dash.status).toBe(200);
    expect(dash.body.totalStores).toBe(2);
    expect(dash.body.totalRatings).toBe(1);
    expect(dash.body.totalUsers).toBe(8);
  });

  it('6-7. Changes password and logs out', async () => {
    const pwRes = await request(app)
      .patch('/api/auth/password')
      .set('Cookie', userCookie)
      .send({
        currentPassword: 'UserPass!2026',
        newPassword: 'NewUserPass!26',
      });
    expect(pwRes.status).toBe(200);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', userCookie);
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await request(app)
      .get('/api/auth/me')
      .set('Cookie', userCookie);
    expect(meAfterLogout.status).toBe(401);
  });
});
