import "./base.css";
import "./site/site.css";
import Tide from "./site/Tide";

const title = "PoliTOcean | Underwater ROV Team – Politecnico di Torino";
const description = "Underwater ROV student team – Politecnico di Torino";

// Absolute base so share previews get a full image URL; NEXT_PUBLIC_SITE_URL overrides it (e.g. staging).
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://politocean.polito.it"),
  title,
  description,
  openGraph: {
    siteName: "PoliTOcean",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "PoliTOcean: underwater robots, built by students. Discover our ROVs" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/PoliTOcean-colored-logo.png" },
};

export default function Layout({ children }) {
  return <html lang="en">
    <head>
      <link rel="preload" href="/Fonts/Aileron-Regular.otf" as="font" type="font/otf" crossOrigin="anonymous" />
      <link rel="preload" href="/Fonts/Aileron-Bold.otf" as="font" type="font/otf" crossOrigin="anonymous" />
    </head>
    <body>{children}<Tide /></body>
  </html>;
}
