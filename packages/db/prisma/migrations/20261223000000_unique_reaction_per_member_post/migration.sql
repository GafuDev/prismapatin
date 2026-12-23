-- Deduplicar reacciones históricas por (postId, memberId) conservando la más reciente
DELETE FROM "Reaction" a
USING "Reaction" b
WHERE a."postId" = b."postId"
  AND a."memberId" = b."memberId"
  AND (a."createdAt" < b."createdAt" OR (a."createdAt" = b."createdAt" AND a."id" < b."id"));

-- DropIndex
DROP INDEX "Reaction_postId_memberId_type_key";

-- CreateIndex
CREATE UNIQUE INDEX "Reaction_postId_memberId_key" ON "Reaction"("postId", "memberId");
