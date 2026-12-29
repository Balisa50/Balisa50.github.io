import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Curtain } from "@/components/Curtain";
import { SkipLink } from "@/components/SkipLink";
import { PROFILE } from "@/lib/projects";

// Two faces that belong together: League Gothic revives Alternate Gothic No. 1
// (1903) and Libre Franklin revives Franklin Gothic (1902), both drawn by Morris
// Fuller Benton. One shouts like a film poster, the other reads like a paper.
// Kept in the repository so a build never depends on a font server.
const poster = localFont({ src: "./fonts/league-gothic.woff2", weight: "400", variable: "--font-poster", display: "swap" });
const franklin = localFont({ src: "./fonts/libre-franklin.woff2", weight: "100 900", variable: "--font-display", display: "swap" });

const description =
  "Abdoulie Balisa, a Gambian statistics student at KNUST. Statistical models, the checks that say whether to trust them, and the software that puts them to use.";

export const metadata: Metadata = {
  metadataBase: new URL("https://balisa50.github.io"),
  title: {
    default: `${PROFILE.fullName} · ${PROFILE.title}`,
    template: `%s · ${PROFILE.fullName}`
  },
  description,
  keywords: [
    "Abdoulie Balisa",
    "statistics",
    "Bayesian modelling",
    "model validation",
    "machine learning",
    "The Gambia",
    "KNUST"
  ],
  authors: [{ name: PROFILE.fullName, url: PROFILE.github }],
  creator: PROFILE.fullName,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://balisa50.github.io",
    siteName: `${PROFILE.fullName} · ${PROFILE.title}`,
    title: `${PROFILE.fullName} · ${PROFILE.title}`,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Abdoulie Balisa. One thousand simulated futures for The Gambia, drawn from the 2024 census." }]
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.fullName} · ${PROFILE.title}`,
    description,
    images: ["/og.png"],
    creator: `@${PROFILE.githubHandle}`
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export const viewport: Viewport = {
  themeColor: "#09090a",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poster.variable} ${franklin.variable}`}>
      <body data-room="ink">
        <SkipLink />
        {children}
        <Curtain />

        {/* Register the service worker (progressive enhancement) */}
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator && location.protocol === 'https:') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function(){});
                });
              }
            `
          }}
        />
      </body>
    </html>
  );
}
