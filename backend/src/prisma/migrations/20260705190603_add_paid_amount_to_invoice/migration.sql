-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "paidAmount" DECIMAL(65,30) NOT NULL DEFAULT 0;
