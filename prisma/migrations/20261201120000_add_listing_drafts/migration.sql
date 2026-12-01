CREATE TABLE "listing" (
    "id" TEXT NOT NULL,
    "machineId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "vcpuCores" INTEGER NOT NULL,
    "ramGb" INTEGER NOT NULL,
    "diskGb" INTEGER NOT NULL,
    "hourlyRateCents" INTEGER NOT NULL,
    "allowInternet" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "listing_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "listing_machineId_key" ON "listing"("machineId");
CREATE INDEX "listing_status_verifiedAt_idx" ON "listing"("status", "verifiedAt");
ALTER TABLE "listing" ADD CONSTRAINT "listing_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "machine"("id") ON DELETE CASCADE ON UPDATE CASCADE;
