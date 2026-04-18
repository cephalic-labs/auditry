import type { Metadata } from "next";
import { Chivo, Fraunces, Jura } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import SplashScreen from "@/components/SplashScreen";
import { ThemeProvider } from "@/components/theme-provider";

const chivo = Chivo({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-heading",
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
      suppressHydrationWarning
      className={`${chivo.variable} ${fraunces.variable} ${jura.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
        >
          <SplashScreen />
          <TooltipProvider>
          <div className="flex-1">
            {children}
          </div>
        </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
