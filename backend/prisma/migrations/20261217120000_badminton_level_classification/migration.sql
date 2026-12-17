-- Switch to the six-level classification (C-, C+, C++, B-, B+, A).
-- Values are renamed in place so existing members keep their level.
ALTER TYPE "Level" RENAME VALUE 'BEGINNER' TO 'C_MINUS';
ALTER TYPE "Level" RENAME VALUE 'INTERMEDIATE' TO 'C_PLUS';
ALTER TYPE "Level" RENAME VALUE 'HIGH_INTERMEDIATE' TO 'C_PLUS_PLUS';
ALTER TYPE "Level" RENAME VALUE 'ADVANCED' TO 'B_MINUS';
ALTER TYPE "Level" RENAME VALUE 'PROFESSIONAL' TO 'A';
ALTER TYPE "Level" ADD VALUE 'B_PLUS' AFTER 'B_MINUS';

ALTER TABLE "Member" ALTER COLUMN "level" SET DEFAULT 'C_MINUS';
