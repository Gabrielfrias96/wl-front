-- Agrega columna opcional para la foto preview (og:image) del producto.
ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS image_url TEXT;
