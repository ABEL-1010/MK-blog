import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { assignUniqueName } from '../src/common/username/generate-name';

/**
 * Make `User.name` safe to mark @unique.
 *
 * The unique index on `name` will fail to create if two users share a name (or
 * a name is empty). New sign-ups already get a unique Reddit-style handle from
 * the auth hook, but pre-existing rows might collide. This script reassigns a
 * fresh unique name to any user whose current name is empty or a duplicate,
 * keeping the first occurrence of each name untouched.
 *
 * Run BEFORE the migration, with the database up:
 *   npx tsx prisma/backfill-unique-names.ts
 */

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required to backfill names.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function nameExists(candidate: string): Promise<boolean> {
  const existing = await prisma.user.findFirst({
    where: { name: candidate },
    select: { id: true },
  });
  return existing !== null;
}

async function main() {
  // Oldest first, so the earliest holder of a given name keeps it.
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { createdAt: 'asc' },
  });

  const seen = new Set<string>();
  let reassigned = 0;

  for (const user of users) {
    const current = user.name?.trim() ?? '';
    const isDuplicate = current !== '' && seen.has(current);

    if (current !== '' && !isDuplicate) {
      seen.add(current);
      continue;
    }

    // Empty or duplicate → assign a fresh unique name.
    const name = await assignUniqueName(nameExists);
    await prisma.user.update({ where: { id: user.id }, data: { name } });
    seen.add(name);
    reassigned++;
    console.log(
      `Reassigned ${user.email}: "${current || '(empty)'}" -> "${name}"`,
    );
  }

  console.log(
    `\nDone. ${reassigned} of ${users.length} user(s) reassigned. Names are now unique.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect());
