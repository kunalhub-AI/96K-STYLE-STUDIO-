# 96K STYLE STUDIO — Setup, Configuration & Deployment Guide

## 1. Business Identity & Architecture
- **Brand Name:** 96K STYLE STUDIO
- **Phone / Call Now:** +91 99211 39862
- **WhatsApp:** `919921139862`
- **Flagship Address:** Shop No. 6, Shinde Market, Narayangaon, Bajar Peth Road, Narayangaon, Maharashtra 410504, India.
- **Verified Rating:** 4.5 / 5 (no fabricated customer reviews are seeded; real reviews are moderated in Admin > Reviews).
- **Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Node.js built-in SQLite (`node:sqlite`), JWT (`httpOnly` cookies), `bcryptjs`, Zod validation, Razorpay official SDK, Nodemailer SMTP.

## 2. Local Development Quick Start
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000`.

The SQLite database is automatically created and seeded at `data/96k-style-studio.db` on first request.

### Default Seeded Accounts (Change passwords in production!)
- **Admin Portal (`/admin/login`):**
  - Email: `admin@96kstylestudio.com`
  - Password: `Admin@96KStudio!`
- **Demo Customer (`/login`):**
  - Email: `customer@96kstylestudio.com`
  - Password: `Customer@123`

### Sample Coupon Codes
- `WELCOME10` — 10% off orders above ₹1,500 (max ₹1,500)
- `STUDIO500` — Flat ₹500 off orders above ₹4,000
- `FESTIVE15` — 15% off orders above ₹3,000 (max ₹2,500)

## 3. Environment Variables (`.env.local`)
| Variable | Required For | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | SEO canonicals, Sitemap, Password Reset links | e.g. `https://96kstylestudio.com` |
| `JWT_SECRET` | Session signing | Use a strong 64-char random string in production |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Initial admin seed | Only used on first database creation |
| `RAZORPAY_KEY_ID` | Official Razorpay Gateway | Public key ID from Razorpay Dashboard |
| `RAZORPAY_KEY_SECRET` | Server-side signature verification | **Never expose to frontend** |
| `RAZORPAY_WEBHOOK_SECRET` | `/api/payments/razorpay/webhook` | Configure webhook URL in Razorpay Dashboard |
| `MERCHANT_UPI_ID` | Direct UPI / PhonePe / GPay | Also editable in **Admin > Payment Settings** |
| `MERCHANT_QR_URL` | Official Merchant QR image | Upload real QR image in **Admin > Payment Settings** |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Order & Reset Emails | Leave blank to keep SMTP disabled (system never fakes sent emails) |

## 4. Payment Verification Behaviour
- **Razorpay:** If `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are missing, checkout displays a clear **Admin Setup Required** state and refuses to fake payment success. When configured, payments are verified server-side via HMAC-SHA256 (`POST /api/payments/razorpay/verify`) and webhooks (`POST /api/payments/razorpay/webhook`).
- **UPI / PhonePe / Google Pay / QR Code:** Displays only your real admin-configured Merchant UPI ID and uploaded QR code image. Customers submit their 12-digit UTR / Transaction ID, which sets payment status to `awaiting_verification` until verified in **Admin > Payments**.
- **Cash on Delivery:** Works out of the box and immediately creates a confirmed COD order.

## 5. Replacing Editorial Imagery with Live Store Inventory Photos
- Your uploaded video and reference imagery are preserved untouched and served from `public/media/`:
  - `public/media/studio-showcase.mp4`
  - `public/media/atelier-preview.webp`
  - `public/media/editorial-mobile.png`
- Studio editorial menswear imagery in `public/images/` can be replaced with live shop inventory photography at any time via **Admin Dashboard > Products / Product Images** (uploads save to `public/uploads/`).

## 6. Database Backup & Production Deployment
- **Backup:** Download a full JSON snapshot anytime from **Admin Dashboard > 25. Backup & Maintenance**, or back up `data/96k-style-studio.db`.
- **Production Build:**
```bash
npm run build
npm run start
```
- Deploy on any Node.js 22+ host (VPS, Railway, Render, Fly.io, DigitalOcean) with persistent volume storage for `data/` and `public/uploads/`.
