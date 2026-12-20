export const BUSINESS_INFO = {
  name: '96K STYLE STUDIO',
  tagline: 'ELEVATE YOUR STYLE.',
  subtitle: 'Discover Your Perfect Look at 96K STYLE STUDIO.',
  category: "Men's Clothing / Fashion / E-commerce",
  phone: '9921139862',
  phoneDisplay: '+91 99211 39862',
  callHref: 'tel:+919921139862',
  whatsappNumber: '919921139862',
  email: 'contact@96kstylestudio.com',
  address: {
    line1: 'Shop No. 6, Shinde Market,',
    line2: 'Narayangaon, Bajar Peth Road,',
    city: 'Narayangaon',
    state: 'Maharashtra',
    pincode: '410504',
    country: 'India',
    full: 'Shop No. 6, Shinde Market, Narayangaon, Bajar Peth Road, Narayangaon, Maharashtra 410504, India.',
  },
  verifiedRating: 4.5,
  verifiedRatingMax: 5,
  mapsQuery: 'Shop No. 6, Shinde Market, Narayangaon, Bajar Peth Road, Narayangaon, Maharashtra 410504',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Shop+No.+6+Shinde+Market+Narayangaon+Bajar+Peth+Road+Narayangaon+Maharashtra+410504',
  defaultInstagramUrl: 'https://www.instagram.com/96kstylestudio/',
} as const;

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Online Payment Gateway (Razorpay)', description: 'Cards, NetBanking, Wallets & UPI via Razorpay' },
  { id: 'upi', label: 'UPI Payment', description: 'Pay directly via any UPI app using Merchant UPI ID' },
  { id: 'phonepe', label: 'PhonePe', description: 'Pay using PhonePe UPI with Transaction ID verification' },
  { id: 'gpay', label: 'Google Pay', description: 'Pay using Google Pay UPI with Transaction ID verification' },
  { id: 'qr_code', label: 'QR Code Payment', description: 'Scan official merchant UPI QR configured by 96K STYLE STUDIO' },
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay in cash when your order arrives at your doorstep' },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id'];

export function buildWhatsAppUrl(message: string, phoneNumber: string = BUSINESS_INFO.whatsappNumber): string {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
