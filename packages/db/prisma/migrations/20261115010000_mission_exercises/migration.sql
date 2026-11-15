-- AlterTable
ALTER TABLE "Mission" ADD COLUMN "durationMinutes" INTEGER;
ALTER TABLE "Mission" ADD COLUMN "templateName" TEXT;

-- CreateTable
CREATE TABLE "MissionExercise" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "missionId" TEXT NOT NULL,
    "exerciseId" TEXT,
    "customName" TEXT,
    "sets" INTEGER NOT NULL DEFAULT 3,
    "reps" INTEGER,
    "durationSec" INTEGER,
    "restSec" INTEGER NOT NULL DEFAULT 60,
    "order" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    CONSTRAINT "MissionExercise_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MissionExercise_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "MissionExercise_missionId_order_idx" ON "MissionExercise"("missionId", "order");
