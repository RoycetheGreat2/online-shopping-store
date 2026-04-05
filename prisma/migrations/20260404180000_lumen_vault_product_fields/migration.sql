-- Lumen Vault: PHP default + lighting spec fields for configurator
ALTER TABLE "Product" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'PHP';
ALTER TABLE "Product" ADD COLUMN "specLumens" INTEGER;
ALTER TABLE "Product" ADD COLUMN "specPowerWatts" INTEGER;
ALTER TABLE "Product" ADD COLUMN "specHalogenEqWatts" INTEGER;
