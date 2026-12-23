/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  // Files in /public keep their name when replaced, so cache them for a day (not a year) and
  // revalidate in the background; rename a file to force an immediate refresh.
  async headers() {
    return [
      {
        source: "/:dir(Fonts|HomeAssets|ROVs|AboutUsAssets|SponsorsLogo|SocialLinksIcons|models)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  // Addresses of the previous site. The vehicle pages go to the home until they are redesigned.
  redirects: async () => [
    ["/about", "/team"], ["/about-us", "/team"], ["/privacy-policy", "/privacy"], ["/donate", "/support"], ["/sponsors", "/support"],
    ["/flow", "/"], ["/prototypes", "/"], ["/prototypes/:id", "/"],
  ].map(([source, destination]) => ({ source, destination, permanent: false })),
  // The default, 75, smears faces and dark shirts.
  images: { qualities: [90] },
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
