-- AlterTable
ALTER TABLE "Mission" ADD COLUMN "requiresProof" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "MemberMission" ADD COLUMN "proofUrl" TEXT;
ALTER TABLE "MemberMission" ADD COLUMN "proofNote" TEXT;
ALTER TABLE "MemberMission" ADD COLUMN "proofStatus" TEXT;
ALTER TABLE "MemberMission" ADD COLUMN "reviewedBy" TEXT;
ALTER TABLE "MemberMission" ADD COLUMN "reviewedAt" TIMESTAMP(3);
ALTER TABLE "MemberMission" ADD COLUMN "reviewNote" TEXT;
