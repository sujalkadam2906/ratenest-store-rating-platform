import readline from 'node:readline';
import { Writable } from 'node:stream';
import bcrypt from 'bcrypt';
import { prisma, pool } from '../lib/prisma.js';
import {
  addressSchema,
  emailSchema,
  nameSchema,
  passwordSchema,
} from '../lib/validation.js';

function promptText(rl: readline.Interface, question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer));
  });
}

function promptSecret(question: string): Promise<string> {
  return new Promise((resolve) => {
    let muted = false;
    const mutableStdout = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) {
          process.stdout.write(chunk, encoding);
        }
        callback();
      },
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: mutableStdout,
      terminal: true,
    });

    process.stdout.write(question);
    muted = true;
    rl.question('', (answer) => {
      muted = false;
      process.stdout.write('\n');
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    console.log('\n=== RateNest: Create Initial System Administrator ===\n');

    const rawName = await promptText(rl, 'Full Name (20-60 characters): ');
    const name = nameSchema.parse(rawName);

    const rawEmail = await promptText(rl, 'Email Address: ');
    const email = emailSchema.parse(rawEmail);

    const rawAddress = await promptText(rl, 'Address (max 400 characters): ');
    const address = addressSchema.parse(rawAddress);

    rl.close();

    const rawPassword = await promptSecret(
      'Password (8-16 chars, 1 uppercase, 1 special char): ',
    );
    const password = passwordSchema.parse(rawPassword);

    const confirmPassword = await promptSecret('Confirm Password: ');
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      throw new Error(`A user with email ${email} already exists`);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await prisma.user.create({
      data: {
        name,
        email,
        address,
        passwordHash,
        role: 'SYSTEM_ADMIN',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log('\nSystem Administrator created successfully:');
    console.log(`  ID:    ${admin.id}`);
    console.log(`  Name:  ${admin.name}`);
    console.log(`  Email: ${admin.email}`);
    console.log(`  Role:  ${admin.role}\n`);
  } catch (err) {
    console.error('\nFailed to create administrator:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();
