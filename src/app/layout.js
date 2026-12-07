import Image from 'next/image';
import ClientWrapper from './ClientWrapper';
import './globals.css';
import Header from './Header';
import PoliTOceanLogo from './PoliTOceanLogo';
import ScrollToTopButton from './ScrollToTopButton';

// Absolute base so share previews get a full image URL; NEXT_PUBLIC_SITE_URL overrides it (e.g. staging).
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://politocean.polito.it';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: 'PoliTOcean | Underwater ROV Team – Politecnico di Torino',
  description: 'Underwater ROV student team – Politecnico di Torino',
  openGraph: {
    siteName: 'PoliTOcean',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'PoliTOcean: underwater robots, built by students. Discover our ROVs' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: '/PoliTOcean-colored-logo.png',
  }
}

const socialLinks = [
  { href: 'https://www.youtube.com/@politocean', label: 'YouTube', icon: '/SocialLinksIcons/YoutubeIcon.png' },
  { href: 'https://www.linkedin.com/company/team-politocean/?originalSubdomain=it', label: 'LinkedIn', icon: '/SocialLinksIcons/LinkedInIcon.png' },
  { href: 'https://www.instagram.com/politocean/', label: 'Instagram', icon: '/SocialLinksIcons/InstagramIcon.png' },
]

function Footer() {
  return (
    <footer className="site-footer-wave bg-night py-20">
      <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row justify-between gap-12">
        <div className="flex flex-col gap-6">
          <PoliTOceanLogo />
          <div className="flex flex-col gap-2 text-sm text-sea-light/80">
            <p>Corso Castelfidardo, 39 – 10129 Torino TO</p>
            <p>politocean@gmail.com</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sea-light/70">
            <span>© 2017–2026 PoliTOcean. All rights reserved.</span>
            <span className="hidden sm:inline text-sea-light/40">·</span>
            <a href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>

          <div className="flex items-center gap-4 pt-4">
            {socialLinks.map(({ href, label, icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-sea-light/60 hover:text-white hover:border-white/70 transition-all text-xs"
              >
                <Image src={icon} alt="" width={16} height={16} className="w-4 h-4 object-contain" />
              </a>
            ))}
          </div>
        </div>

        <ScrollToTopButton />

        <div className="flex flex-col items-start lg:items-end gap-6">
          <div className="bg-transparent rounded flex items-center justify-center">
            <Image src="/Politecnico-banner.png" alt="Politecnico di Torino" width={263} height={116} className="h-20 w-auto" />
          </div>
          <p className="text-sm text-sea-light/80 lg:text-right max-w-sm">
            We&apos;re thankful to the <strong>Polytechnic University of Turin </strong> for supporting us on our journey towards innovation and improvement. With their guidance and resources, we are empowered to push boundaries, tackle challenges, and make meaningful contributions in today&apos;s world.
          </p>
          <p className="text-sm text-sea-light/80">Site credits – Designed & Developed by Students</p>
        </div>
      </div>
    </footer>
  )
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/Fonts/Aileron-Light.otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preload" href="/Fonts/Aileron-Regular.otf" as="font" type="font/otf" crossOrigin="anonymous" />
      </head>
      <body className="antialiased bg-sea-light font-aileron text-base font-light text-ocean-dark overflow-x-hidden">
          <a
            href="#contenuto"
            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[1000] focus:rounded-full focus:bg-sea-light focus:px-5 focus:py-3 focus:font-semibold focus:text-ocean-dark"
          >
            Skip to main content
          </a>
          <ClientWrapper>
            <Header />
            <main id="contenuto" tabIndex={-1} className="outline-none">{children}</main>
            <Footer />
          </ClientWrapper>
      </body>
    </html>
  );
}