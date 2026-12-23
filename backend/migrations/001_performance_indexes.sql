-- Range scans on dates were full-table scans. These indexes back the rewritten
-- "col >= ? AND col < ? + INTERVAL 1 DAY" predicates used by dashboards and reports.
CREATE INDEX idx_payments_paid_at ON payments(paid_at);
CREATE INDEX idx_invoices_generated_at ON invoices(generated_at);
CREATE INDEX idx_orders_restaurant_ordered ON orders(restaurant_id, ordered_at);
CREATE INDEX idx_refunds_processed_at ON refunds(processed_at);
CREATE INDEX idx_stock_movements_created ON stock_movements(created_at);
