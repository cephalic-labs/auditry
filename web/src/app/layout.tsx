import type { Metadata } from "next";
import { Geist, Geist_Mono, Jura } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import Link from "next/link";
import SplashScreen from "@/components/SplashScreen";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const jura = Jura({
  variable: "--font-jura",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "Auditry — %s",
    default: "Auditry", // Landing page
  },
  description: "Audit automated decisions for fairness in minutes — no code required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jura.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col">
        <SplashScreen />
        <TooltipProvider>
          <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-8">
              <Link href="/" style={{ 
                fontFamily: "var(--font-jura), sans-serif", 
                letterSpacing: "4px",
                textTransform: "uppercase",
                background: "linear-gradient(180deg, #e8e8e8 0%, #909090 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                textShadow: "0 2px 4px rgba(0,0,0,0.6)",
                fontWeight: 600
              }} className="text-xl">
                AUDITRY
              </Link>
              <Link href="/report" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                View a report
              </Link>
            </div>
          </header>
          <div className="flex-1">
            {children}
          </div>
        </TooltipProvider>
      </body>
    </html>
  );
}
