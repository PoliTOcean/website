/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  // Files in /public keep their name when replaced, so cache them for a day (not a year) and
  // revalidate in the background; rename a file to force an immediate refresh.
  async headers() {
    return [
      {
        source: "/:dir(Fonts|HomeAssets|ROVs|AboutUsAssets|SponsorsLogo|SocialLinksIcons)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  images: {
    unoptimized: false,
  },
  allowedDevOrigins: [
    "192.168.56.1",
    "192.168.56.1:3000",
    "localhost",
    "*.ngrok-free.app",
    "*.ngrok.app",
    "*.ngrok.io"
  ]
};

export default nextConfig;
