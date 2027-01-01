BEGIN;

-- Allow one product to appear in multiple storefront categories without duplication.
CREATE TABLE IF NOT EXISTS product_categories (
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (product_id, category_id)
);

-- Preserve every existing primary category as a category assignment.
INSERT INTO product_categories (product_id, category_id)
SELECT id, category_id
FROM products
WHERE category_id IS NOT NULL
ON CONFLICT (product_id, category_id) DO NOTHING;

-- Add a semantic option kind while keeping the existing sale_type contract intact.
ALTER TABLE product_variants
  ADD COLUMN IF NOT EXISTS option_kind VARCHAR(20) NOT NULL DEFAULT 'whole';

UPDATE product_variants
SET option_kind = CASE
  WHEN sale_type = 'package' THEN 'count'
  ELSE 'whole'
END;

ALTER TABLE product_variants
  DROP CONSTRAINT IF EXISTS product_variant_type_unique;

ALTER TABLE product_variants
  ADD CONSTRAINT product_variant_option_unique
  UNIQUE (product_id, option_kind, label);

ALTER TABLE product_variants
  ADD CONSTRAINT product_variant_option_kind_check
  CHECK (option_kind IN ('whole', 'slice', 'weight', 'count'));

CREATE INDEX IF NOT EXISTS product_categories_category_idx
  ON product_categories(category_id, sort_order, product_id);

COMMIT;
