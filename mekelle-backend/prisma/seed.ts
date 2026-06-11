import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { createAuth } from '../src/auth/auth';

/**
 * Seeds sign-in-able users via Better Auth (so passwords are hashed correctly
 * and the matching `account` row is created), then sets each user's role.
 * Run with: npm run db:seed   (requires the database to be up).
 */

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed the database.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });
const auth = createAuth(prisma);

const SEED_PASSWORD = process.env.SEED_PASSWORD ?? 'ChangeMe123!';

const SEED_USERS = [
  { email: 'admin@mekelle.local', name: 'Mekelle Admin', role: 'ADMIN' },
  { email: 'writer@mekelle.local', name: 'Mekelle Writer', role: 'WRITER' },
  { email: 'reader@mekelle.local', name: 'Mekelle Reader', role: 'PUBLIC' },
] as const;

async function ensureUser(input: { email: string; name: string; role: string }) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { name: input.name, role: input.role, emailVerified: true },
    });
    console.log(`exists:  ${email} (${input.role})`);
    return;
  }

  // signUpEmail creates the user + credential account with a correct hash.
  const result = await auth.api.signUpEmail({
    body: { email, password: SEED_PASSWORD, name: input.name },
  });

  // The role isn't part of email signup, so set it (and verify the email) after.
  await prisma.user.update({
    where: { id: result.user.id },
    data: { role: input.role, emailVerified: true },
  });
  console.log(`created: ${email} (${input.role})`);
}

async function main() {
  for (const user of SEED_USERS) {
    await ensureUser(user);
  }

  // A starter category + tag so article creation can be tested immediately.
  await prisma.category.upsert({
    where: { slug: 'film' },
    update: {},
    create: { name: 'Film', slug: 'film', description: 'Reviews and essays about cinema.' },
  });
  await prisma.tag.upsert({
    where: { slug: 'editors-pick' },
    update: {},
    create: { name: "Editor's Pick", slug: 'editors-pick' },
  });

  console.log('\nSeed complete. Sign in with any of:');
  for (const user of SEED_USERS) {
    console.log(`  ${user.email}  /  ${SEED_PASSWORD}   (${user.role})`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
