-- CreateEnum
CREATE TYPE "MuscleGroup" AS ENUM ('UPPER_BODY', 'LOWER_BODY', 'CORE', 'FULL_BODY', 'CARDIO', 'FLEXIBILITY');

-- CreateEnum
CREATE TYPE "EquipmentType" AS ENUM ('NONE', 'ELASTIC_BAND', 'KETTLEBELL', 'DUMBBELL', 'MAT', 'CHAIR');

-- CreateTable
CREATE TABLE "Exercise" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "muscleGroup" "MuscleGroup" NOT NULL,
    "equipment" "EquipmentType" NOT NULL DEFAULT 'NONE',
    "defaultSets" INTEGER NOT NULL DEFAULT 3,
    "defaultReps" INTEGER,
    "defaultDurationSec" INTEGER,
    "defaultRestSec" INTEGER NOT NULL DEFAULT 60,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Exercise_muscleGroup_equipment_idx" ON "Exercise"("muscleGroup", "equipment");

-- CreateIndex
CREATE INDEX "Exercise_tenantId_isActive_idx" ON "Exercise"("tenantId", "isActive");

-- CreateIndex
CREATE INDEX "Exercise_category_idx" ON "Exercise"("category");

-- AddForeignKey
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
