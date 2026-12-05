import type { NextConfig } from "next";

// The browser only ever talks to this origin: /api/* is proxied to the NestJS
// API, in dev and on Vercel alike. Same-origin keeps the auth cookies simple
// (no third-party cookies, no CORS preflight from the browser).
const apiUrl = process.env.API_URL ?? `http://localhost:${process.env.API_PORT ?? 4201}`;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
