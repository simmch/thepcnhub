import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  serverExternalPackages: ["nspell", "dictionary-en"],
  experimental: {
    // Art used to travel through a Server Action, which rejects anything over 1 MB.
    // Images now upload directly to storage. This keeps other form posts from failing
    // the same way, and lets the proxy keep the full body.
    serverActions: { bodySizeLimit: "16mb" },
    proxyClientMaxBodySize: "20mb",
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "qynduxcrhknwearwpqjx.supabase.co" },
      { protocol: "https", hostname: "cdn.discordapp.com", pathname: "/avatars/**", search: "" },
      { protocol: "https", hostname: "cdn.discordapp.com", pathname: "/embed/avatars/**", search: "" },
    ],
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
