import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Admins can paste image URLs from any host; uploaded files are served
    // locally from /uploads. Allow any https image source.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
