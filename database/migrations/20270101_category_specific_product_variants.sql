BEGIN;
ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS category_id BIGINT REFERENCES categories(id) ON DELETE CASCADE;
UPDATE product_variants v SET category_id=p.category_id FROM products p WHERE p.id=v.product_id AND v.category_id IS NULL;
ALTER TABLE product_variants ALTER COLUMN category_id SET NOT NULL;
ALTER TABLE product_variants DROP CONSTRAINT IF EXISTS product_variant_option_unique;
ALTER TABLE product_variants ADD CONSTRAINT product_variant_option_unique UNIQUE (product_id, category_id, option_kind, label);
CREATE INDEX IF NOT EXISTS variants_category_active_idx ON product_variants(category_id, is_active, product_id);
COMMIT;
