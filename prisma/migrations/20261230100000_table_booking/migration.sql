-- CreateTable
CREATE TABLE "TableBooking" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "note" TEXT,
    "handledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TableBooking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingSeat" (
    "date" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL,
    "seat" INTEGER NOT NULL,
    "bookingId" TEXT NOT NULL,

    CONSTRAINT "BookingSeat_pkey" PRIMARY KEY ("date","minutes","seat")
);

-- CreateIndex
CREATE INDEX "TableBooking_handledAt_createdAt_idx" ON "TableBooking"("handledAt", "createdAt");

-- CreateIndex
CREATE INDEX "BookingSeat_bookingId_idx" ON "BookingSeat"("bookingId");

-- AddForeignKey
ALTER TABLE "BookingSeat" ADD CONSTRAINT "BookingSeat_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "TableBooking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- New brand colours, only where the owner has not picked their own.
UPDATE "RestaurantSettings"
SET "primaryColor" = '#C4125A', "secondaryColor" = '#00655F', "accentColor" = '#FFB400', "coldAccentColor" = '#B8F2DC'
WHERE upper("primaryColor") = '#D62B0B' AND upper("secondaryColor") = '#0A3FC4'
  AND upper("accentColor") = '#FFC21A' AND upper("coldAccentColor") = '#BFE6FF';
