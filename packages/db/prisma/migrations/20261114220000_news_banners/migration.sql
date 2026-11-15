-- CreateTable
CREATE TABLE "NewsBanner" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "ctaLabel" TEXT,
    "ctaUrl" TEXT,
    "color" TEXT NOT NULL DEFAULT '#F472B6',
    "icon" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NewsBanner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NewsBanner_tenantId_isActive_idx" ON "NewsBanner"("tenantId", "isActive");

-- AddForeignKey
ALTER TABLE "NewsBanner" ADD CONSTRAINT "NewsBanner_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
