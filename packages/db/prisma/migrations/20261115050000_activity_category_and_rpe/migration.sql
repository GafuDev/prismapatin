-- CreateEnum
CREATE TYPE "ActivityCategory" AS ENUM ('TRAINING', 'TECHNIQUE', 'OTHER');

-- AlterTable
ALTER TABLE "Mission" ADD COLUMN "category" "ActivityCategory" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "MissionTemplate" ADD COLUMN "category" "ActivityCategory" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "MemberMission" ADD COLUMN "rpe" INTEGER;
