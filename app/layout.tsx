import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./site.css";
import { Reveal } from "@/components/Reveal";
import { SkipLink } from "@/components/SkipLink";
import { PROFILE } from "@/lib/projects";

// One family for everything: Archivo, which can also stretch, so the headings
// can widen as they cross the screen. Kept in the repository so a build never
// depends on a font server.
const archivo = localFont({ src: "./fonts/archivo.woff2", weight: "100 900", variable: "--font-display", display: "swap", declarations: [{ prop: "font-stretch", value: "62% 125%" }] });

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
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Abdoulie Balisa. AI research, statistics and data science." }]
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
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={archivo.variable}>
      <body data-room="ink">
        <SkipLink />
        {children}
        <Reveal />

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
