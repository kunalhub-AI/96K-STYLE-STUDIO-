import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb, getStoreSettings } from '@/lib/db';
import { isRazorpayConfigured } from '@/lib/razorpay';
import { isEmailConfigured } from '@/lib/email';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();

    const totalSalesRow = db
      .prepare("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE order_status NOT IN ('Cancelled', 'Refunded')")
      .get() as { total: number };
    const totalOrdersRow = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };
    const pendingOrdersRow = db
      .prepare("SELECT COUNT(*) as count FROM orders WHERE order_status IN ('Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery')")
      .get() as { count: number };
    const completedOrdersRow = db
      .prepare("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Delivered'")
      .get() as { count: number };
    const totalCustomersRow = db
      .prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'")
      .get() as { count: number };
    const totalProductsRow = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
    const pendingReviewsRow = db
      .prepare("SELECT COUNT(*) as count FROM reviews WHERE status = 'pending'")
      .get() as { count: number };

    const lowStockProducts = db
      .prepare('SELECT id, name, sku, stock, price FROM products WHERE stock <= 10 ORDER BY stock ASC LIMIT 10')
      .all();

    const bestSellingProducts = db
      .prepare(
        `SELECT p.id, p.name, p.sku, p.price, p.discount_price, p.sales_count, p.stock,
          (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC LIMIT 1) as image
         FROM products p ORDER BY p.sales_count DESC LIMIT 6`
      )
      .all();

    const recentOrders = db
      .prepare(
        'SELECT id, order_number, customer_name, customer_email, total_amount, payment_method, payment_status, order_status, created_at FROM orders ORDER BY created_at DESC LIMIT 8'
      )
      .all();

    const revenueByDay = db
      .prepare(
        `SELECT substr(created_at, 1, 10) as day,
                COUNT(*) as orders,
                COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Refunded') THEN total_amount ELSE 0 END), 0) as revenue
         FROM orders
         GROUP BY substr(created_at, 1, 10)
         ORDER BY day DESC
         LIMIT 14`
      )
      .all();

    const categorySales = db
      .prepare(
        `SELECT c.name, COUNT(p.id) as products, COALESCE(SUM(p.sales_count), 0) as units_sold
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id
         GROUP BY c.id
         ORDER BY units_sold DESC`
      )
      .all();

    const settings = getStoreSettings();

    return NextResponse.json({
      kpis: {
        totalSales: totalSalesRow.total,
        totalOrders: totalOrdersRow.count,
        pendingOrders: pendingOrdersRow.count,
        completedOrders: completedOrdersRow.count,
        totalCustomers: totalCustomersRow.count,
        totalProducts: totalProductsRow.count,
        pendingReviews: pendingReviewsRow.count,
      },
      lowStockProducts,
      bestSellingProducts,
      recentOrders,
      revenueByDay: (revenueByDay as unknown[]).reverse(),
      categorySales,
      systemStatus: {
        razorpayConfigured: isRazorpayConfigured(),
        emailConfigured: isEmailConfigured(),
        upiConfigured: Boolean(settings.merchant_upi_id),
        qrConfigured: Boolean(settings.merchant_qr_url),
        maintenanceMode: settings.maintenance_mode === 'true',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'FORBIDDEN' || msg === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 403 });
    }
    console.error('Admin overview error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard overview' }, { status: 500 });
  }
}
