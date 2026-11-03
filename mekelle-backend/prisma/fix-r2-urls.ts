import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

/**
 * Repair image links saved with R2's private S3 endpoint.
 *
 * Before CLOUDFLARE_R2_PUBLIC_BASE_URL was corrected, uploads were saved as
 *   https://<account>.r2.cloudflarestorage.com/images/...
 * which browsers cannot open (it needs signed requests). The objects
 * themselves are fine, so this script only swaps that prefix for the public
 * base URL, keeping the object key:
 *   https://pub-....r2.dev/images/...
 *
 * Covers article and review/event covers, images inside article bodies, and
 * profile pictures. Dry run by default; pass --apply to write.
 *
 *   npx tsx prisma/fix-r2-urls.ts           # preview
 *   npx tsx prisma/fix-r2-urls.ts --apply   # write
 */

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required to fix R2 URLs.');
}
const publicBase = process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL?.replace(
  /\/+$/,
  '',
);
if (!publicBase || publicBase.includes('r2.cloudflarestorage.com')) {
  throw new Error(
    'CLOUDFLARE_R2_PUBLIC_BASE_URL must be set to the public r2.dev URL or a custom domain.',
  );
}

const apply = process.argv.includes('--apply');
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

// Matches the private endpoint origin; the path (object key) after it is kept.
const PRIVATE_ORIGIN = /https:\/\/[a-z0-9]+\.r2\.cloudflarestorage\.com/gi;
const MARKER = 'r2.cloudflarestorage.com';

function fix(value: string): string {
  return value.replace(PRIVATE_ORIGIN, publicBase!);
}

async function main() {
  const changes: {
    table: string;
    id: string;
    field: string;
    before: string;
    after: string;
  }[] = [];
  const record = (
    table: string,
    id: string,
    field: string,
    before: string | null,
  ) => {
    if (!before?.includes(MARKER)) return;
    const after = fix(before);
    if (after !== before) changes.push({ table, id, field, before, after });
  };

  const contains = { contains: MARKER };
  const [articles, reviews, events, users] = await Promise.all([
    prisma.article.findMany({
      where: { OR: [{ coverImage: contains }, { content: contains }] },
      select: { id: true, coverImage: true, content: true },
    }),
    prisma.review.findMany({
      where: { OR: [{ coverImage: contains }, { content: contains }] },
      select: { id: true, coverImage: true, content: true },
    }),
    prisma.event.findMany({
      where: { coverImage: contains },
      select: { id: true, coverImage: true },
    }),
    prisma.user.findMany({
      where: { image: contains },
      select: { id: true, image: true },
    }),
  ]);

  for (const a of articles) {
    record('article', a.id, 'coverImage', a.coverImage);
    record('article', a.id, 'content', a.content);
  }
  for (const r of reviews) {
    record('review', r.id, 'coverImage', r.coverImage);
    record('review', r.id, 'content', r.content);
  }
  for (const e of events) record('event', e.id, 'coverImage', e.coverImage);
  for (const u of users) record('user', u.id, 'image', u.image);

  if (changes.length === 0) {
    console.log('No private R2 links found. Nothing to do.');
    return;
  }

  for (const c of changes) {
    const show = (s: string) =>
      c.field === 'content' ? `${s.length} chars of HTML` : s;
    console.log(
      `${c.table}.${c.field} ${c.id}\n  from ${show(c.before)}\n  to   ${show(c.after)}`,
    );
  }

  if (!apply) {
    console.log(
      `\n${changes.length} value(s) would change. Re-run with --apply to write.`,
    );
    return;
  }

  await prisma.$transaction(
    changes.map((c) => {
      const data = { [c.field]: c.after };
      switch (c.table) {
        case 'article':
          return prisma.article.update({ where: { id: c.id }, data });
        case 'review':
          return prisma.review.update({ where: { id: c.id }, data });
        case 'event':
          return prisma.event.update({ where: { id: c.id }, data });
        default:
          return prisma.user.update({ where: { id: c.id }, data });
      }
    }),
  );
  console.log(`\nUpdated ${changes.length} value(s).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
