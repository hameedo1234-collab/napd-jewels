import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Readable product URLs: /rings/oval-solitaire-ring-12 is served by the
  // product page (the trailing number is the product's ref_no).
  async rewrites() {
    return [
      {
        source: "/:cat(rings|chains|necklaces|bracelets|earrings|moissanite|sets|pandora)/:slug",
        destination: "/product/:slug",
      },
    ];
  },
  images: {
    unoptimized: true, // 🔥 هذا السطر الجديد
    remotePatterns: [
      {
        protocol: "https",
        hostname: "otkgofsblfouiauwqlbj.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;