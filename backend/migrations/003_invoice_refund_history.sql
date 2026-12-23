-- Refunds used to overwrite invoices.total, so the original billed amount was lost.
-- These columns keep the audit trail: what was billed and how much has been refunded since.
ALTER TABLE invoices ADD COLUMN original_total DECIMAL(12,2) NULL;
ALTER TABLE invoices ADD COLUMN refunded_total DECIMAL(12,2) NOT NULL DEFAULT 0;
