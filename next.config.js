/** @type {import('next').NextConfig} */

// Origin of the configured backend, so CSP always allows the API in use
const API_ORIGIN = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_BASE_API || "").origin;
  } catch {
    return "";
  }
})();

const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // 'unsafe-eval' is only needed by the dev server (React Refresh)
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"} https://www.youtube.com https://www.google.com https://www.gstatic.com`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      `img-src 'self' data: blob: https://images.unsplash.com https://*.googleusercontent.com http://localhost:5000 http://localhost:5002 http://127.0.0.1:5000 http://127.0.0.1:5002 https://i.ytimg.com https://img.youtube.com https://api.darulquranfoundation.org https://api.darulquranwelfareassociation.org ${API_ORIGIN}`.trim(),
      "font-src 'self' https://fonts.gstatic.com data:",
      `connect-src 'self' http://localhost:5000 http://localhost:5002 http://127.0.0.1:5000 http://127.0.0.1:5002 https://*.sslcommerz.com https://translate.googleapis.com https://youtu.be https://www.youtube.com https://*.googleapis.com https://api.darulquranfoundation.org https://api.darulquranwelfareassociation.org https://img.youtube.com ${API_ORIGIN}`.trim(),
      // www.google.com: the map on the contact page
      "frame-src 'self' https://www.google.com https://www.youtube.com https://youtube.com https://*.youtube.com https://img.youtube.com",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  typedRoutes: true,
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    const apiBaseUrl =
      process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5002/api/v1";
    return [
      {
        source: "/api/uploads/:path*",
        destination: `${apiBaseUrl}/uploads/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${apiBaseUrl}/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "5002",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "5002",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api.darulquranfoundation.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api.darulquranwelfareassociation.org",
        pathname: "/**",
      },
    ],
  },
};

module.exports = nextConfig;
