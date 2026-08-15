import type { NextConfig } from "next";

const ATHENA_API = process.env.ATHENA_API_URL || "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${ATHENA_API}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
