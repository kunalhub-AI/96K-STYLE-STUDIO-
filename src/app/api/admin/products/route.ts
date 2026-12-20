import { NextResponse } from 'next/server';
import { requireAdmin, sanitizeText } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { queryProducts } from '@/lib/products';

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET() {
  try {
    await requireAdmin();
    const products = queryProducts({ includeInactive: true });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const db = getDb();

    const name = sanitizeText(String(body.name || ''));
    if (!name) return NextResponse.json({ error: 'Product name is required.' }, { status: 400 });

    const baseSlug = slugify(body.slug || name);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    const sku = sanitizeText(String(body.sku || `96K-${Date.now().toString().slice(-6)}`));
    const categoryId = Number(body.category_id);
    const catRow = db.prepare('SELECT department FROM categories WHERE id = ?').get(categoryId) as
      | { department: string }
      | undefined;
    const department = body.department === 'women' || catRow?.department === 'women' ? 'women' : 'men';
    const subcategoryId = body.subcategory_id ? Number(body.subcategory_id) : null;
    const price = Number(body.price);
    const discountPrice = body.discount_price ? Number(body.discount_price) : null;
    const stock = Number(body.stock ?? 0);
    const sizes = Array.isArray(body.sizes) ? body.sizes : String(body.sizes || 'S,M,L,XL').split(',').map((s: string) => s.trim()).filter(Boolean);
    const colors = Array.isArray(body.colors) ? body.colors : String(body.colors || 'Black').split(',').map((s: string) => s.trim()).filter(Boolean);

    const res = db
      .prepare(
        `INSERT INTO products (
          name, slug, sku, category_id, department, subcategory_id, description, short_description, price, discount_price,
          stock, sizes_json, colors_json, is_featured, is_new_arrival, is_best_seller, is_active, fabric, occasion, brand, is_demo_sample, care_instructions
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        slug,
        sku,
        categoryId,
        department,
        subcategoryId,
        sanitizeText(String(body.description || name)),
        sanitizeText(String(body.short_description || '')),
        price,
        discountPrice,
        stock,
        JSON.stringify(sizes),
        JSON.stringify(colors),
        body.is_featured ? 1 : 0,
        body.is_new_arrival ? 1 : 0,
        body.is_best_seller ? 1 : 0,
        body.is_active === false ? 0 : 1,
        sanitizeText(String(body.fabric || '100% Premium Cotton')),
        sanitizeText(String(body.occasion || 'Casual')),
        sanitizeText(String(body.brand || '96K STYLE STUDIO')),
        body.is_demo_sample ? 1 : 0,
        sanitizeText(String(body.care_instructions || 'Dry clean or gentle cold wash'))
      );

    const productId = Number(res.lastInsertRowid);
    const fallbackImg = department === 'women' ? '/images/women-sarees.jpg' : '/images/cat-shirts.jpg';
    const images: string[] = Array.isArray(body.images) && body.images.length > 0 ? body.images : [fallbackImg];
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)'
    );
    images.forEach((url, idx) => {
      insertImg.run(productId, url, `${name} - Image ${idx + 1}`, idx === 0 ? 1 : 0, idx);
    });

    return NextResponse.json({ success: true, id: productId, slug }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    console.error('Admin product POST error:', err);
    return NextResponse.json({ error: 'Failed to create product. Check unique SKU/fields.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });

    const db = getDb();
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    const sizes = body.sizes
      ? JSON.stringify(Array.isArray(body.sizes) ? body.sizes : String(body.sizes).split(',').map((s: string) => s.trim()).filter(Boolean))
      : String(existing.sizes_json);
    const colors = body.colors
      ? JSON.stringify(Array.isArray(body.colors) ? body.colors : String(body.colors).split(',').map((s: string) => s.trim()).filter(Boolean))
      : String(existing.colors_json);

    const nextCategoryId = body.category_id !== undefined ? Number(body.category_id) : Number(existing.category_id);
    const catRow = db.prepare('SELECT department FROM categories WHERE id = ?').get(nextCategoryId) as
      | { department: string }
      | undefined;
    const nextDepartment = body.department || catRow?.department || String(existing.department || 'men');

    db.prepare(
      `UPDATE products SET
        name = ?, sku = ?, category_id = ?, department = ?, subcategory_id = ?, description = ?, short_description = ?,
        price = ?, discount_price = ?, stock = ?, sizes_json = ?, colors_json = ?,
        is_featured = ?, is_new_arrival = ?, is_best_seller = ?, is_active = ?,
        fabric = ?, occasion = ?, brand = ?, care_instructions = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      body.name !== undefined ? sanitizeText(String(body.name)) : String(existing.name),
      body.sku !== undefined ? sanitizeText(String(body.sku)) : String(existing.sku),
      nextCategoryId,
      String(nextDepartment),
      body.subcategory_id !== undefined ? (body.subcategory_id ? Number(body.subcategory_id) : null) : (existing.subcategory_id !== null && existing.subcategory_id !== undefined ? Number(existing.subcategory_id) : null),
      body.description !== undefined ? sanitizeText(String(body.description)) : String(existing.description),
      body.short_description !== undefined ? sanitizeText(String(body.short_description)) : String(existing.short_description || ''),
      body.price !== undefined ? Number(body.price) : Number(existing.price),
      body.discount_price !== undefined ? (body.discount_price ? Number(body.discount_price) : null) : (existing.discount_price !== null ? Number(existing.discount_price) : null),
      body.stock !== undefined ? Number(body.stock) : Number(existing.stock),
      sizes,
      colors,
      body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : Number(existing.is_featured),
      body.is_new_arrival !== undefined ? (body.is_new_arrival ? 1 : 0) : Number(existing.is_new_arrival),
      body.is_best_seller !== undefined ? (body.is_best_seller ? 1 : 0) : Number(existing.is_best_seller),
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : Number(existing.is_active),
      body.fabric !== undefined ? sanitizeText(String(body.fabric)) : String(existing.fabric || ''),
      body.occasion !== undefined ? sanitizeText(String(body.occasion)) : String(existing.occasion || 'Casual'),
      body.brand !== undefined ? sanitizeText(String(body.brand)) : String(existing.brand || '96K STYLE STUDIO'),
      body.care_instructions !== undefined ? sanitizeText(String(body.care_instructions)) : String(existing.care_instructions || ''),
      id
    );

    if (Array.isArray(body.images)) {
      db.prepare('DELETE FROM product_images WHERE product_id = ?').run(id);
      const insertImg = db.prepare(
        'INSERT INTO product_images (product_id, url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)'
      );
      body.images.forEach((url: string, idx: number) => {
        if (url && url.trim()) {
          insertImg.run(id, url.trim(), `${body.name || existing.name} - Image ${idx + 1}`, idx === 0 ? 1 : 0, idx);
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    console.error('Admin product PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });

    const db = getDb();
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}
