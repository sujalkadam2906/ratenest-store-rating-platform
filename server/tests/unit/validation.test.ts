import { describe, it, expect } from 'vitest';
import {
  addressSchema,
  createUserSchema,
  emailSchema,
  nameSchema,
  passwordSchema,
  ratingScoreSchema,
} from '../../src/lib/validation.js';

describe('Assignment Validation Rules', () => {
  describe('nameSchema (2-60 chars)', () => {
    it('accepts "Sujal Sunil Kadam" and valid short names', () => {
      expect(nameSchema.safeParse('Sujal Sunil Kadam').success).toBe(true);
      expect(nameSchema.safeParse('Li').success).toBe(true);
      expect(nameSchema.safeParse('Ana').success).toBe(true);
    });

    it('preserves spaces, hyphens, apostrophes, and international characters', () => {
      expect(nameSchema.safeParse("Jean-Luc O'Connor").success).toBe(true);
      expect(nameSchema.safeParse('José María Álvarez').success).toBe(true);
    });

    it('accepts names up to 60 characters and trims whitespace', () => {
      const res = nameSchema.safeParse('   Sujal Sunil Kadam   ');
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data).toBe('Sujal Sunil Kadam');
      }
      expect(nameSchema.safeParse('B'.repeat(60)).success).toBe(true);
    });

    it('rejects empty, whitespace-only, 1-character, and >60-character names', () => {
      expect(nameSchema.safeParse('').success).toBe(false);
      expect(nameSchema.safeParse('     ').success).toBe(false);
      expect(nameSchema.safeParse('A').success).toBe(false);
      expect(nameSchema.safeParse(' A ').success).toBe(false);
      expect(nameSchema.safeParse('C'.repeat(61)).success).toBe(false);
    });
  });

  describe('emailSchema', () => {
    it('normalizes valid email to lowercase and trims whitespace', () => {
      const res = emailSchema.safeParse('  User.Name@Example.COM  ');
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data).toBe('user.name@example.com');
      }
    });

    it('rejects invalid email formats', () => {
      expect(emailSchema.safeParse('not-an-email').success).toBe(false);
    });
  });

  describe('addressSchema (max 400 chars)', () => {
    it('accepts addresses up to 400 characters', () => {
      expect(addressSchema.safeParse('123 Market Street, Suite 4').success).toBe(true);
      expect(addressSchema.safeParse('X'.repeat(400)).success).toBe(true);
    });

    it('rejects empty or >400 character addresses', () => {
      expect(addressSchema.safeParse('   ').success).toBe(false);
      expect(addressSchema.safeParse('X'.repeat(401)).success).toBe(false);
    });
  });

  describe('passwordSchema (8-16 chars, 1 uppercase, 1 special char)', () => {
    it('accepts valid password without requiring digits', () => {
      expect(passwordSchema.safeParse('Abcdefg!').success).toBe(true);
      expect(passwordSchema.safeParse('StrongPass@2026!').success).toBe(true);
    });

    it('rejects password shorter than 8 or longer than 16 chars', () => {
      expect(passwordSchema.safeParse('Abc!123').success).toBe(false);
      expect(passwordSchema.safeParse('Abcdefghijklmnop!').success).toBe(false);
    });

    it('rejects password without uppercase letter', () => {
      expect(passwordSchema.safeParse('lowercase!1').success).toBe(false);
    });

    it('rejects password without special character', () => {
      expect(passwordSchema.safeParse('Uppercase12').success).toBe(false);
    });
  });

  describe('ratingScoreSchema (integer 1-5)', () => {
    it('accepts integers 1 through 5', () => {
      for (const score of [1, 2, 3, 4, 5]) {
        expect(ratingScoreSchema.safeParse(score).success).toBe(true);
      }
    });

    it('rejects 0, 6, and non-integers', () => {
      expect(ratingScoreSchema.safeParse(0).success).toBe(false);
      expect(ratingScoreSchema.safeParse(6).success).toBe(false);
      expect(ratingScoreSchema.safeParse(3.5).success).toBe(false);
    });
  });

  describe('createUserSchema', () => {
    const base = {
      name: 'Valid User Full Name 123',
      email: 'owner@ratenest.test',
      password: 'Password!1',
      address: '100 Main Road',
    };

    it('requires storeId when role is STORE_OWNER', () => {
      const res = createUserSchema.safeParse({ ...base, role: 'STORE_OWNER' });
      expect(res.success).toBe(false);
    });

    it('does not require storeId for NORMAL_USER or SYSTEM_ADMIN', () => {
      expect(createUserSchema.safeParse({ ...base, role: 'NORMAL_USER' }).success).toBe(true);
      expect(createUserSchema.safeParse({ ...base, role: 'SYSTEM_ADMIN' }).success).toBe(true);
    });
  });
});
