'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Edit3,
  Trash2,
  Image as ImageIcon,
  FolderTree,
  Boxes,
  Layers,
  ShoppingCart,
  Users,
  CreditCard,
  Percent,
  Ticket,
  Star,
  Bell,
  FileBarChart,
  TrendingUp,
  Settings,
  Building2,
  Wallet,
  Instagram,
  Truck,
  Shield,
  Database,
  Upload,
  Download,
  RefreshCw,
} from 'lucide-react';
import { formatINR, ORDER_STATUSES } from '@/lib/constants';
import type { Category, CouponRecord, OrderRecord, Product, ReviewRecord } from '@/lib/types';
import { useStore } from './StoreProvider';

const NAV_ITEMS = [
  { id: 'overview', label: '1. Dashboard Overview', icon: LayoutDashboard },
  { id: 'products', label: '2. Products', icon: Package },
  { id: 'add-product', label: '3. Add Product', icon: PlusCircle },
  { id: 'edit-product', label: '4. Edit Product', icon: Edit3 },
  { id: 'delete-product', label: '5. Delete Product', icon: Trash2 },
  { id: 'product-images', label: '6. Product Images', icon: ImageIcon },
  { id: 'categories', label: '7. Categories', icon: FolderTree },
  { id: 'inventory', label: '8. Inventory', icon: Boxes },
  { id: 'stock', label: '9. Stock Management', icon: Layers },
  { id: 'orders', label: '10. Orders', icon: ShoppingCart },
  { id: 'customers', label: '11. Customers', icon: Users },
  { id: 'payments', label: '12. Payments', icon: CreditCard },
  { id: 'discounts', label: '13. Discounts', icon: Percent },
  { id: 'coupons', label: '14. Coupon Codes', icon: Ticket },
  { id: 'reviews', label: '15. Reviews', icon: Star },
  { id: 'notifications', label: '16. Notifications', icon: Bell },
  { id: 'sales-reports', label: '17. Sales Reports', icon: FileBarChart },
  { id: 'revenue', label: '18. Revenue Analytics', icon: TrendingUp },
  { id: 'website-settings', label: '19. Website Settings', icon: Settings },
  { id: 'business-info', label: '20. Business Information', icon: Building2 },
  { id: 'payment-settings', label: '21. Payment Settings', icon: Wallet },
  { id: 'instagram-settings', label: '22. Instagram Settings', icon: Instagram },
  { id: 'shipping-settings', label: '23. Shipping Settings', icon: Truck },
  { id: 'policies', label: '24. Privacy & Policies', icon: Shield },
  { id: 'backup', label: '25. Backup & Maintenance', icon: Database },
] as const;

type TabId = (typeof NAV_ITEMS)[number]['id'];

export function AdminDashboardClient({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const { showToast } = useStore();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customersData, setCustomersData] = useState<{ customers: any[]; subscribers: any[]; messages: any[] }>({
    customers: [],
    subscribers: [],
    messages: [],
  });
  const [payments, setPayments] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  // Product create/edit form
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    department: 'men' as 'men' | 'women',
    category_id: 1,
    subcategory_id: '' as string | number,
    price: 2499,
    discount_price: '',
    stock: 20,
    sizes: 'S, M, L, XL, XXL',
    colors: 'Black, White',
    fabric: '100% Premium Cotton',
    occasion: 'Casual',
    brand: '96K STYLE STUDIO',
    short_description: '',
    description: '',
    is_featured: false,
    is_new_arrival: true,
    is_best_seller: false,
    is_demo_sample: false,
    images: [] as string[],
  });

  // Category & Subcategory forms
  const [catForm, setCatForm] = useState({
    name: '',
    department: 'men' as 'men' | 'women',
    description: '',
    image_url: '/images/cat-shirts.jpg',
  });
  const [subForm, setSubForm] = useState({ category_id: 1, name: '' });

  // Price Comparison Manager state
  const [compForm, setCompForm] = useState({
    product_id: 1,
    source: 'official' as 'official' | 'amazon_in' | 'flipkart_in',
    mrp: '',
    selling_price: '',
    product_url: '',
  });

  // Colour Variant Manager state
  const [variantProductId, setVariantProductId] = useState<number>(1);
  const [variantForm, setVariantForm] = useState({
    color: '',
    color_hex: '#101010',
    image_url: '',
    gallery: [] as string[],
    sizes: 'S, M, L, XL, XXL',
    stock: 10,
    variant_sku: '',
    variant_price: '',
  });

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_amount: 1000,
    max_discount: 1000,
    expires_at: '2027-12-31',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, pr, ca, or, cu, pa, co, re, no, se] = await Promise.all([
        fetch('/api/admin/overview').then((r) => r.json()),
        fetch('/api/admin/products').then((r) => r.json()),
        fetch('/api/admin/categories').then((r) => r.json()),
        fetch('/api/admin/orders').then((r) => r.json()),
        fetch('/api/admin/customers').then((r) => r.json()),
        fetch('/api/admin/payments').then((r) => r.json()),
        fetch('/api/admin/coupons').then((r) => r.json()),
        fetch('/api/admin/reviews').then((r) => r.json()),
        fetch('/api/admin/notifications').then((r) => r.json()),
        fetch('/api/admin/settings').then((r) => r.json()),
      ]);
      setOverview(ov);
      setProducts(pr.products || []);
      setCategories(ca.categories || []);
      setOrders(or.orders || []);
      setCustomersData({
        customers: cu.customers || [],
        subscribers: cu.subscribers || [],
        messages: cu.messages || [],
      });
      setPayments(pa.payments || []);
      setCoupons(co.coupons || []);
      setReviews(re.reviews || []);
      setNotifications(no.notifications || []);
      setSettings(se.settings || {});
    } catch {
      showToast('Failed to refresh admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Upload failed', 'error');
      return null;
    }
    showToast('File uploaded successfully.', 'success');
    return data.url;
  };

  const handleSaveProduct = async (e: React.FormEvent, isEdit = false) => {
    e.preventDefault();
    const payload = {
      ...prodForm,
      id: isEdit ? editingProductId : undefined,
      subcategory_id: prodForm.subcategory_id ? Number(prodForm.subcategory_id) : null,
      discount_price: prodForm.discount_price ? Number(prodForm.discount_price) : null,
      sizes: prodForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: prodForm.colors.split(',').map((c) => c.trim()).filter(Boolean),
    };
    const res = await fetch('/api/admin/products', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(isEdit ? 'Product updated!' : 'Product created!', 'success');
      await loadAll();
      setActiveTab('products');
    } else {
      showToast(data.error || 'Could not save product.', 'error');
    }
  };

  const loadProductIntoEditor = (p: Product) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      sku: p.sku,
      department: p.department || 'men',
      category_id: p.category_id,
      subcategory_id: p.subcategory_id ?? '',
      price: p.price,
      discount_price: p.discount_price ? String(p.discount_price) : '',
      stock: p.stock,
      sizes: p.sizes.join(', '),
      colors: p.colors.join(', '),
      fabric: p.fabric,
      occasion: p.occasion || 'Casual',
      brand: p.brand || '96K STYLE STUDIO',
      short_description: p.short_description,
      description: p.description,
      is_featured: p.is_featured,
      is_new_arrival: p.is_new_arrival,
      is_best_seller: p.is_best_seller,
      is_demo_sample: Boolean(p.is_demo_sample),
      images: p.images.map((i) => i.url),
    });
    setActiveTab('edit-product');
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Product deleted.', 'info');
      loadAll();
    }
  };

  const handleQuickProductPatch = async (id: number, patch: Record<string, unknown>) => {
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      showToast('Updated successfully.', 'success');
      loadAll();
    }
  };

  const handleSaveSettings = async (subset: Record<string, string>) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subset),
    });
    if (res.ok) {
      showToast('Settings saved to database.', 'success');
      loadAll();
    } else {
      showToast('Failed to save settings.', 'error');
    }
  };

  const handleUpdateOrder = async (id: number, order_status: string, payment_status?: string, tracking_number?: string) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, order_status, payment_status, tracking_number }),
    });
    if (res.ok) {
      showToast('Order updated.', 'success');
      loadAll();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(catForm),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Category added!', 'success');
      setCatForm({ name: '', department: 'men', description: '', image_url: '/images/cat-shirts.jpg' });
      loadAll();
    } else {
      showToast(data.error || 'Could not create category.', 'error');
    }
  };

  const handleCreateSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/subcategories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subForm),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Subcategory added!', 'success');
      setSubForm({ ...subForm, name: '' });
      loadAll();
    } else {
      showToast(data.error || 'Could not create subcategory.', 'error');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      showToast('Category removed.', 'info');
      loadAll();
    } else {
      showToast(data.error || 'Cannot delete category.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(couponForm),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Coupon created!', 'success');
      setCouponForm({ ...couponForm, code: '', description: '' });
      loadAll();
    } else {
      showToast(data.error || 'Could not create coupon.', 'error');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5 mb-6">
        <div>
          <p className="font-montserrat text-[10px] tracking-[0.3em] uppercase text-gold">96K STYLE STUDIO COMMAND</p>
          <h1 className="font-playfair text-3xl font-semibold">Admin Dashboard</h1>
          <p className="text-xs text-neutral-500">Signed in as {adminName} ({adminEmail})</p>
        </div>
        <button type="button" onClick={loadAll} className="btn-outline py-2 px-4">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* 25-Item Sidebar */}
        <aside className="lg:col-span-3">
          <div className="luxury-card p-3 max-h-[78vh] overflow-y-auto space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'bg-obsidian text-gold font-semibold'
                      : 'text-charcoal dark:text-neutral-300 hover:bg-softgrey dark:hover:bg-neutral-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: 'Total Sales', value: formatINR(overview.kpis.totalSales) },
                  { label: 'Total Orders', value: overview.kpis.totalOrders },
                  { label: 'Total Customers', value: overview.kpis.totalCustomers },
                  { label: 'Total Products', value: overview.kpis.totalProducts },
                  { label: 'Pending Orders', value: overview.kpis.pendingOrders },
                  { label: 'Completed Orders', value: overview.kpis.completedOrders },
                ].map((k) => (
                  <div key={k.label} className="luxury-card p-5">
                    <p className="text-[11px] font-montserrat uppercase tracking-wider text-neutral-500">{k.label}</p>
                    <p className="font-playfair text-2xl sm:text-3xl font-semibold mt-1 text-gold-dark dark:text-gold">
                      {k.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Integration Status */}
              <div className="luxury-card p-5 flex flex-wrap gap-3 text-xs">
                <span className={`px-3 py-1 ${overview.systemStatus.razorpayConfigured ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                  Razorpay: {overview.systemStatus.razorpayConfigured ? 'Configured' : 'Setup Required'}
                </span>
                <span className={`px-3 py-1 ${overview.systemStatus.upiConfigured ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                  Merchant UPI: {overview.systemStatus.upiConfigured ? 'Configured' : 'Setup Required'}
                </span>
                <span className={`px-3 py-1 ${overview.systemStatus.emailConfigured ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                  SMTP Email: {overview.systemStatus.emailConfigured ? 'Configured' : 'Not Configured'}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Low Stock Alerts */}
                <div className="luxury-card p-5">
                  <h2 className="font-playfair text-xl mb-4">Low-Stock Alerts (≤ 10)</h2>
                  <div className="space-y-2 text-xs">
                    {overview.lowStockProducts.length === 0 ? (
                      <p className="text-neutral-500">All products have healthy stock levels.</p>
                    ) : (
                      overview.lowStockProducts.map((p: any) => (
                        <div key={p.id} className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-800">
                          <span>{p.name} ({p.sku})</span>
                          <span className="font-semibold text-red-500">{p.stock} left</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Best Selling */}
                <div className="luxury-card p-5">
                  <h2 className="font-playfair text-xl mb-4">Best-Selling Products</h2>
                  <div className="space-y-2 text-xs">
                    {overview.bestSellingProducts.map((p: any) => (
                      <div key={p.id} className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-800">
                        <span className="truncate pr-2">{p.name}</span>
                        <span className="font-semibold text-gold">{p.sales_count} sold</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="luxury-card p-5">
                <h2 className="font-playfair text-xl mb-4">Recent Orders</h2>
                {overview.recentOrders.length === 0 ? (
                  <p className="text-sm text-neutral-500">No orders placed yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                          <th className="py-2">Order ID</th>
                          <th>Customer</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overview.recentOrders.map((o: any) => (
                          <tr key={o.id} className="border-b border-neutral-100 dark:border-neutral-800/70">
                            <td className="py-2.5 font-mono">{o.order_number}</td>
                            <td>{o.customer_name}</td>
                            <td>{formatINR(o.total_amount)}</td>
                            <td className="uppercase">{o.payment_method} ({o.payment_status})</td>
                            <td>{o.order_status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. PRODUCTS / 5. DELETE PRODUCT */}
          {(activeTab === 'products' || activeTab === 'delete-product') && (
            <div className="luxury-card p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-playfair text-2xl">
                  {activeTab === 'delete-product' ? 'Delete Products' : `All Products (${products.length})`}
                </h2>
                <button type="button" onClick={() => setActiveTab('add-product')} className="btn-gold py-2 px-4">
                  + Add Product
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                      <th className="py-2">Product</th>
                      <th>SKU</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-b border-neutral-100 dark:border-neutral-800/70">
                        <td className="py-3 flex items-center gap-3">
                          <img src={p.images[0]?.url || '/images/cat-shirts.jpg'} alt={p.name} className="w-10 h-12 object-cover" />
                          <span className="font-medium">{p.name}</span>
                        </td>
                        <td className="font-mono">{p.sku}</td>
                        <td>
                          {formatINR(p.discount_price ?? p.price)}
                          {p.discount_price && <span className="ml-1 text-neutral-400 line-through">{formatINR(p.price)}</span>}
                        </td>
                        <td>{p.stock}</td>
                        <td className="text-right space-x-2">
                          <button type="button" onClick={() => loadProductIntoEditor(p)} className="text-gold hover:underline">
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDeleteProduct(p.id)} className="text-red-500 hover:underline">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ADD PRODUCT / 4. EDIT PRODUCT */}
          {(activeTab === 'add-product' || activeTab === 'edit-product') && (
            <form onSubmit={(e) => handleSaveProduct(e, activeTab === 'edit-product')} className="luxury-card p-6 space-y-4">
              <h2 className="font-playfair text-2xl">
                {activeTab === 'edit-product' ? 'Edit Product' : 'Add New Product'}
              </h2>
              {activeTab === 'edit-product' && !editingProductId && (
                <select
                  onChange={(e) => {
                    const found = products.find((p) => p.id === Number(e.target.value));
                    if (found) loadProductIntoEditor(found);
                  }}
                  className="w-full px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                >
                  <option value="">Select a product to edit...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <input required placeholder="Product Name" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                <input required placeholder="SKU (e.g. 96K-CS-099)" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} className="px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <select
                  value={prodForm.department}
                  onChange={(e) => {
                    const dept = e.target.value === 'women' ? 'women' : 'men';
                    const firstCat = categories.find((c) => c.department === dept);
                    setProdForm({ ...prodForm, department: dept, category_id: firstCat?.id || prodForm.category_id, subcategory_id: '' });
                  }}
                  className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                >
                  <option value="men">Men&apos;s Collection</option>
                  <option value="women">Women&apos;s &amp; Girls&apos; Collection</option>
                </select>
                <select
                  value={prodForm.category_id}
                  onChange={(e) => setProdForm({ ...prodForm, category_id: Number(e.target.value), subcategory_id: '' })}
                  className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                >
                  {categories
                    .filter((c) => c.department === prodForm.department)
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                <select
                  value={prodForm.subcategory_id}
                  onChange={(e) => setProdForm({ ...prodForm, subcategory_id: e.target.value })}
                  className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                >
                  <option value="">Select Subcategory (Optional)</option>
                  {(categories.find((c) => c.id === prodForm.category_id)?.subcategories || []).map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid sm:grid-cols-4 gap-4">
                <input type="number" required placeholder="MRP (₹)" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                <input type="number" placeholder="Sale Price (₹)" value={prodForm.discount_price} onChange={(e) => setProdForm({ ...prodForm, discount_price: e.target.value })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                <input type="number" required placeholder="Stock Qty" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                <input placeholder="Occasion (e.g. Wedding, Formal)" value={prodForm.occasion} onChange={(e) => setProdForm({ ...prodForm, occasion: e.target.value })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <input placeholder="Sizes (comma separated)" value={prodForm.sizes} onChange={(e) => setProdForm({ ...prodForm, sizes: e.target.value })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                <input placeholder="Colors (comma separated)" value={prodForm.colors} onChange={(e) => setProdForm({ ...prodForm, colors: e.target.value })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                <input placeholder="Fabric" value={prodForm.fabric} onChange={(e) => setProdForm({ ...prodForm, fabric: e.target.value })} className="px-3 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
              </div>
              <textarea rows={3} placeholder="Product Description" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />

              {/* Multi-image uploader */}
              <div className="space-y-2">
                <label className="block text-xs font-montserrat uppercase tracking-wider">Upload Product Photos</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadFile(file);
                    if (url) setProdForm((prev) => ({ ...prev, images: [...prev.images, url] }));
                  }}
                  className="text-xs"
                />
                {prodForm.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {prodForm.images.map((url, idx) => (
                      <div key={idx} className="relative w-16 h-20 border border-gold/40">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setProdForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))}
                          className="absolute top-0 right-0 bg-obsidian text-white text-[10px] px-1"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-5 text-xs">
                <label className="flex items-center gap-2"><input type="checkbox" checked={prodForm.is_featured} onChange={(e) => setProdForm({ ...prodForm, is_featured: e.target.checked })} /> Featured</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={prodForm.is_new_arrival} onChange={(e) => setProdForm({ ...prodForm, is_new_arrival: e.target.checked })} /> New Arrival</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={prodForm.is_best_seller} onChange={(e) => setProdForm({ ...prodForm, is_best_seller: e.target.checked })} /> Best Seller</label>
              </div>

              <button type="submit" className="btn-gold">
                {activeTab === 'edit-product' ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          )}

          {/* 6. PRODUCT IMAGES & COLOUR VARIANTS MANAGER */}
          {activeTab === 'product-images' && (
            <div className="space-y-6">
              <div className="luxury-card p-6 space-y-5">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <h2 className="font-playfair text-2xl">Colour Variants &amp; Variant Image Manager</h2>
                    <p className="text-xs text-neutral-500">
                      Upload separate photographs for each colour variant, manage variant stock, sizes, and preview before publishing.
                    </p>
                  </div>
                  <select
                    value={variantProductId}
                    onChange={(e) => setVariantProductId(Number(e.target.value))}
                    className="px-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 max-w-xs"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.department?.toUpperCase() || 'MEN'}] {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Add / Update Colour Variant Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/admin/variants', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        product_id: variantProductId,
                        ...variantForm,
                        variant_price: variantForm.variant_price ? Number(variantForm.variant_price) : null,
                      }),
                    });
                    const data = await res.json();
                    if (res.ok) {
                      showToast(`Saved ${variantForm.color} colour variant!`, 'success');
                      setVariantForm({
                        color: '',
                        color_hex: '#101010',
                        image_url: '',
                        gallery: [],
                        sizes: 'S, M, L, XL, XXL',
                        stock: 10,
                        variant_sku: '',
                        variant_price: '',
                      });
                      loadAll();
                    } else {
                      showToast(data.error || 'Could not save variant.', 'error');
                    }
                  }}
                  className="p-4 bg-softgrey dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4"
                >
                  <h3 className="font-montserrat text-xs font-bold uppercase tracking-wider text-gold">
                    Add or Update Colour Variant
                  </h3>
                  <div className="grid sm:grid-cols-4 gap-3">
                    <input
                      required
                      placeholder="Colour Name (e.g. Red, Blue)"
                      value={variantForm.color}
                      onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                      className="px-3 py-2 text-xs bg-white dark:bg-obsidian border border-neutral-300 dark:border-neutral-700"
                    />
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-obsidian border border-neutral-300 dark:border-neutral-700">
                      <input
                        type="color"
                        value={variantForm.color_hex}
                        onChange={(e) => setVariantForm({ ...variantForm, color_hex: e.target.value })}
                        className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-xs font-mono">{variantForm.color_hex}</span>
                    </div>
                    <input
                      type="number"
                      required
                      placeholder="Stock Qty"
                      value={variantForm.stock}
                      onChange={(e) => setVariantForm({ ...variantForm, stock: Number(e.target.value) })}
                      className="px-3 py-2 text-xs bg-white dark:bg-obsidian border border-neutral-300 dark:border-neutral-700"
                    />
                    <input
                      placeholder="Variant SKU (optional)"
                      value={variantForm.variant_sku}
                      onChange={(e) => setVariantForm({ ...variantForm, variant_sku: e.target.value })}
                      className="px-3 py-2 text-xs bg-white dark:bg-obsidian border border-neutral-300 dark:border-neutral-700"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Available Sizes (e.g. S, M, L, XL)"
                      value={variantForm.sizes}
                      onChange={(e) => setVariantForm({ ...variantForm, sizes: e.target.value })}
                      className="px-3 py-2 text-xs bg-white dark:bg-obsidian border border-neutral-300 dark:border-neutral-700"
                    />
                    <input
                      type="number"
                      placeholder="Variant Price Override ₹ (optional)"
                      value={variantForm.variant_price}
                      onChange={(e) => setVariantForm({ ...variantForm, variant_price: e.target.value })}
                      className="px-3 py-2 text-xs bg-white dark:bg-obsidian border border-neutral-300 dark:border-neutral-700"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="btn-outline py-2 px-3 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Upload Colour Main Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadFile(file);
                          if (url) setVariantForm((v) => ({ ...v, image_url: url }));
                        }}
                      />
                    </label>
                    <label className="btn-outline py-2 px-3 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Add Gallery Angle
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadFile(file);
                          if (url) setVariantForm((v) => ({ ...v, gallery: [...v.gallery, url] }));
                        }}
                      />
                    </label>
                    {variantForm.image_url && (
                      <div className="flex items-center gap-2">
                        <img src={variantForm.image_url} alt="Preview" className="w-12 h-16 object-cover border border-gold" />
                        <span className="text-[11px] text-emerald-600">Preview ready</span>
                      </div>
                    )}
                    <button type="submit" className="btn-gold ml-auto">
                      Save Colour Variant
                    </button>
                  </div>
                </form>

                {/* Existing Colour Variants for Selected Product */}
                <div className="space-y-3">
                  <h3 className="font-montserrat text-xs font-bold uppercase tracking-wider">
                    Active Colour Variants
                  </h3>
                  {(products.find((p) => p.id === variantProductId)?.variants || []).map((v) => (
                    <div
                      key={v.id}
                      className="p-3 border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        {v.image_url ? (
                          <img src={v.image_url} alt={v.color} className="w-12 h-16 object-cover border border-gold/40" />
                        ) : (
                          <div className="w-12 h-16 bg-softgrey dark:bg-neutral-900 flex items-center justify-center text-[10px] text-neutral-400">
                            No Img
                          </div>
                        )}
                        <div>
                          <p className="font-semibold flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full border" style={{ backgroundColor: v.color_hex }} />
                            {v.color} <span className="font-mono text-neutral-500">({v.variant_sku})</span>
                          </p>
                          <p className="text-neutral-500">
                            Stock: {v.stock} • Sizes: {v.sizes.join(', ')} • Gallery: {v.gallery.length} image(s)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setVariantForm({
                              color: v.color,
                              color_hex: v.color_hex,
                              image_url: v.image_url,
                              gallery: v.gallery,
                              sizes: v.sizes.join(', '),
                              stock: v.stock,
                              variant_sku: v.variant_sku,
                              variant_price: v.variant_price ? String(v.variant_price) : '',
                            })
                          }
                          className="text-gold hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/variants?id=${v.id}`, { method: 'DELETE' });
                            showToast(`Deleted ${v.color} variant.`, 'info');
                            loadAll();
                          }}
                          className="text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. CATEGORIES & SUBCATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateCategory} className="luxury-card p-6 space-y-4">
                <h2 className="font-playfair text-2xl">Create Category</h2>
                <div className="grid sm:grid-cols-4 gap-3">
                  <select value={catForm.department} onChange={(e) => setCatForm({ ...catForm, department: e.target.value === 'women' ? 'women' : 'men' })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700">
                    <option value="men">Men&apos;s Collection</option>
                    <option value="women">Women&apos;s &amp; Girls&apos;</option>
                  </select>
                  <input required placeholder="Category Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <input placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <button type="submit" className="btn-gold">Add Category</button>
                </div>
              </form>

              <form onSubmit={handleCreateSubcategory} className="luxury-card p-6 space-y-4">
                <h2 className="font-playfair text-2xl">Create Subcategory</h2>
                <div className="grid sm:grid-cols-3 gap-3">
                  <select value={subForm.category_id} onChange={(e) => setSubForm({ ...subForm, category_id: Number(e.target.value) })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>[{c.department.toUpperCase()}] {c.name}</option>
                    ))}
                  </select>
                  <input required placeholder="Subcategory Name (e.g. Banarasi)" value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <button type="submit" className="btn-primary">Add Subcategory</button>
                </div>
              </form>

              <div className="luxury-card p-6">
                <h3 className="font-playfair text-xl mb-4">All Categories ({categories.length})</h3>
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm max-h-[500px] overflow-y-auto pr-2">
                  {categories.map((c) => (
                    <div key={c.id} className="py-3 flex justify-between items-start gap-4">
                      <div>
                        <p className="font-medium">
                          <span className="text-[10px] font-montserrat uppercase tracking-wider px-2 py-0.5 mr-2 bg-obsidian text-gold">
                            {c.department}
                          </span>
                          {c.name}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">
                          /{c.slug} • {c.product_count || 0} products • {(c.subcategories || []).length} subcategories
                        </p>
                      </div>
                      <button type="button" onClick={() => handleDeleteCategory(c.id)} className="text-xs text-red-500 hover:underline shrink-0">
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8. INVENTORY / 9. STOCK MANAGEMENT / 13. DISCOUNTS & PRICE COMPARISON */}
          {(activeTab === 'inventory' || activeTab === 'stock' || activeTab === 'discounts') && (
            <div className="space-y-6">
              {activeTab === 'discounts' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch('/api/admin/price-comparison', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        product_id: compForm.product_id,
                        source: compForm.source,
                        mrp: compForm.mrp ? Number(compForm.mrp) : null,
                        selling_price: compForm.selling_price ? Number(compForm.selling_price) : null,
                        product_url: compForm.product_url,
                      }),
                    });
                    const data = await res.json();
                    if (res.ok) {
                      showToast('Verified price comparison saved!', 'success');
                      setCompForm({ ...compForm, mrp: '', selling_price: '', product_url: '' });
                      loadAll();
                    } else {
                      showToast(data.error || 'Could not save price comparison.', 'error');
                    }
                  }}
                  className="luxury-card p-6 space-y-4"
                >
                  <h2 className="font-playfair text-2xl">Verified Price Comparison Feed (Official / Amazon IN / Flipkart IN)</h2>
                  <p className="text-xs text-neutral-500">
                    Attach verified Official Brand, Amazon India, or Flipkart India prices and direct product URLs. Products without verified records honestly display &quot;Price unavailable&quot;.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <select
                      value={compForm.product_id}
                      onChange={(e) => setCompForm({ ...compForm, product_id: Number(e.target.value) })}
                      className="px-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                      ))}
                    </select>
                    <select
                      value={compForm.source}
                      onChange={(e) => setCompForm({ ...compForm, source: e.target.value as 'official' | 'amazon_in' | 'flipkart_in' })}
                      className="px-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                    >
                      <option value="official">Official Brand Website</option>
                      <option value="amazon_in">Amazon India</option>
                      <option value="flipkart_in">Flipkart India</option>
                    </select>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <input type="number" placeholder="Verified MRP (₹)" value={compForm.mrp} onChange={(e) => setCompForm({ ...compForm, mrp: e.target.value })} className="px-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                    <input type="number" required placeholder="Verified Selling Price (₹)" value={compForm.selling_price} onChange={(e) => setCompForm({ ...compForm, selling_price: e.target.value })} className="px-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                    <input type="url" placeholder="Direct Product URL (https://...)" value={compForm.product_url} onChange={(e) => setCompForm({ ...compForm, product_url: e.target.value })} className="px-3 py-2 text-xs bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  </div>
                  <button type="submit" className="btn-gold">Save Verified Price</button>
                </form>
              )}
            <div className="luxury-card p-6 space-y-4">
              <h2 className="font-playfair text-2xl">
                {activeTab === 'discounts' ? 'Discounts & Pricing' : 'Inventory & Stock Management'}
              </h2>
              <div className="space-y-3">
                {products.map((p) => (
                  <div key={p.id} className="p-3 border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-sm">{p.name}</p>
                      <p className="text-neutral-500">SKU: {p.sku} • MRP: {formatINR(p.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {activeTab === 'discounts' ? (
                        <>
                          <label className="text-neutral-500">Sale ₹:</label>
                          <input
                            type="number"
                            defaultValue={p.discount_price ?? ''}
                            onBlur={(e) => handleQuickProductPatch(p.id, { discount_price: e.target.value ? Number(e.target.value) : null })}
                            className="w-24 px-2 py-1.5 bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                          />
                        </>
                      ) : (
                        <>
                          <label className="text-neutral-500">Stock:</label>
                          <input
                            type="number"
                            defaultValue={p.stock}
                            onBlur={(e) => handleQuickProductPatch(p.id, { stock: Number(e.target.value) })}
                            className="w-20 px-2 py-1.5 bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                          />
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}

          {/* 10. ORDERS */}
          {activeTab === 'orders' && (
            <div className="luxury-card p-6 space-y-4">
              <h2 className="font-playfair text-2xl">Order Management ({orders.length})</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-neutral-500">No orders yet.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => (
                    <div key={o.id} className="p-4 border border-neutral-200 dark:border-neutral-800 space-y-3 text-xs">
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <p className="font-mono font-semibold text-sm">{o.order_number}</p>
                          <p className="text-neutral-500">
                            {o.customer_name} • {o.customer_phone} • {o.customer_email}
                          </p>
                          {o.upi_transaction_id && (
                            <p className="text-gold">UPI UTR: {o.upi_transaction_id}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-sm">{formatINR(o.total_amount)}</p>
                          <p className="uppercase text-neutral-500">{o.payment_method} ({o.payment_status})</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 items-center pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <select
                          defaultValue={o.order_status}
                          onChange={(e) => handleUpdateOrder(o.id, e.target.value)}
                          className="px-3 py-1.5 bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <input
                          defaultValue={o.tracking_number || ''}
                          placeholder="Courier Tracking #"
                          onBlur={(e) => handleUpdateOrder(o.id, o.order_status, undefined, e.target.value)}
                          className="px-3 py-1.5 bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 11. CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div className="luxury-card p-6">
                <h2 className="font-playfair text-2xl mb-4">Registered Customers ({customersData.customers.length})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                        <th className="py-2">Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Orders</th>
                        <th>Total Spent</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customersData.customers.map((c) => (
                        <tr key={c.id} className="border-b border-neutral-100 dark:border-neutral-800">
                          <td className="py-2.5 font-medium">{c.name}</td>
                          <td>{c.email}</td>
                          <td>{c.phone || '—'}</td>
                          <td>{c.order_count}</td>
                          <td>{formatINR(c.total_spent || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="luxury-card p-6">
                <h3 className="font-playfair text-xl mb-3">Contact Enquiries ({customersData.messages.length})</h3>
                <div className="space-y-2 text-xs">
                  {customersData.messages.map((m) => (
                    <div key={m.id} className="p-3 bg-softgrey dark:bg-neutral-900">
                      <p className="font-semibold">{m.subject} — {m.name} ({m.email})</p>
                      <p className="text-neutral-500 mt-1">{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 12. PAYMENTS */}
          {activeTab === 'payments' && (
            <div className="luxury-card p-6 space-y-4">
              <h2 className="font-playfair text-2xl">Payment Records &amp; Verification</h2>
              {payments.length === 0 ? (
                <p className="text-sm text-neutral-500">No payment records yet.</p>
              ) : (
                <div className="space-y-3 text-xs">
                  {payments.map((p) => (
                    <div key={p.id} className="p-4 border border-neutral-200 dark:border-neutral-800 flex flex-wrap justify-between items-center gap-3">
                      <div>
                        <p className="font-mono font-semibold">{p.order_number} — {formatINR(p.amount)}</p>
                        <p className="text-neutral-500">
                          Method: {p.method.toUpperCase()} • Tx ID: {p.transaction_id || 'Pending'} • Status: <strong>{p.status}</strong>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch('/api/admin/payments', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ id: p.id, status: 'paid', verified: true }),
                            });
                            showToast('Payment marked verified & paid.', 'success');
                            loadAll();
                          }}
                          className="px-3 py-1.5 bg-emerald-600 text-white"
                        >
                          Verify Paid
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch('/api/admin/payments', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ id: p.id, status: 'failed', verified: false }),
                            });
                            showToast('Payment marked failed.', 'info');
                            loadAll();
                          }}
                          className="px-3 py-1.5 bg-red-600 text-white"
                        >
                          Mark Failed
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 14. COUPONS */}
          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateCoupon} className="luxury-card p-6 space-y-4">
                <h2 className="font-playfair text-2xl">Create Coupon Code</h2>
                <div className="grid sm:grid-cols-4 gap-3">
                  <input required placeholder="CODE (e.g. ROYAL20)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <select value={couponForm.discount_type} onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                  <input type="number" required placeholder="Value" value={couponForm.discount_value} onChange={(e) => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <input type="number" placeholder="Min Order ₹" value={couponForm.min_order_amount} onChange={(e) => setCouponForm({ ...couponForm, min_order_amount: Number(e.target.value) })} className="px-3 py-2 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                </div>
                <button type="submit" className="btn-gold">Add Coupon</button>
              </form>
              <div className="luxury-card p-6 divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                {coupons.map((c) => (
                  <div key={c.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="font-mono font-semibold text-sm">{c.code}</p>
                      <p className="text-neutral-500">
                        {c.discount_type === 'percentage' ? `${c.discount_value}% off` : `₹${c.discount_value} off`} • Min ₹{c.min_order_amount} • Used {c.used_count}x
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/coupons?id=${c.id}`, { method: 'DELETE' });
                        showToast('Coupon deleted.', 'info');
                        loadAll();
                      }}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 15. REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="luxury-card p-6 space-y-4">
              <h2 className="font-playfair text-2xl">Review Moderation ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-neutral-500">No customer reviews submitted yet.</p>
              ) : (
                <div className="space-y-3 text-xs">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-4 border border-neutral-200 dark:border-neutral-800 space-y-2">
                      <div className="flex justify-between">
                        <span className="font-semibold">{r.author_name} • {r.rating}★ on {r.product_name}</span>
                        <span className="uppercase text-gold">{r.status}</span>
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-300">{r.comment}</p>
                      <div className="flex gap-2">
                        <button type="button" onClick={async () => { await fetch('/api/admin/reviews', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, status: 'approved' }) }); loadAll(); }} className="px-3 py-1 bg-emerald-600 text-white">Approve</button>
                        <button type="button" onClick={async () => { await fetch('/api/admin/reviews', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, status: 'rejected' }) }); loadAll(); }} className="px-3 py-1 bg-amber-600 text-white">Reject</button>
                        <button type="button" onClick={async () => { await fetch(`/api/admin/reviews?id=${r.id}`, { method: 'DELETE' }); loadAll(); }} className="px-3 py-1 bg-red-600 text-white">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 16. NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="luxury-card p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-playfair text-2xl">System Notifications</h2>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch('/api/admin/notifications', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ markAllRead: true }),
                    });
                    loadAll();
                  }}
                  className="text-xs text-gold hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {notifications.length === 0 ? (
                  <p className="text-neutral-500">No notifications recorded yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="p-3 border border-neutral-200 dark:border-neutral-800 flex justify-between gap-3">
                      <div>
                        <p className="font-semibold">{n.title}</p>
                        <p className="text-neutral-500">{n.message}</p>
                      </div>
                      <span className="text-[10px] uppercase text-neutral-400 shrink-0">
                        Email: {n.email_status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 17. SALES REPORTS / 18. REVENUE ANALYTICS */}
          {(activeTab === 'sales-reports' || activeTab === 'revenue') && overview && (
            <div className="luxury-card p-6 space-y-6">
              <h2 className="font-playfair text-2xl">
                {activeTab === 'revenue' ? 'Revenue & Category Analytics' : 'Sales Reports'}
              </h2>
              <div className="space-y-3">
                <h3 className="text-xs font-montserrat uppercase tracking-wider text-gold">Units Sold by Category</h3>
                {overview.categorySales.map((cs: any) => (
                  <div key={cs.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{cs.name} ({cs.products} products)</span>
                      <span className="font-semibold">{cs.units_sold} units</span>
                    </div>
                    <div className="h-2 bg-softgrey dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full gold-gradient-bg"
                        style={{ width: `${Math.min(100, Math.max(4, Number(cs.units_sold) * 2))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 19-24. SETTINGS SECTIONS */}
          {['website-settings', 'business-info', 'payment-settings', 'instagram-settings', 'shipping-settings', 'policies'].includes(activeTab) && (
            <div className="luxury-card p-6 space-y-5">
              <h2 className="font-playfair text-2xl">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h2>

              {activeTab === 'website-settings' && (
                <div className="space-y-4">
                  <label className="block text-xs uppercase font-montserrat">Announcement Bar Text</label>
                  <input value={settings.announcement_text || ''} onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <label className="block text-xs uppercase font-montserrat">Store Hours</label>
                  <input value={settings.store_hours || ''} onChange={(e) => setSettings({ ...settings, store_hours: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <button type="button" onClick={() => handleSaveSettings({ announcement_text: settings.announcement_text || '', store_hours: settings.store_hours || '' })} className="btn-gold">Save Website Settings</button>
                </div>
              )}

              {activeTab === 'business-info' && (
                <div className="space-y-4">
                  <input placeholder="Business Name" value={settings.business_name || ''} onChange={(e) => setSettings({ ...settings, business_name: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input placeholder="Phone Number" value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} className="px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                    <input placeholder="WhatsApp Number (with 91)" value={settings.whatsapp_number || ''} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className="px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  </div>
                  <textarea rows={2} placeholder="Address" value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <button type="button" onClick={() => handleSaveSettings({ business_name: settings.business_name || '', phone: settings.phone || '', whatsapp_number: settings.whatsapp_number || '', address: settings.address || '' })} className="btn-gold">Save Business Info</button>
                </div>
              )}

              {activeTab === 'payment-settings' && (
                <div className="space-y-4">
                  <p className="text-xs text-neutral-500">
                    Configure your real Merchant UPI ID and upload your official Merchant UPI QR Code image. Razorpay API keys are configured securely via `.env.local`.
                  </p>
                  <input placeholder="Official Merchant UPI ID (e.g. 96kstylestudio@okaxis)" value={settings.merchant_upi_id || ''} onChange={(e) => setSettings({ ...settings, merchant_upi_id: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <div className="space-y-2">
                    <label className="block text-xs uppercase font-montserrat">Upload Official Merchant UPI QR Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadFile(file);
                        if (url) setSettings((s) => ({ ...s, merchant_qr_url: url }));
                      }}
                      className="text-xs"
                    />
                    {settings.merchant_qr_url && (
                      <img src={settings.merchant_qr_url} alt="Merchant QR" className="w-40 h-40 object-contain border border-gold/40 bg-white p-2" />
                    )}
                  </div>
                  <button type="button" onClick={() => handleSaveSettings({ merchant_upi_id: settings.merchant_upi_id || '', merchant_qr_url: settings.merchant_qr_url || '' })} className="btn-gold">Save Payment Settings</button>
                </div>
              )}

              {activeTab === 'instagram-settings' && (
                <div className="space-y-4">
                  <label className="block text-xs uppercase font-montserrat">Editable Instagram Profile URL</label>
                  <input value={settings.instagram_url || ''} onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })} placeholder="https://www.instagram.com/yourhandle/" className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <button type="button" onClick={() => handleSaveSettings({ instagram_url: settings.instagram_url || '' })} className="btn-gold">Save Instagram URL</button>
                </div>
              )}

              {activeTab === 'shipping-settings' && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase font-montserrat mb-1">Flat Shipping Rate (₹)</label>
                      <input type="number" value={settings.shipping_flat_rate || '149'} onChange={(e) => setSettings({ ...settings, shipping_flat_rate: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                    </div>
                    <div>
                      <label className="block text-xs uppercase font-montserrat mb-1">Free Shipping Threshold (₹)</label>
                      <input type="number" value={settings.free_shipping_threshold || '2999'} onChange={(e) => setSettings({ ...settings, free_shipping_threshold: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                    </div>
                  </div>
                  <button type="button" onClick={() => handleSaveSettings({ shipping_flat_rate: settings.shipping_flat_rate || '149', free_shipping_threshold: settings.free_shipping_threshold || '2999' })} className="btn-gold">Save Shipping Settings</button>
                </div>
              )}

              {activeTab === 'policies' && (
                <div className="space-y-4">
                  <label className="block text-xs uppercase font-montserrat">Return Window (Days)</label>
                  <input type="number" value={settings.return_policy_days || '7'} onChange={(e) => setSettings({ ...settings, return_policy_days: e.target.value })} className="w-32 px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <label className="block text-xs uppercase font-montserrat">Privacy Policy Summary Note</label>
                  <textarea rows={3} value={settings.privacy_policy_note || ''} onChange={(e) => setSettings({ ...settings, privacy_policy_note: e.target.value })} className="w-full px-3.5 py-2.5 text-sm bg-softgrey dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700" />
                  <button type="button" onClick={() => handleSaveSettings({ return_policy_days: settings.return_policy_days || '7', privacy_policy_note: settings.privacy_policy_note || '' })} className="btn-gold">Save Policy Settings</button>
                </div>
              )}
            </div>
          )}

          {/* 25. BACKUP & MAINTENANCE */}
          {activeTab === 'backup' && (
            <div className="luxury-card p-6 space-y-6">
              <h2 className="font-playfair text-2xl">Backup &amp; Maintenance</h2>
              <div className="p-4 bg-softgrey dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">Full Database JSON Snapshot</p>
                  <p className="text-xs text-neutral-500">Export categories, products, orders, payments, coupons, reviews, and settings.</p>
                </div>
                <a href="/api/admin/backup" className="btn-gold">
                  <Download className="w-4 h-4" /> Download Backup
                </a>
              </div>
              <div className="p-4 bg-softgrey dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">Maintenance Mode</p>
                  <p className="text-xs text-neutral-500">Current state: {settings.maintenance_mode === 'true' ? 'ENABLED' : 'OFF (Live)'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveSettings({ maintenance_mode: settings.maintenance_mode === 'true' ? 'false' : 'true' })}
                  className="btn-outline"
                >
                  Toggle Maintenance Mode
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
