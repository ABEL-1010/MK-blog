-- AlterTable
ALTER TABLE "article" ADD COLUMN     "editorial" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "article_editorial_idx" ON "article"("editorial");
