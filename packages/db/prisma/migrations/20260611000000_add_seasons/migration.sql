CREATE TYPE "SeasonRewardType" AS ENUM ('BADGE', 'FRAME', 'TITLE');

CREATE TABLE "Season" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Season_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SeasonReward" (
    "id" TEXT NOT NULL,
    "seasonId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "SeasonRewardType" NOT NULL,
    "requiredXp" INTEGER NOT NULL,
    CONSTRAINT "SeasonReward_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MemberSeason" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "seasonId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MemberSeason_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Season_tenantId_name_key" ON "Season"("tenantId", "name");
CREATE INDEX "Season_tenantId_startsAt_endsAt_idx" ON "Season"("tenantId", "startsAt", "endsAt");
CREATE UNIQUE INDEX "SeasonReward_seasonId_name_key" ON "SeasonReward"("seasonId", "name");
CREATE INDEX "SeasonReward_seasonId_requiredXp_idx" ON "SeasonReward"("seasonId", "requiredXp");
CREATE UNIQUE INDEX "MemberSeason_memberId_seasonId_key" ON "MemberSeason"("memberId", "seasonId");
CREATE INDEX "MemberSeason_memberId_idx" ON "MemberSeason"("memberId");

ALTER TABLE "Season" ADD CONSTRAINT "Season_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeasonReward" ADD CONSTRAINT "SeasonReward_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "Season"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MemberSeason" ADD CONSTRAINT "MemberSeason_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MemberSeason" ADD CONSTRAINT "MemberSeason_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "Season"("id") ON DELETE CASCADE ON UPDATE CASCADE;
