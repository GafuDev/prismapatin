-- AlterTable
ALTER TABLE "Post" ADD COLUMN "slug" TEXT;
ALTER TABLE "Post" ADD COLUMN "excerpt" TEXT;
ALTER TABLE "Post" ADD COLUMN "coverColor" TEXT;
ALTER TABLE "Post" ADD COLUMN "publishedAt" TIMESTAMP(3);

-- Backfill slugs
UPDATE "Post" SET slug = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || SUBSTRING(id, 1, 6) WHERE slug = '' OR slug IS NULL;

-- Make slug NOT NULL and add unique constraints
ALTER TABLE "Post" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Post_slug_key" ON "Post"("slug");
CREATE UNIQUE INDEX "Post_tenantId_slug_key" ON "Post"("tenantId", "slug");
CREATE INDEX "Post_tenantId_publishedAt_idx" ON "Post"("tenantId", "publishedAt");
