/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // This client lives inside a monorepo with multiple lockfiles; pin the
  // tracing root to this package so Next.js doesn't guess the wrong one.
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
