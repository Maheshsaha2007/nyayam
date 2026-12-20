import type { Metadata } from "next";
import { Inter, Source_Serif_4, Merriweather } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-source-serif",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-merriweather",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NyayShakti — Legal aid, simplified.",
    template: "%s | NyayShakti",
  },
  description:
    "NyayShakti connects citizens across India with Bar Council–verified advocates at transparent fixed session fees, alongside preliminary NYAY AI legal orientation.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "NyayShakti",
    title: "NyayShakti — Legal aid, simplified.",
    description:
      "Connect with Bar Council–verified Indian advocates at fixed session fees, or get structured preliminary legal orientation from NYAY AI.",
  },
  twitter: {
    card: "summary",
    title: "NyayShakti — Legal aid, simplified.",
    description:
      "Bar Council–verified Indian advocates at transparent fixed fees, with NYAY AI preliminary orientation.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-text-size="md"
      className={`${inter.variable} ${sourceSerif.variable} ${merriweather.variable}`}
    >
      <body className="font-sans text-base leading-[1.6] min-h-screen flex flex-col bg-graphite-50 text-graphite-900 overflow-x-hidden">
        <AppProvider>
          <ToastProvider>
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <Footer />
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}
