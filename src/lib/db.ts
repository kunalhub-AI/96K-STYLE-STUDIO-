import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { DatabaseSync } from 'node:sqlite';
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS_SEED, slugifyText } from './catalog-data';
import { getColorHex, resolveVariantImage } from './variant-helper';

const DATA_DIR = path.join(process.cwd(), 'data');
export const DB_PATH = path.join(DATA_DIR, '96k-style-studio.db');

declare global {
  // eslint-disable-next-line no-var
  var __96k_db__: DatabaseSync | undefined;
}

export function getDb(): DatabaseSync {
  if (global.__96k_db__) {
    return global.__96k_db__;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  initializeSchema(db);
  migrateCatalogSchema(db);
  seedDatabaseIfEmpty(db);
  syncDualDepartmentCatalog(db);
  syncUniqueImagesAndVariants(db);

  global.__96k_db__ = db;
  return db;
}

function safeAddColumn(db: DatabaseSync, table: string, columnDef: string) {
  const colName = columnDef.split(' ')[0];
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === colName)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${columnDef};`);
  }
}

function migrateCatalogSchema(db: DatabaseSync) {
  safeAddColumn(db, 'categories', "department TEXT NOT NULL DEFAULT 'men'");
  safeAddColumn(db, 'products', "department TEXT NOT NULL DEFAULT 'men'");
  safeAddColumn(db, 'products', 'subcategory_id INTEGER');
  safeAddColumn(db, 'products', "occasion TEXT DEFAULT 'Casual'");
  safeAddColumn(db, 'products', "brand TEXT DEFAULT '96K STYLE STUDIO'");
  safeAddColumn(db, 'products', 'is_demo_sample INTEGER NOT NULL DEFAULT 1');

  db.exec(`
    CREATE TABLE IF NOT EXISTS subcategories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      UNIQUE(category_id, slug),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      color TEXT NOT NULL,
      color_hex TEXT NOT NULL DEFAULT '#101010',
      image_url TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      sizes_json TEXT NOT NULL DEFAULT '["S","M","L","XL"]',
      stock INTEGER NOT NULL DEFAULT 10,
      variant_sku TEXT NOT NULL,
      variant_price REAL,
      UNIQUE(product_id, color),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS product_price_comparisons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      source TEXT NOT NULL CHECK(source IN ('official', 'amazon_in', 'flipkart_in')),
      source_name TEXT NOT NULL,
      mrp REAL,
      selling_price REAL,
      discount_pct INTEGER,
      product_url TEXT NOT NULL DEFAULT '',
      is_verified INTEGER NOT NULL DEFAULT 0,
      last_updated TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(product_id, source),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_categories_department ON categories(department);
    CREATE INDEX IF NOT EXISTS idx_subcategories_category ON subcategories(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_department ON products(department);
    CREATE INDEX IF NOT EXISTS idx_products_subcategory ON products(subcategory_id);
    CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
    CREATE INDEX IF NOT EXISTS idx_price_comp_product ON product_price_comparisons(product_id);
  `);
}

function syncUniqueImagesAndVariants(db: DatabaseSync) {
  // 1. Always purge any leftover first reference photo from DB
  db.prepare("DELETE FROM product_images WHERE url LIKE '%atelier-preview%'").run();
  db.prepare("DELETE FROM media_gallery WHERE url LIKE '%atelier-preview%' OR url LIKE '%editorial-mobile%'").run();

  // 2. Assign unique category images to all 40 Men's & Women's categories (and legacy slugs)
  const updateCatImg = db.prepare('UPDATE categories SET image_url = ? WHERE slug = ?');
  for (const cat of CATALOG_CATEGORIES) {
    const uniquePath = `/images/categories/${cat.department}/${cat.slug}.jpg`;
    updateCatImg.run(uniquePath, cat.slug);
  }
  // Legacy Men's categories from initial seed get distinct non-overlapping clothing-only images
  const legacyMap: Record<string, string> = {
    'casual-shirts': '/images/variants/men-top-beige.jpg',
    'formal-shirts': '/images/cat-shirts.jpg',
    'polo-t-shirts': '/images/cat-tshirts-polos.jpg',
    trousers: '/images/cat-bottoms.jpg',
    hoodies: '/images/cat-outerwear.jpg',
    'traditional-wear': '/images/cat-traditional.jpg',
    'mens-accessories': '/images/cat-accessories.jpg',
    'new-arrivals': '/images/men-suits.jpg',
    'best-sellers': '/images/store-interior.jpg',
  };
  for (const [slug, url] of Object.entries(legacyMap)) {
    updateCatImg.run(url, slug);
  }

  // Purge any human-model hero photos from product_images
  db.prepare("DELETE FROM product_images WHERE url LIKE '%hero-menswear%' OR url LIKE '%women-hero%'").run();

  const pickFabricDetail = (fabric: string): string => {
    const f = fabric.toLowerCase();
    if (f.includes('silk') || f.includes('zari') || f.includes('chanderi') || f.includes('banarasi')) return '/images/details/detail-silk-zari.jpg';
    if (f.includes('denim') || f.includes('jean')) return '/images/details/detail-denim-stitch.jpg';
    if (f.includes('wool') || f.includes('suiting') || f.includes('velvet')) return '/images/details/detail-wool-suiting.jpg';
    if (f.includes('knit') || f.includes('merino') || f.includes('terry')) return '/images/details/detail-knit-texture.jpg';
    if (f.includes('linen')) return '/images/details/detail-linen-drape.jpg';
    if (f.includes('leather') || f.includes('suede')) return '/images/details/detail-leather-grain.jpg';
    if (f.includes('satin') || f.includes('georgette') || f.includes('organza')) return '/images/details/detail-satin-sheen.jpg';
    return '/images/details/detail-cotton-weave.jpg';
  };

  // 3. Populate / refresh color-specific product_variants with distinct non-duplicated multi-view galleries
  const allProducts = db
    .prepare(
      `SELECT p.id, p.sku, p.department, p.colors_json, p.sizes_json, p.stock, p.fabric, c.slug as category_slug
       FROM products p
       JOIN categories c ON p.category_id = c.id`
    )
    .all() as Array<{
    id: number;
    sku: string;
    department: string;
    colors_json: string;
    sizes_json: string;
    stock: number;
    fabric: string;
    category_slug: string;
  }>;

  const upsertVariant = db.prepare(`
    INSERT INTO product_variants
      (product_id, color, color_hex, image_url, gallery_json, sizes_json, stock, variant_sku, variant_price)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
    ON CONFLICT(product_id, color) DO UPDATE SET
      gallery_json = excluded.gallery_json
    WHERE product_variants.gallery_json NOT LIKE '%/images/details/%'
  `);

  const updatePrimaryImg = db.prepare(
    'UPDATE product_images SET url = ? WHERE product_id = ? AND is_primary = 1'
  );

  for (const prod of allProducts) {
    let colors: string[] = [];
    try {
      colors = JSON.parse(prod.colors_json || '[]');
    } catch {
      colors = ['Black'];
    }
    if (!Array.isArray(colors) || colors.length === 0) colors = ['Black'];

    if (prod.category_slug === 'shirts' || prod.category_slug === 'casual-shirts' || prod.category_slug === 'formal-shirts') {
      const shirtPalette = ['Black', 'White', 'Blue', 'Red', 'Green', 'Beige', 'Maroon'];
      for (const c of shirtPalette) {
        if (!colors.some((x) => x.toLowerCase() === c.toLowerCase())) colors.push(c);
      }
      db.prepare('UPDATE products SET colors_json = ? WHERE id = ?').run(JSON.stringify(colors), prod.id);
    }

    const catImg = `/images/categories/${prod.department === 'women' ? 'women' : 'men'}/${prod.category_slug}.jpg`;
    const hasCatImg = fs.existsSync(path.join(process.cwd(), 'public', catImg));
    const detailImg = pickFabricDetail(prod.fabric || '');

    colors.forEach((color, idx) => {
      const colorImg = resolveVariantImage(prod.department || 'men', prod.category_slug, color);
      const gallery: string[] = [colorImg];
      if (hasCatImg && !gallery.includes(catImg)) gallery.push(catImg);
      if (!gallery.includes(detailImg)) gallery.push(detailImg);

      const variantSku = `${prod.sku}-${color.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || idx + 1}`;
      const variantStock = Math.max(2, Math.floor((prod.stock || 12) / Math.max(1, colors.length)) + 3);

      upsertVariant.run(
        prod.id,
        color,
        getColorHex(color),
        colorImg,
        JSON.stringify(gallery),
        prod.sizes_json || '["S","M","L","XL"]',
        variantStock,
        variantSku
      );

      if (idx === 0) {
        updatePrimaryImg.run(colorImg, prod.id);
      }
    });
  }
}

function syncDualDepartmentCatalog(db: DatabaseSync) {
  // Check if Women's & Men's 40-category catalogue is already seeded
  const womenCatCount = (
    db.prepare("SELECT COUNT(*) as c FROM categories WHERE department = 'women'").get() as { c: number }
  ).c;
  if (womenCatCount >= 20) return;

  const upsertCat = db.prepare(`
    INSERT INTO categories (name, slug, department, description, image_url, display_order, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(slug) DO UPDATE SET
      department = excluded.department,
      description = excluded.description,
      image_url = excluded.image_url,
      display_order = excluded.display_order
  `);

  const insertSub = db.prepare(`
    INSERT OR IGNORE INTO subcategories (category_id, name, slug, display_order)
    VALUES (?, ?, ?, ?)
  `);

  CATALOG_CATEGORIES.forEach((cat, idx) => {
    // Handle name uniqueness safely by updating if name exists under old slug
    const byName = db.prepare('SELECT id, slug FROM categories WHERE name = ?').get(cat.name) as
      | { id: number; slug: string }
      | undefined;

    let catId: number;
    if (byName && byName.slug !== cat.slug) {
      db.prepare(
        'UPDATE categories SET slug = ?, department = ?, description = ?, image_url = ?, display_order = ? WHERE id = ?'
      ).run(cat.slug, cat.department, cat.description, cat.image_url, idx + 1, byName.id);
      catId = byName.id;
    } else {
      upsertCat.run(cat.name, cat.slug, cat.department, cat.description, cat.image_url, idx + 1);
      const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(cat.slug) as { id: number };
      catId = row.id;
    }

    cat.subcategories.forEach((subName, sIdx) => {
      insertSub.run(catId, subName, slugifyText(subName), sIdx + 1);
    });
  });

  // Seed products for all 40 categories (non-destructive: INSERT OR IGNORE by sku/slug)
  const insertProd = db.prepare(`
    INSERT OR IGNORE INTO products (
      name, slug, sku, category_id, department, subcategory_id, description, short_description,
      price, discount_price, stock, sizes_json, colors_json, is_featured, is_new_arrival,
      is_best_seller, fabric, occasion, brand, is_demo_sample, media_source_note, sales_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  const insertImg = db.prepare(
    'INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)'
  );

  for (const p of CATALOG_PRODUCTS_SEED) {
    const existing = db.prepare('SELECT id FROM products WHERE slug = ? OR sku = ?').get(p.slug, p.sku);
    if (existing) continue;

    const catRow = db.prepare('SELECT id FROM categories WHERE slug = ?').get(p.categorySlug) as
      | { id: number }
      | undefined;
    if (!catRow) continue;

    const subRow = db
      .prepare('SELECT id FROM subcategories WHERE category_id = ? AND slug = ?')
      .get(catRow.id, slugifyText(p.subcategoryName)) as { id: number } | undefined;

    const res = insertProd.run(
      p.name,
      p.slug,
      p.sku,
      catRow.id,
      p.department,
      subRow?.id ?? null,
      p.description,
      p.short_description,
      p.price,
      p.discount_price,
      p.stock,
      JSON.stringify(p.sizes),
      JSON.stringify(p.colors),
      p.is_featured ? 1 : 0,
      p.is_new_arrival ? 1 : 0,
      p.is_best_seller ? 1 : 0,
      p.fabric,
      p.occasion,
      p.brand,
      'Sample / Demo Studio Product Preview — Admin can upload real shop photos anytime',
      p.is_best_seller ? 22 : 8
    );

    const newId = Number(res.lastInsertRowid);
    if (newId > 0) {
      p.images.forEach((url, idx) => {
        insertImg.run(newId, url, `${p.name} — View ${idx + 1}`, idx === 0 ? 1 : 0, idx);
      });
    }
  }
}

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
      reset_token TEXT,
      reset_token_expires TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address_line1 TEXT NOT NULL,
      address_line2 TEXT DEFAULT '',
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      category_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      short_description TEXT DEFAULT '',
      price REAL NOT NULL,
      discount_price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      sizes_json TEXT NOT NULL DEFAULT '["S","M","L","XL","XXL"]',
      colors_json TEXT NOT NULL DEFAULT '["Obsidian Black"]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      fabric TEXT DEFAULT '100% Premium Cotton',
      care_instructions TEXT DEFAULT 'Dry clean or gentle cold wash',
      media_source_note TEXT DEFAULT 'Editorial studio reference — replaceable with real store photos in Admin > Products',
      views_count INTEGER NOT NULL DEFAULT 0,
      sales_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS product_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      url TEXT NOT NULL,
      alt_text TEXT DEFAULT '',
      is_primary INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      size TEXT NOT NULL DEFAULT 'M',
      color TEXT NOT NULL DEFAULT 'Black',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      discount_type TEXT NOT NULL CHECK(discount_type IN ('percentage', 'fixed')),
      discount_value REAL NOT NULL,
      min_order_amount REAL NOT NULL DEFAULT 0,
      max_discount REAL,
      usage_limit INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0,
      shipping_charge REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL,
      coupon_code TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending', 'awaiting_verification', 'paid', 'failed', 'refunded')),
      order_status TEXT NOT NULL DEFAULT 'Pending' CHECK(order_status IN ('Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Refunded')),
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      upi_transaction_id TEXT,
      notes TEXT DEFAULT '',
      tracking_number TEXT DEFAULT '',
      status_history_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      product_image TEXT DEFAULT '',
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      order_number TEXT NOT NULL,
      amount REAL NOT NULL,
      method TEXT NOT NULL,
      gateway TEXT NOT NULL DEFAULT 'manual',
      gateway_order_id TEXT,
      gateway_payment_id TEXT,
      transaction_id TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      verified INTEGER NOT NULL DEFAULT 0,
      raw_payload TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      title TEXT DEFAULT '',
      comment TEXT NOT NULL,
      is_verified_purchase INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(product_id, user_id),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      audience TEXT NOT NULL DEFAULT 'admin' CHECK(audience IN ('admin', 'customer')),
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      email_sent INTEGER NOT NULL DEFAULT 0,
      email_status TEXT NOT NULL DEFAULT 'not_configured',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media_gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      media_type TEXT NOT NULL CHECK(media_type IN ('image', 'video')),
      section TEXT NOT NULL DEFAULT 'gallery',
      url TEXT NOT NULL,
      caption TEXT DEFAULT '',
      is_uploaded_original INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
    CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
  `);
}

function seedDatabaseIfEmpty(db: DatabaseSync) {
  const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  if (userCount === 0) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@96kstylestudio.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@96KStudio!';
    const adminHash = bcrypt.hashSync(adminPassword, 10);
    const customerHash = bcrypt.hashSync('Customer@123', 10);

    const insertUser = db.prepare(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run('96K Studio Admin', adminEmail, '9921139862', adminHash, 'admin');
    insertUser.run('Aarav Deshmukh', 'customer@96kstylestudio.com', '9876543210', customerHash, 'customer');
  }

  const catCount = (db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number }).count;
  if (catCount === 0) {
    const categories = [
      ['Casual Shirts', 'casual-shirts', 'Effortless tailored shirts for refined weekend and smart-casual styling.', '/images/cat-shirts.jpg', 1, 1],
      ['Formal Shirts', 'formal-shirts', 'Crisp Egyptian cotton and fine twill formal shirts crafted for boardrooms and evenings.', '/images/cat-shirts.jpg', 2, 1],
      ['T-Shirts', 't-shirts', 'Heavyweight supima cotton crewnecks and structured luxury essentials.', '/images/cat-tshirts-polos.jpg', 3, 1],
      ['Polo T-Shirts', 'polo-t-shirts', 'Knit Mercerised and pique polos with refined collar architecture.', '/images/cat-tshirts-polos.jpg', 4, 1],
      ['Jeans', 'jeans', 'Architectural slim and tapered selvedge denim in timeless washes.', '/images/cat-bottoms.jpg', 5, 1],
      ['Trousers', 'trousers', 'Tailored pleated and flat-front trousers with impeccable drape.', '/images/cat-bottoms.jpg', 6, 1],
      ['Jackets', 'jackets', 'Structured blazers, suede bombers, and statement outerwear.', '/images/cat-outerwear.jpg', 7, 1],
      ['Hoodies', 'hoodies', 'Elevated luxury French terry hoodies with minimalist detailing.', '/images/cat-outerwear.jpg', 8, 1],
      ['Traditional Wear', 'traditional-wear', 'Regal bandhgalas, kurtas, and festive silhouettes crafted for celebrations.', '/images/cat-traditional.jpg', 9, 1],
      ["Men's Accessories", 'mens-accessories', 'Italian leather belts, brushed gold cufflinks, pocket squares, and wallets.', '/images/cat-accessories.jpg', 10, 1],
      ['New Arrivals', 'new-arrivals', 'The latest seasonal drop curated at 96K STYLE STUDIO.', '/images/hero-menswear.jpg', 11, 1],
      ['Best Sellers', 'best-sellers', 'Signature menswear pieces most requested by our patrons.', '/images/cat-shirts.jpg', 12, 1],
    ] as const;

    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, description, image_url, display_order, is_featured) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const c of categories) {
      insertCat.run(...c);
    }
  }

  const prodCount = (db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number }).count;
  if (prodCount === 0) {
    const getCatId = (slug: string) =>
      (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug) as { id: number }).id;

    const seedProducts = [
      {
        name: 'Obsidian Tailored Linen Casual Shirt',
        slug: 'obsidian-tailored-linen-casual-shirt',
        sku: '96K-CS-001',
        cat: 'casual-shirts',
        short: 'Breathable European-weave linen blend in deep obsidian black.',
        desc: 'Designed for effortless sophistication, the Obsidian Tailored Linen Casual Shirt delivers sharp collar structure with airy all-day comfort. Finished with mother-of-pearl style buttons and subtle tonal stitching.',
        price: 2499,
        discount: 1999,
        stock: 28,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Obsidian Black', 'Champagne Beige', 'Ivory White'],
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        fabric: '60% European Linen, 40% Combed Cotton',
        images: ['/images/cat-shirts.jpg'],
      },
      {
        name: 'Savile Ivory Egyptian Cotton Formal Shirt',
        slug: 'savile-ivory-egyptian-cotton-formal-shirt',
        sku: '96K-FS-002',
        cat: 'formal-shirts',
        short: '2-ply 100s Egyptian cotton crisp dress shirt with French placket.',
        desc: 'Cut to a refined modern slim silhouette, this formal shirt pairs lustrous Egyptian cotton twill with reinforced spread collars that stay sharp from morning briefings to evening receptions.',
        price: 2899,
        discount: 2399,
        stock: 34,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Ivory White', 'Midnight Navy', 'Charcoal'],
        featured: 1,
        newArrival: 0,
        bestSeller: 1,
        fabric: '100% 2-Ply Egyptian Cotton Twill',
        images: ['/images/cat-shirts.jpg', '/images/hero-menswear.jpg'],
      },
      {
        name: 'Supima Heavyweight Architectural Tee',
        slug: 'supima-heavyweight-architectural-tee',
        sku: '96K-TS-003',
        cat: 't-shirts',
        short: '240 GSM interlock Supima cotton crew neck with structured drape.',
        desc: 'Engineered to layer seamlessly under blazers or stand alone with authority. Features a double-ribbed neckline that resists sagging and a mercerised matte finish.',
        price: 1499,
        discount: 1199,
        stock: 45,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Obsidian Black', 'Warm Sand', 'Pure White'],
        featured: 0,
        newArrival: 1,
        bestSeller: 1,
        fabric: '100% 240 GSM Supima Cotton',
        images: ['/images/cat-tshirts-polos.jpg'],
      },
      {
        name: 'Imperial Knit Champagne Polo',
        slug: 'imperial-knit-champagne-polo',
        sku: '96K-PL-004',
        cat: 'polo-t-shirts',
        short: 'Fine-gauge knitted luxury polo with buttonless Johnny collar.',
        desc: 'Inspired by Italian Riviera menswear, our Imperial Knit Polo elevates casual dressing with breathable mercerised cotton knit, ribbed cuffs, and a flattering tailored torso.',
        price: 2299,
        discount: 1849,
        stock: 22,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Champagne Beige', 'Obsidian Black', 'Espresso'],
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        fabric: '100% Mercerised Cotton Knit',
        images: ['/images/cat-tshirts-polos.jpg'],
      },
      {
        name: 'Raw Indigo Selvedge Tapered Jeans',
        slug: 'raw-indigo-selvedge-tapered-jeans',
        sku: '96K-JN-005',
        cat: 'jeans',
        short: '13oz stretch selvedge denim with clean matte-gold hardware.',
        desc: 'Tailored through the thigh with a clean modern taper from knee to hem. Crafted with 2% comfort elastane so it moves effortlessly while holding its crisp architectural shape.',
        price: 3499,
        discount: 2899,
        stock: 19,
        sizes: ['30', '32', '34', '36', '38'],
        colors: ['Deep Indigo', 'Obsidian Black'],
        featured: 1,
        newArrival: 0,
        bestSeller: 1,
        fabric: '98% Cotton Selvedge Denim, 2% Elastane',
        images: ['/images/cat-bottoms.jpg'],
      },
      {
        name: 'Milanese Pleated Charcoal Trousers',
        slug: 'milanese-pleated-charcoal-trousers',
        sku: '96K-TR-006',
        cat: 'trousers',
        short: 'Single-pleat tailored wool-blend trousers with side adjusters.',
        desc: 'Beltless side-tab tailoring meets crease-resistant Italian wool-viscose suiting. Designed to pair seamlessly with both formal shirts and fine-gauge polos.',
        price: 3299,
        discount: 2699,
        stock: 24,
        sizes: ['30', '32', '34', '36', '38'],
        colors: ['Charcoal Grey', 'Obsidian Black', 'Stone Beige'],
        featured: 1,
        newArrival: 1,
        bestSeller: 0,
        fabric: '65% Fine Wool Blend, 35% Viscose',
        images: ['/images/cat-bottoms.jpg', '/images/hero-menswear.jpg'],
      },
      {
        name: 'Noir Structured Suede Bomber Jacket',
        slug: 'noir-structured-suede-bomber-jacket',
        sku: '96K-JK-007',
        cat: 'jackets',
        short: 'Velvety matte faux-suede outerwear with brushed antique-gold zipper.',
        desc: 'A signature 96K STYLE STUDIO statement layer featuring satin-lined interior pockets, precision shoulder construction, and subtle metallic gold hardware.',
        price: 5999,
        discount: 4799,
        stock: 12,
        sizes: ['M', 'L', 'XL', 'XXL'],
        colors: ['Obsidian Black', 'Taupe Suede'],
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        fabric: 'Premium Micro-Suede Shell, Viscose Satin Lining',
        images: ['/images/cat-outerwear.jpg', '/images/hero-menswear.jpg'],
      },
      {
        name: 'Atelier Heavy French Terry Hoodie',
        slug: 'atelier-heavy-french-terry-hoodie',
        sku: '96K-HD-008',
        cat: 'hoodies',
        short: '420 GSM structured luxury hoodie with tonal embroidery.',
        desc: 'Minimalist luxury streetwear crafted from heavyweight brushed French terry. Double-lined hood, clean kangaroo pocket, and tailored shoulders.',
        price: 2999,
        discount: 2499,
        stock: 16,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Charcoal', 'Obsidian Black', 'Sand Beige'],
        featured: 0,
        newArrival: 1,
        bestSeller: 0,
        fabric: '100% 420 GSM Organic Cotton French Terry',
        images: ['/images/cat-outerwear.jpg'],
      },
      {
        name: 'Royal Ivory & Gold Zari Bandhgala Set',
        slug: 'royal-ivory-gold-zari-bandhgala-set',
        sku: '96K-TW-009',
        cat: 'traditional-wear',
        short: 'Bespoke-inspired festive bandhgala jacket with hand-finished antique gold buttons.',
        desc: 'Tailored for weddings, receptions, and royal celebrations in Maharashtra and beyond. Structured mandarin collar, subtle silk-sheen jacquard, and matching tailored trousers.',
        price: 8999,
        discount: 7499,
        stock: 8,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Royal Ivory & Gold', 'Obsidian & Gold'],
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        fabric: 'Raw Silk Blend Jacquard with Viscose Lining',
        images: ['/images/cat-traditional.jpg'],
      },
      {
        name: 'Sovereign Leather Belt & Gold Cufflink Set',
        slug: 'sovereign-leather-belt-gold-cufflink-set',
        sku: '96K-AC-010',
        cat: 'mens-accessories',
        short: 'Full-grain matte black leather belt paired with brushed gold cufflinks.',
        desc: 'Presented in a matte black 96K STYLE STUDIO keepsake box. Ideal for formal styling or executive gifting.',
        price: 2199,
        discount: 1799,
        stock: 30,
        sizes: ['One Size'],
        colors: ['Black & Gold'],
        featured: 1,
        newArrival: 0,
        bestSeller: 1,
        fabric: 'Full-Grain Leather & Brushed Brass Alloy',
        images: ['/images/cat-accessories.jpg'],
      },
      {
        name: 'Sandstone Mandarin Collar Resort Shirt',
        slug: 'sandstone-mandarin-collar-resort-shirt',
        sku: '96K-CS-011',
        cat: 'casual-shirts',
        short: 'Relaxed luxury cotton-linen blend with clean band collar.',
        desc: 'Warm beige tones inspired by understated international resortwear. Pairs effortlessly with charcoal trousers or dark denim.',
        price: 2299,
        discount: 1899,
        stock: 20,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Sandstone Beige', 'White', 'Olive'],
        featured: 0,
        newArrival: 1,
        bestSeller: 0,
        fabric: '55% Linen, 45% Cotton',
        images: ['/images/cat-shirts.jpg'],
      },
      {
        name: 'Signature Obsidian Tailored Blazer',
        slug: 'signature-obsidian-tailored-blazer',
        sku: '96K-JK-012',
        cat: 'jackets',
        short: 'Half-canvas Italian-cut single-breasted blazer in deep obsidian.',
        desc: 'The centerpiece of the 96K STYLE STUDIO wardrobe. Sharp peak lapels, subtle pick stitching, and breathable Bemberg lining for year-round wear.',
        price: 7999,
        discount: 6499,
        stock: 6,
        sizes: ['38', '40', '42', '44'],
        colors: ['Obsidian Black', 'Midnight Charcoal'],
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        fabric: 'Super 120s Australian Wool Blend',
        images: ['/images/hero-menswear.jpg', '/images/cat-outerwear.jpg'],
      },
    ];

    const insertProd = db.prepare(`
      INSERT INTO products (
        name, slug, sku, category_id, description, short_description, price, discount_price,
        stock, sizes_json, colors_json, is_featured, is_new_arrival, is_best_seller, fabric, sales_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)'
    );

    for (const p of seedProducts) {
      const res = insertProd.run(
        p.name,
        p.slug,
        p.sku,
        getCatId(p.cat),
        p.desc,
        p.short,
        p.price,
        p.discount,
        p.stock,
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        p.featured,
        p.newArrival,
        p.bestSeller,
        p.fabric,
        p.bestSeller ? 18 : 6
      );
      const productId = Number(res.lastInsertRowid);
      p.images.forEach((url, idx) => {
        insertImg.run(productId, url, `${p.name} - View ${idx + 1}`, idx === 0 ? 1 : 0, idx);
      });
    }
  }

  const couponCount = (db.prepare('SELECT COUNT(*) as count FROM coupons').get() as { count: number }).count;
  if (couponCount === 0) {
    const insertCoupon = db.prepare(
      'INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, is_active, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    insertCoupon.run('WELCOME10', '10% off on your first 96K STYLE STUDIO order', 'percentage', 10, 1500, 1500, 500, 1, '2027-12-31');
    insertCoupon.run('STUDIO500', 'Flat ₹500 off on orders above ₹4,000', 'fixed', 500, 4000, 500, 300, 1, '2027-12-31');
    insertCoupon.run('FESTIVE15', '15% festive discount on ethnic & formal wear', 'percentage', 15, 3000, 2500, 200, 1, '2027-12-31');
  }

  const settingsCount = (db.prepare('SELECT COUNT(*) as count FROM store_settings').get() as { count: number }).count;
  if (settingsCount === 0) {
    const defaults: Record<string, string> = {
      business_name: '96K STYLE STUDIO',
      phone: '9921139862',
      whatsapp_number: '919921139862',
      email: 'contact@96kstylestudio.com',
      address: 'Shop No. 6, Shinde Market, Narayangaon, Bajar Peth Road, Narayangaon, Maharashtra 410504, India.',
      verified_rating: '4.5',
      instagram_url: 'https://www.instagram.com/96kstylestudio/',
      announcement_text: 'COMPLIMENTARY EXPRESS SHIPPING ON ORDERS ABOVE ₹2,999  •  VISIT OUR NARAYANGAON FLAGSHIP STUDIO',
      shipping_flat_rate: '149',
      free_shipping_threshold: '2999',
      cod_enabled: 'true',
      upi_enabled: 'true',
      razorpay_enabled: 'true',
      merchant_upi_id: process.env.MERCHANT_UPI_ID || '',
      merchant_upi_name: '96K STYLE STUDIO',
      merchant_qr_url: process.env.MERCHANT_QR_URL || '',
      maintenance_mode: 'false',
      store_hours: 'Mon - Sun: 10:00 AM - 9:30 PM IST',
      privacy_policy_note: '96K STYLE STUDIO respects your privacy and never sells personal data or stores raw card details.',
      return_policy_days: '7',
    };
    const insertSetting = db.prepare('INSERT INTO store_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(defaults)) {
      insertSetting.run(k, v);
    }
  }

  const mediaCount = (db.prepare('SELECT COUNT(*) as count FROM media_gallery').get() as { count: number }).count;
  if (mediaCount === 0) {
    const insertMedia = db.prepare(
      'INSERT INTO media_gallery (title, media_type, section, url, caption, is_uploaded_original, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insertMedia.run(
      '96K Style Studio Campaign Film',
      'video',
      'video_showcase',
      '/media/studio-showcase.mp4',
      'Fashion showcase film — fabric craft, tailoring precision, and modern silhouette design.',
      1,
      1
    );
    insertMedia.run(
      'Narayangaon Flagship Interior',
      'image',
      'store_interior',
      '/images/store-interior.jpg',
      '96K STYLE STUDIO boutique interior.',
      0,
      2
    );
  }
}

export function getStoreSettings(): Record<string, string> {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM store_settings').all() as { key: string; value: string }[];
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  return settings;
}

export function updateStoreSettings(updates: Record<string, string>) {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO store_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
  );
  for (const [key, value] of Object.entries(updates)) {
    stmt.run(key, String(value));
  }
}
