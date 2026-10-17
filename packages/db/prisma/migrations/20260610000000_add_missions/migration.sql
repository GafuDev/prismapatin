CREATE TYPE "MissionType" AS ENUM ('DAILY', 'WEEKLY', 'SPECIAL');

CREATE TABLE "Mission" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "MissionType" NOT NULL,
    "xpReward" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Mission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MemberMission" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "periodKey" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MemberMission_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Mission_tenantId_name_key" ON "Mission"("tenantId", "name");
CREATE INDEX "Mission_tenantId_type_isActive_idx" ON "Mission"("tenantId", "type", "isActive");
CREATE UNIQUE INDEX "MemberMission_memberId_missionId_periodKey_key" ON "MemberMission"("memberId", "missionId", "periodKey");
CREATE INDEX "MemberMission_memberId_idx" ON "MemberMission"("memberId");

ALTER TABLE "Mission" ADD CONSTRAINT "Mission_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MemberMission" ADD CONSTRAINT "MemberMission_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MemberMission" ADD CONSTRAINT "MemberMission_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
