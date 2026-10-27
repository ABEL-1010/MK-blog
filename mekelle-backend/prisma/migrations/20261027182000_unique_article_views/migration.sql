-- Keep the pre-deduplication aggregate for audit purposes, then start the
-- verified unique-view counter at zero. Historical counts cannot be deduped
-- because the prior system did not store reader identities or timestamps.
ALTER TABLE "article"
ADD COLUMN "legacyViewCount" INTEGER NOT NULL DEFAULT 0;

UPDATE "article"
SET "legacyViewCount" = "viewCount",
    "viewCount" = 0;

CREATE TABLE "article_view" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "viewerKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "article_view_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "article_view_articleId_viewerKey_key"
ON "article_view"("articleId", "viewerKey");

CREATE INDEX "article_view_articleId_createdAt_idx"
ON "article_view"("articleId", "createdAt");

CREATE INDEX "article_view_createdAt_idx"
ON "article_view"("createdAt");

ALTER TABLE "article_view"
ADD CONSTRAINT "article_view_articleId_fkey"
FOREIGN KEY ("articleId") REFERENCES "article"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
