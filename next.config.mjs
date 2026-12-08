/** @type {import('next').NextConfig} */
// Locally we build to ".next-live" (native SWC is blocked on this Windows machine,
// so dev runs via start-local.ps1 with a dedicated dist dir). On Vercel/CI the
// native toolchain works and the platform expects the default ".next".
const nextConfig = {
  distDir: process.env.VERCEL ? ".next" : ".next-live",
};

export default nextConfig;
