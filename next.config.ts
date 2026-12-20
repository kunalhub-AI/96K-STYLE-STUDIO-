import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['node:sqlite', 'bcryptjs', 'jsonwebtoken', 'nodemailer', 'razorpay'],
};

export default nextConfig;
