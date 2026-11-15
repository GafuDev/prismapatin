-- AlterTable
ALTER TABLE "MemberMission" ALTER COLUMN "completedAt" DROP NOT NULL;
ALTER TABLE "MemberMission" ALTER COLUMN "completedAt" DROP DEFAULT;
ALTER TABLE "MemberMission" ADD COLUMN "startedAt" TIMESTAMP(3);
ALTER TABLE "MemberMission" ADD COLUMN "finishedAt" TIMESTAMP(3);
ALTER TABLE "MemberMission" ADD COLUMN "totalSeconds" INTEGER;
ALTER TABLE "MemberMission" ADD COLUMN "seriesCompleted" JSONB;
