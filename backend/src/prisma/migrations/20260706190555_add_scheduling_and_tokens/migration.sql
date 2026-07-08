-- CreateEnum
CREATE TYPE "PaymentPreference" AS ENUM ('PAY_NOW', 'PAY_LATER');

-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "paymentPreference" "PaymentPreference" NOT NULL DEFAULT 'PAY_LATER',
ADD COLUMN     "tokenNumber" INTEGER;

-- AlterTable
ALTER TABLE "doctors" ADD COLUMN     "availability" JSONB;
