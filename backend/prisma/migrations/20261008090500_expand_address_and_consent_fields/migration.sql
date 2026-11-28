/*
  Warnings:

  - You are about to drop the column `address` on the `Member` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Member" DROP COLUMN "address",
ADD COLUMN     "country" TEXT,
ADD COLUMN     "photoUrl" TEXT,
ADD COLUMN     "place" TEXT,
ADD COLUMN     "postcode" TEXT,
ADD COLUMN     "signedConsent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "socialMediaConsent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "street" TEXT;
